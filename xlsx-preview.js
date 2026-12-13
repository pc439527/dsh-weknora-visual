// Zero-dependency OOXML (.xlsx) workbook parser using Node's built-in node:zlib.
// Used by the WeKnora workbench backend to render multi-sheet spreadsheets cleanly
// instead of relying on fragmented RAG text chunks.

import { inflateRawSync } from 'node:zlib';

const XML_ENTITY_MAP = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
};

function decodeXmlEntities(text) {
  return String(text || '').replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/gu, (_, ent) => {
    if (ent[0] === '#') {
      const code = ent[1] === 'x' || ent[1] === 'X'
        ? Number.parseInt(ent.slice(2), 16)
        : Number.parseInt(ent.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    }
    return XML_ENTITY_MAP[ent] ?? '';
  });
}

/**
 * Extract ZIP entries from a Uint8Array / Buffer using the Central Directory (with EOCD lookup).
 */
export function extractZipEntries(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input);
  if (buf.length < 22) throw new Error('Invalid XLSX archive.');

  // Locate End of Central Directory (0x06054b50) scanning backwards (up to 64KB comment)
  const minPos = Math.max(0, buf.length - 65557);
  let eocdPos = -1;
  for (let i = buf.length - 22; i >= minPos; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdPos = i;
      break;
    }
  }
  if (eocdPos < 0) throw new Error('ZIP End-of-Central-Directory not found.');

  const totalEntries = buf.readUInt16LE(eocdPos + 10);
  const cdSize = buf.readUInt32LE(eocdPos + 12);
  const cdOffset = buf.readUInt32LE(eocdPos + 16);
  if (cdOffset + cdSize > buf.length) throw new Error('Corrupt ZIP central directory.');

  const entries = new Map();
  let cursor = cdOffset;
  for (let i = 0; i < totalEntries && cursor + 46 <= cdOffset + cdSize; i++) {
    if (buf.readUInt32LE(cursor) !== 0x02014b50) break;
    const method = buf.readUInt16LE(cursor + 10);
    const compSize = buf.readUInt32LE(cursor + 20);
    const nameLen = buf.readUInt16LE(cursor + 28);
    const extraLen = buf.readUInt16LE(cursor + 30);
    const commentLen = buf.readUInt16LE(cursor + 32);
    const localHeaderOffset = buf.readUInt32LE(cursor + 42);
    const name = buf.subarray(cursor + 46, cursor + 46 + nameLen).toString('utf8');
    cursor += 46 + nameLen + extraLen + commentLen;

    if (localHeaderOffset + 30 > buf.length) continue;
    if (buf.readUInt32LE(localHeaderOffset) !== 0x04034b50) continue;
    const lNameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const lExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + lNameLen + lExtraLen;
    if (dataStart + compSize > buf.length) continue;
    const compressed = buf.subarray(dataStart, dataStart + compSize);

    entries.set(name, { method, compressed });
  }
  return entries;
}

function readEntryText(entries, path) {
  const normalized = path.replace(/^\/+/u, '');
  const entry = entries.get(normalized);
  if (!entry) return '';
  if (entry.method === 0) return entry.compressed.toString('utf8');
  if (entry.method === 8) return inflateRawSync(entry.compressed).toString('utf8');
  throw new Error(`Unsupported ZIP compression method: ${entry.method}`);
}

function parseSharedStrings(xml) {
  if (!xml) return [];
  const strings = [];
  const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/gu;
  let m;
  while ((m = siRe.exec(xml)) !== null) {
    const inner = m[1];
    const parts = [];
    const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/gu;
    let tm;
    while ((tm = tRe.exec(inner)) !== null) {
      parts.push(decodeXmlEntities(tm[1]));
    }
    strings.push(parts.join(''));
  }
  return strings;
}

function colLettersToIndex(letters) {
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return idx - 1;
}

function parseAttr(tagText, attrName) {
  const re = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'u');
  const m = re.exec(tagText);
  return m ? decodeXmlEntities(m[1] ?? m[2] ?? '') : '';
}

