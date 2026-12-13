import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import { parseXlsxBuffer } from '../xlsx-preview.js';

function buildZip(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, content, deflate = false } of entries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const rawBuf = Buffer.from(content, 'utf8');
    const compBuf = deflate ? deflateRawSync(rawBuf) : rawBuf;
    const method = deflate ? 8 : 0;

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt32LE(compBuf.length, 18);
    localHeader.writeUInt32LE(rawBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localParts.push(localHeader, nameBuf, compBuf);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt32LE(compBuf.length, 20);
    centralHeader.writeUInt32LE(rawBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt32LE(offset, 42);
    centralParts.push(centralHeader, nameBuf);

    offset += localHeader.length + nameBuf.length + compBuf.length;
  }

  const cdBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);

  return Buffer.concat([...localParts, cdBuf, eocd]);
}

test('parseXlsxBuffer parses multi-sheet deflated/stored XLSX with shared strings, inline strings, and sparse cells', () => {
  const workbookXml = `<?xml version="1.0"?>
    <workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
      <sheets>
        <sheet name="四平台对比" sheetId="1" r:id="rId1"/>
        <sheet name="评分汇总" sheetId="2" r:id="rId2"/>
      </sheets>
    </workbook>`;

  const relsXml = `<?xml version="1.0"?>
    <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
      <Relationship Id="rId1" Target="worksheets/sheet1.xml"/>
      <Relationship Id="rId2" Target="/xl/worksheets/sheet2.xml"/>
    </Relationships>`;

  const sharedStringsXml = `<?xml version="1.0"?>
    <sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
      <si><t>对比项</t></si>
      <si><t>Authentik</t></si>
      <si><t>Casdoor</t></si>
      <si><r><t>统一登录 &amp; </t></r><r><t>应用接入</t></r></si>
    </sst>`;

  const sheet1Xml = `<?xml version="1.0"?>
    <worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
      <sheetData>
        <row r="1">
          <c r="A1" t="s"><v>0</v></c>
          <c r="B1" t="s"><v>1</v></c>
          <c r="C1" t="s"><v>2</v></c>
        </row>
        <row r="2">
          <c r="A2" t="inlineStr"><is><t>基本情况</t></is></c>
          <c r="B2" t="s"><v>3</v></c>
          <c r="C2" t="b"><v>1</v></c>
        </row>
      </sheetData>
    </worksheet>`;

  const sheet2Xml = `<?xml version="1.0"?>
    <worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
      <sheetData>
        <row r="1">
          <c r="A1" t="inlineStr"><is><t>平台</t></is></c>
          <c r="C1" t="inlineStr"><is><t>总分</t></is></c>
        </row>
        <row r="2">
          <c r="A2" t="s"><v>1</v></c>
          <c r="C2"><v>95.5</v></c>
        </row>
      </sheetData>
    </worksheet>`;

  const xlsxBuf = buildZip([
    { name: 'xl/workbook.xml', content: workbookXml, deflate: true },
    { name: 'xl/_rels/workbook.xml.rels', content: relsXml, deflate: false },
    { name: 'xl/sharedStrings.xml', content: sharedStringsXml, deflate: true },
    { name: 'xl/worksheets/sheet1.xml', content: sheet1Xml, deflate: true },
    { name: 'xl/worksheets/sheet2.xml', content: sheet2Xml, deflate: false },
  ]);

  const parsed = parseXlsxBuffer(xlsxBuf);
  assert.equal(parsed.sheets.length, 2);
  assert.equal(parsed.sheets[0].name, '四平台对比');
  assert.deepEqual(parsed.sheets[0].rows, [
    ['对比项', 'Authentik', 'Casdoor'],
    ['基本情况', '统一登录 & 应用接入', 'TRUE'],
  ]);
  assert.equal(parsed.sheets[1].name, '评分汇总');
  assert.deepEqual(parsed.sheets[1].rows, [
    ['平台', '', '总分'],
    ['Authentik', '', '95.5'],
  ]);
  assert.equal(parsed.sheets[0].truncated, false);
});