function parseWorksheetRows(xml, sharedStrings, { maxRows = 300, maxCols = 40 } = {}) {
  const rows = [];
  let maxColUsed = 0;
  let totalRows = 0;
  let truncated = false;

  const rowRe = /<row\b([^>]*)>([\s\S]*?)<\/row>/gu;
  let rm;
  while ((rm = rowRe.exec(xml)) !== null) {
    const rowBody = rm[2];
    const cells = [];
    let autoCol = 0;
    let hasContent = false;

    const cellRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/gu;
    let cm;
    while ((cm = cellRe.exec(rowBody)) !== null) {
      const attrs = cm[1] || '';
      const inner = cm[2] || '';
      const ref = parseAttr(attrs, 'r');
      const type = parseAttr(attrs, 't');
      const colMatch = /^([A-Z]+)/u.exec(ref);
      const colIdx = colMatch ? colLettersToIndex(colMatch[1]) : autoCol;
      autoCol = colIdx + 1;
      if (colIdx >= maxCols) {
        truncated = true;
        continue;
      }

      let value = '';
      if (type === 's') {
        const vm = /<v\b[^>]*>([\s\S]*?)<\/v>/u.exec(inner);
        const sIdx = vm ? Number.parseInt(vm[1].trim(), 10) : -1;
        value = Number.isFinite(sIdx) && sIdx >= 0 && sIdx < sharedStrings.length ? sharedStrings[sIdx] : '';
      } else if (type === 'inlineStr') {
        const parts = [];
        const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/gu;
        let tm;
        while ((tm = tRe.exec(inner)) !== null) parts.push(decodeXmlEntities(tm[1]));
        value = parts.join('');
      } else if (type === 'b') {
        const vm = /<v\b[^>]*>([\s\S]*?)<\/v>/u.exec(inner);
        value = vm && vm[1].trim() === '1' ? 'TRUE' : 'FALSE';
      } else {
        const vm = /<v\b[^>]*>([\s\S]*?)<\/v>/u.exec(inner);
        value = vm ? decodeXmlEntities(vm[1].trim()) : '';
      }

      if (value !== '') hasContent = true;
      while (cells.length <= colIdx) cells.push('');
      cells[colIdx] = value;
      if (colIdx + 1 > maxColUsed) maxColUsed = colIdx + 1;
    }

    if (!hasContent) continue;
    totalRows++;
    if (rows.length < maxRows) {
      rows.push(cells);
    } else {
      truncated = true;
    }
  }

  // Normalize row lengths to maxColUsed (capped)
  const colCount = Math.min(maxCols, maxColUsed);
  const normalized = rows.map(r => {
    const out = r.slice(0, colCount);
    while (out.length < colCount) out.push('');
    return out;
  });

  return { rows: normalized, totalRows, totalCols: colCount, truncated };
}

export function parseXlsxBuffer(input, { maxSheets = 12, maxRows = 300, maxCols = 40 } = {}) {
  const entries = extractZipEntries(input);
  const sharedStrings = parseSharedStrings(readEntryText(entries, 'xl/sharedStrings.xml'));
  const workbookXml = readEntryText(entries, 'xl/workbook.xml');
  const relsXml = readEntryText(entries, 'xl/_rels/workbook.xml.rels');

  const relTargetById = new Map();
  const relRe = /<Relationship\b([^>]*?)\/?>/gu;
  let rMatch;
  while ((rMatch = relRe.exec(relsXml)) !== null) {
    const attrs = rMatch[1];
    const id = parseAttr(attrs, 'Id');
    const target = parseAttr(attrs, 'Target');
    if (id && target) {
      const normalized = target.startsWith('/') ? target.slice(1) : (target.startsWith('xl/') ? target : `xl/${target.replace(/^\.\//u, '')}`);
      relTargetById.set(id, normalized);
    }
  }

  const sheetSpecs = [];
  const sheetRe = /<sheet\b([^>]*?)\/?>/gu;
  let sMatch;
  while ((sMatch = sheetRe.exec(workbookXml)) !== null) {
    const attrs = sMatch[1];
    const name = parseAttr(attrs, 'name') || `Sheet ${sheetSpecs.length + 1}`;
    const rId = parseAttr(attrs, 'r:id') || parseAttr(attrs, 'id');
    const target = (rId && relTargetById.get(rId)) || `xl/worksheets/sheet${sheetSpecs.length + 1}.xml`;
    sheetSpecs.push({ name, target });
  }

  // Fallback if workbook.xml was omitted
  if (sheetSpecs.length === 0) {
    for (const key of entries.keys()) {
      if (/^xl\/worksheets\/sheet\d+\.xml$/iu.test(key)) {
        sheetSpecs.push({ name: key.replace(/^xl\/worksheets\/|\.xml$/giu, ''), target: key });
      }
    }
  }

  const sheets = [];
  for (const spec of sheetSpecs.slice(0, maxSheets)) {
    const xml = readEntryText(entries, spec.target);
    if (!xml) continue;
    const parsed = parseWorksheetRows(xml, sharedStrings, { maxRows, maxCols });
    sheets.push({
      name: spec.name,
      rows: parsed.rows,
      totalRows: parsed.totalRows,
      totalCols: parsed.totalCols,
      truncated: parsed.truncated,
    });
  }

  return { sheets };
}
