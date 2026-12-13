// Pure, framework-free helper functions shared between the browser client bundle
// and Node unit tests (tests/client-helpers.test.js).

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatShortTime(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const diff = Date.now() - d.getTime();
  if (diff >= 0 && diff < 60000) return '刚刚';
  if (diff >= 0 && diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
  if (diff >= 0 && diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
  if (diff >= 0 && diff < 7 * 86400000) return `${Math.floor(diff / 86400000)}天前`;
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return `${m}月${day}日`;
}

export function formatFullTime(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function estimateTokenCount(text) {
  if (typeof text !== 'string' || !text.trim()) return 0;
  let cjk = 0;
  let latinWords = 0;
  const cjkMatches = text.match(/[\u3400-\u9FFF\uF900-\uFAFF]/gu);
  if (cjkMatches) cjk = cjkMatches.length;
  const nonCjk = text.replace(/[\u3400-\u9FFF\uF900-\uFAFF]/gu, ' ').trim();
  if (nonCjk) latinWords = nonCjk.split(/\s+/u).filter(Boolean).length;
  return Math.max(1, Math.round(cjk * 1.15 + latinWords * 1.35));
}

export function getDocExt(doc) {
  if (!doc) return '';
  if (doc.type === 'faq') return 'faq';
  if (doc.type === 'url') return 'url';
  const name = (doc.fileName || doc.title || '').trim().toLowerCase();
  const m = /\.([a-z0-9]{1,8})$/iu.exec(name);
  if (m) return m[1];
  if (doc.fileType) return String(doc.fileType).toLowerCase();
  return doc.type === 'manual' ? 'md' : '';
}

export function isTableSeparator(line) {
  if (typeof line !== 'string') return false;
  const trimmed = line.trim();
  if (!trimmed.includes('-')) return false;
  // Multi-column table separator: | --- | --- | or --- | ---
  if (/^\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?$/u.test(trimmed)) return true;
  // Single-column pipe-delimited table separator: | --- | (common in DOCX callout boxes)
  if (/^\|\s*:?-{3,}:?\s*\|$/u.test(trimmed)) return true;
  return false;
}

export function splitTableCells(line) {
  const trimmed = String(line || '').trim().replace(/^\|/u, '').replace(/\|$/u, '');
  return trimmed.split(/(?<!\\)\|/u).map(cell => cell.replace(/\\\|/gu, '|').trim());
}

export function splitHtmlBreaks(text) {
  return String(text ?? '').split(/<br\s*\/?>/giu);
}

/**
 * Parse a Markdown document into structured block nodes.
 * - Supports single-column and multi-column GFM tables.
 * - Converts 1-column empty-header DOCX callout tables (`| |` + `| --- |` + `| ... |`)
 *   into dedicated `{ type: 'callout', lines }` blocks and drops redundant empty single-column shells.
 */
export function parseMarkdownBlocks(text) {
  const blocks = [];
  const lines = String(text || '').replace(/\r\n?/gu, '\n').split('\n');
  const listPattern = /^ {0,6}([-+*]|\d{1,9}[.)])\s+(.*)$/u;
  const fencePattern = /^ {0,3}(`{3,}|~{3,})([^\s`~]*)/u;
  const headingPattern = /^ {0,3}(#{1,6})[ \t]+(.+)$/u;
  const quotePattern = /^ {0,3}> ?/u;
  const hrPattern = /^ {0,3}(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/u;

  let index = 0;
  while (index < lines.length) {
    const key = index;
    const line = lines[index++];
    if (!line.trim()) continue;

    const fenceMatch = fencePattern.exec(line);
    const heading = headingPattern.exec(line);
    const item = listPattern.exec(line);

    if (fenceMatch) {
      const fence = fenceMatch[1];
      const lang = fenceMatch[2] || '';
      const closeFence = new RegExp(`^ {0,3}${fence[0]}{${fence.length},}\\s*$`, 'u');
      const start = index;
      while (index < lines.length && !closeFence.test(lines[index])) index++;
      blocks.push({ type: 'code', key, lang, code: lines.slice(start, index).join('\n') });
      index++;
      continue;
    }

    if (hrPattern.test(line)) {
      blocks.push({ type: 'hr', key });
      continue;
    }

    if (heading) {
      blocks.push({ type: 'heading', key, level: heading[1].length, text: heading[2] });
      continue;
    }

    if (line.includes('|') && index < lines.length && isTableSeparator(lines[index])) {
      const headers = splitTableCells(line);
      index++; // consume separator
      const rows = [];
      while (index < lines.length && lines[index].trim() && lines[index].includes('|')) {
        // Stop if the next two lines start a new table header + separator right below an empty shell
        if (index + 1 < lines.length && isTableSeparator(lines[index + 1]) && rows.length === 0) break;
        rows.push(splitTableCells(lines[index++]));
      }
      const headerAllEmpty = headers.every(cell => !cell.trim());
      const nonEmptyRows = rows.filter(row => row.some(cell => cell.trim()));

      // Drop empty table shells (`| |\n| --- |`) generated by Word layout frames
      if (headerAllEmpty && nonEmptyRows.length === 0) continue;

      // Single-column empty-header tables are DOCX callout boxes
      if (headers.length === 1 && headerAllEmpty) {
        const calloutLines = [];
        for (const row of nonEmptyRows) {
          for (const part of splitHtmlBreaks(row[0] ?? '')) {
            calloutLines.push(part);
          }
        }
        if (calloutLines.some(l => l.trim())) {
          blocks.push({ type: 'callout', key, lines: calloutLines });
        }
        continue;
      }

      blocks.push({ type: 'table', key, headers, rows: nonEmptyRows, hideHeader: headerAllEmpty });
      continue;
    }

    if (item) {
      const ordered = /^\d/u.test(item[1]);
      const items = [item[2]];
      while (index < lines.length) {
        const next = listPattern.exec(lines[index]);
        if (!next || /^\d/u.test(next[1]) !== ordered) break;
        items.push(next[2]);
        index++;
      }
      blocks.push({
        type: 'list',
        key,
        ordered,
        start: ordered ? Number.parseInt(item[1], 10) : 1,
        items,
      });
      continue;
    }

    if (quotePattern.test(line)) {
      const quote = [line.replace(quotePattern, '')];
      while (index < lines.length && quotePattern.test(lines[index])) {
        quote.push(lines[index++].replace(quotePattern, ''));
      }
      blocks.push({ type: 'quote', key, lines: quote });
      continue;
    }

    const paragraph = [line];
    while (
      index < lines.length
      && lines[index].trim()
      && !fencePattern.test(lines[index])
      && !hrPattern.test(lines[index])
      && !headingPattern.test(lines[index])
      && !listPattern.test(lines[index])
      && !quotePattern.test(lines[index])
      && !(lines[index].includes('|') && index + 1 < lines.length && isTableSeparator(lines[index + 1]))
    ) {
      paragraph.push(lines[index++]);
    }
    blocks.push({ type: 'paragraph', key, lines: paragraph });
  }

  return blocks;
}

/**
 * Stitch consecutive RAG chunks into a clean continuous document preview,
 * stripping duplicate overlapping suffix/prefix sentences introduced by sliding-window chunkers.
 */
export function mergeChunksWithOverlap(chunks) {
  const parts = (Array.isArray(chunks) ? chunks : [])
    .map(c => (typeof c === 'string' ? c : (c?.content || '')).replace(/\r\n?/gu, '\n').trim())
    .filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];

  let merged = parts[0];
  for (let i = 1; i < parts.length; i++) {
    const next = parts[i];
    if (merged.includes(next) && next.length >= 24) continue;

    // 1. Check exact trailing-line / leading-line overlap (up to 6 lines)
    const prevLines = merged.split('\n');
    const nextLines = next.split('\n');
    const maxLineOverlap = Math.min(6, prevLines.length, nextLines.length);
    let lineOverlap = 0;
    for (let k = maxLineOverlap; k >= 1; k--) {
      let match = true;
      for (let j = 0; j < k; j++) {
        if (prevLines[prevLines.length - k + j].trim() !== nextLines[j].trim()) {
          match = false;
          break;
        }
      }
      if (match) {
        const overlapChars = nextLines.slice(0, k).join('').trim().length;
        if (overlapChars >= 12) {
          lineOverlap = k;
          break;
        }
      }
    }
    if (lineOverlap > 0) {
      const rest = nextLines.slice(lineOverlap).join('\n').trim();
      if (rest) merged = `${merged}\n\n${rest}`;
      continue;
    }

    // 2. Check character suffix/prefix overlap (between 16 and 320 chars)
    const maxCharCheck = Math.min(320, merged.length, next.length);
    let charOverlap = 0;
    for (let len = maxCharCheck; len >= 16; len--) {
      if (merged.endsWith(next.slice(0, len))) {
        charOverlap = len;
        break;
      }
    }
    if (charOverlap > 0) {
      const rest = next.slice(charOverlap).trimStart();
      if (rest) merged = `${merged}${merged.endsWith('\n') ? '' : '\n\n'}${rest}`;
      continue;
    }

    // 3. Single repeated sentence at boundary (e.g., last non-empty line equals first non-empty line)
    const lastNonEmpty = [...prevLines].reverse().find(l => l.trim());
    const firstNonEmptyIdx = nextLines.findIndex(l => l.trim());
    if (lastNonEmpty && firstNonEmptyIdx >= 0 && lastNonEmpty.trim().length >= 12
      && lastNonEmpty.trim() === nextLines[firstNonEmptyIdx].trim()) {
      const rest = nextLines.slice(firstNonEmptyIdx + 1).join('\n').trim();
      if (rest) merged = `${merged}\n\n${rest}`;
      continue;
    }

    merged = `${merged}\n\n${next}`;
  }
  return merged;
}

export function filterAndSortDocuments(docs, { statusFilter = 'all', extFilter = 'all', sortBy = 'time', sortDir = 'desc' } = {}) {
  const list = Array.isArray(docs) ? docs : [];
  const filtered = list.filter(d => {
    if (statusFilter !== 'all') {
      const st = d?.parseStatus;
      if (statusFilter === 'failed') {
        if (st !== 'failed' && st !== 'error') return false;
      } else if (statusFilter === 'processing') {
        if (!st || st === 'completed' || st === 'enabled' || st === 'failed' || st === 'error' || st === 'disabled') return false;
      }
    }
    if (extFilter && extFilter !== 'all') {
      const ext = getDocExt(d);
      if (extFilter === 'doc') {
        if (ext !== 'doc' && ext !== 'docx') return false;
      } else if (extFilter === 'xls') {
        if (ext !== 'xls' && ext !== 'xlsx' && ext !== 'csv') return false;
      } else if (extFilter === 'html') {
        if (ext !== 'html' && ext !== 'htm') return false;
      } else if (extFilter === 'md') {
        if (ext !== 'md' && ext !== 'markdown' && ext !== 'txt' && ext !== 'manual') return false;
      } else if (ext !== extFilter) {
        return false;
      }
    }
    return true;
  });

  const dir = sortDir === 'asc' ? 1 : -1;
  return [...filtered].sort((a, b) => {
    if (sortBy === 'name') {
      const na = String(a?.title || a?.fileName || '').toLowerCase();
      const nb = String(b?.title || b?.fileName || '').toLowerCase();
      return na.localeCompare(nb, 'zh-Hans-CN') * dir;
    }
    if (sortBy === 'size') {
      const sa = Number(a?.fileSize) || 0;
      const sb = Number(b?.fileSize) || 0;
      return (sa - sb) * dir;
    }
    const ta = new Date(a?.updatedAt || a?.createdAt || 0).getTime() || 0;
    const tb = new Date(b?.updatedAt || b?.createdAt || 0).getTime() || 0;
    return (ta - tb) * dir;
  });
}

export function inferNodeCluster(node, fallbackLabel = 'Other') {
  if (node?.group && String(node.group).trim()) return String(node.group).trim();
  const title = (node?.title || node?.slug || '').toUpperCase();
  if (/\b(HANA|DB|MYSQL|REDIS|MONGO|SQL)\b/.test(title)) return '数据库 / HANA';
  if (/\b(SAP|S4HANA|ECC|ABAP|FICO|DART|FTWP|SS4|DS4|QS4|PS4)\b/.test(title)) return 'SAP / ERP';
  if (/\b(OA|ECOLOGY|泛微|IAM|AUTHENTIK|SSO|LDAP|CASDOOR|MAXKEY|KEYCLOAK)\b/.test(title)) return 'OA / 认证';
  if (/(监控|运维|告警|部署|备份|日志|PROMETHEUS|GRAFANA|NGINX|DOCKER|K8S|EMQX|CANAL)/.test(title)) return '运维监控';
  return fallbackLabel;
}

/**
 * Upgraded knowledge graph layout engine:
 * - Global mode: force-directed with generous separation & collision pass.
 * - Cluster mode: non-overlapping dynamically-sized cluster circles with
 *   phyllotaxis (golden-angle) packing inside each cluster so 100+ nodes never
 *   collapse into a caterpillar spiral.
 */
export function computeGraphLayout(nodes, edges, mode = 'global', otherClusterLabel = 'Other') {
  const capped = (Array.isArray(nodes) ? nodes : []).slice(0, 260);
  const idToIndex = new Map(capped.map((n, idx) => [n.id, idx]));
  const activeEdges = (Array.isArray(edges) ? edges : []).filter(e => idToIndex.has(e.source) && idToIndex.has(e.target));
  const count = capped.length;
  if (!count) return { positions: [], edges: [], clusters: [], idToIndex, clusterByNodeId: new Map() };

  const degArr = new Array(count).fill(0);
  for (const e of activeEdges) {
    degArr[idToIndex.get(e.source)]++;
    degArr[idToIndex.get(e.target)]++;
  }

  const width = 1040;
  const height = 640;
  const cx = width / 2;
  const cy = height / 2;

  if (mode === 'cluster') {
    const groups = new Map();
    capped.forEach((n, idx) => {
      const g = inferNodeCluster(n, otherClusterLabel);
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push({ node: n, idx, deg: degArr[idx] });
    });

    const entries = [...groups.entries()].sort((a, b) => b[1].length - a[1].length);
    const clusterCount = entries.length;
    const pos = new Array(count);
    const clusterByNodeId = new Map();

    // Compute each cluster's natural radius based on member count (area ~ member count)
    const clusterSpecs = entries.map(([label, members]) => {
      members.sort((a, b) => b.deg - a.deg);
      const localR = Math.max(58, Math.min(240, 28 + Math.sqrt(members.length) * 21));
      return { label, members, localR, haloR: localR + 26, x: cx, y: cy };
    });

    // Place cluster centers cleanly without overlap
    if (clusterCount === 1) {
      clusterSpecs[0].x = cx;
      clusterSpecs[0].y = cy;
    } else if (clusterCount <= 3) {
      const totalSpan = clusterSpecs.reduce((acc, c) => acc + c.haloR * 2, 0) + (clusterCount - 1) * 48;
      let cursor = cx - totalSpan / 2;
      for (const spec of clusterSpecs) {
        spec.x = cursor + spec.haloR;
        spec.y = cy;
        cursor += spec.haloR * 2 + 48;
      }
    } else {
      // Place largest cluster near center-top or distribute all on an ellipse then separate
      const maxR = Math.max(...clusterSpecs.map(c => c.haloR));
      const ringR = Math.max(250, maxR * 1.65 + clusterCount * 18);
      clusterSpecs.forEach((spec, gi) => {
        const angle = (2 * Math.PI * gi) / clusterCount - Math.PI / 2;
        spec.x = cx + Math.cos(angle) * ringR * 1.15;
        spec.y = cy + Math.sin(angle) * ringR * 0.88;
      });
      // Pairwise cluster repulsion so cluster halos NEVER overlap (including title gap)
      for (let pass = 0; pass < 36; pass++) {
        for (let a = 0; a < clusterCount; a++) {
          for (let b = a + 1; b < clusterCount; b++) {
            const ca = clusterSpecs[a];
            const cb = clusterSpecs[b];
            const minGap = ca.haloR + cb.haloR + 46;
            const dx = cb.x - ca.x;
            const dy = cb.y - ca.y;
            const d = Math.sqrt(dx * dx + dy * dy) || 0.1;
            if (d < minGap) {
              const push = (minGap - d) * 0.52;
              const ux = dx / d;
              const uy = dy / d;
              ca.x -= ux * push; ca.y -= uy * push;
              cb.x += ux * push; cb.y += uy * push;
            }
          }
        }
      }
    }

    // Pack nodes inside each cluster using golden-angle phyllotaxis (sunflower spiral)
    // so nodes fill the disk evenly instead of piling on one outer circle.
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const clusters = [];
    for (const spec of clusterSpecs) {
      const { label, members, localR, haloR, x: gcx, y: gcy } = spec;
      clusters.push({ label, x: gcx, y: gcy, r: haloR, count: members.length });
      const nCount = members.length;
      members.forEach((m, mi) => {
        clusterByNodeId.set(m.node.id, label);
        if (mi === 0) {
          pos[m.idx] = { x: gcx, y: gcy };
        } else {
          const frac = Math.sqrt(mi / Math.max(1, nCount));
          const dist = Math.min(localR - 8, Math.max(22, frac * (localR - 6)));
          const theta = mi * goldenAngle;
          pos[m.idx] = { x: gcx + Math.cos(theta) * dist, y: gcy + Math.sin(theta) * dist };
        }
      });

      // Local collision separation within each cluster
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < nCount; i++) {
          const ia = members[i].idx;
          const ra = Math.min(15, Math.max(4, 4 + Math.sqrt(degArr[ia]) * 1.9));
          for (let j = i + 1; j < nCount; j++) {
            const ib = members[j].idx;
            const rb = Math.min(15, Math.max(4, 4 + Math.sqrt(degArr[ib]) * 1.9));
            const minDist = ra + rb + 6;
            const dx = pos[ib].x - pos[ia].x;
            const dy = pos[ib].y - pos[ia].y;
            const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
            if (d < minDist) {
              const push = (minDist - d) * 0.5;
              const ux = dx / d;
              const uy = dy / d;
              pos[ia].x -= ux * push; pos[ia].y -= uy * push;
              pos[ib].x += ux * push; pos[ib].y += uy * push;
            }
          }
        }
      }
      // Recalculate tight bounding haloR after separation
      let maxDist = localR;
      for (const m of members) {
        const dx = pos[m.idx].x - gcx;
        const dy = pos[m.idx].y - gcy;
        const rNode = Math.min(15, Math.max(4, 4 + Math.sqrt(degArr[m.idx]) * 1.9));
        maxDist = Math.max(maxDist, Math.sqrt(dx * dx + dy * dy) + rNode + 14);
      }
      clusters[clusters.length - 1].r = Math.round(maxDist);
    }

    return {
      positions: capped.map((node, idx) => ({ ...node, x: pos[idx].x, y: pos[idx].y, deg: degArr[idx], cluster: clusterByNodeId.get(node.id) || otherClusterLabel })),
      edges: activeEdges,
      clusters,
      idToIndex,
      clusterByNodeId,
    };
  }

  const radius = Math.min(width, height) * 0.42;
  const pos = capped.map((n, idx) => {
    const angle = (2 * Math.PI * idx) / count;
    const r = n.pageType === 'index' ? 0 : radius * (0.35 + 0.65 * Math.sqrt(((idx % 11) + 1) / 11));
    return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r, vx: 0, vy: 0 };
  });
  const iterations = count > 140 ? 48 : 75;
  const kRepel = count > 120 ? 5200 : 3600;
  const kSpring = 0.028;
  const targetLen = count > 100 ? 115 : 135;

  for (let iter = 0; iter < iterations; iter++) {
    for (let a = 0; a < count; a++) {
      for (let b = a + 1; b < count; b++) {
        const dx = pos[b].x - pos[a].x;
        const dy = pos[b].y - pos[a].y;
        const d2 = dx * dx + dy * dy + 36;
        const d = Math.sqrt(d2);
        const f = kRepel / d2;
        const fx = (dx / d) * f;
        const fy = (dy / d) * f;
        pos[a].vx -= fx; pos[a].vy -= fy;
        pos[b].vx += fx; pos[b].vy += fy;
      }
    }
    for (const edge of activeEdges) {
      const a = idToIndex.get(edge.source);
      const b = idToIndex.get(edge.target);
      const dx = pos[b].x - pos[a].x;
      const dy = pos[b].y - pos[a].y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const f = (d - targetLen) * kSpring;
      const fx = (dx / d) * f;
      const fy = (dy / d) * f;
      pos[a].vx += fx; pos[a].vy += fy;
      pos[b].vx -= fx; pos[b].vy -= fy;
    }
    for (let i = 0; i < count; i++) {
      pos[i].vx += (cx - pos[i].x) * 0.006;
      pos[i].vy += (cy - pos[i].y) * 0.006;
      pos[i].x += Math.max(-22, Math.min(22, pos[i].vx * 0.45));
      pos[i].y += Math.max(-22, Math.min(22, pos[i].vy * 0.45));
      pos[i].vx *= 0.58;
      pos[i].vy *= 0.58;
    }
  }

  for (let pass = 0; pass < 3; pass++) {
    for (let a = 0; a < count; a++) {
      const ra = Math.min(16, Math.max(4, 4 + Math.sqrt(degArr[a]) * 2.1));
      for (let b = a + 1; b < count; b++) {
        const rb = Math.min(16, Math.max(4, 4 + Math.sqrt(degArr[b]) * 2.1));
        const minDist = ra + rb + 11;
        const dx = pos[b].x - pos[a].x;
        const dy = pos[b].y - pos[a].y;
        const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        if (d < minDist) {
          const push = (minDist - d) * 0.5;
          const ux = dx / d;
          const uy = dy / d;
          pos[a].x -= ux * push; pos[a].y -= uy * push;
          pos[b].x += ux * push; pos[b].y += uy * push;
        }
      }
    }
  }

  return {
    positions: capped.map((node, idx) => ({ ...node, x: pos[idx].x, y: pos[idx].y, deg: degArr[idx] })),
    edges: activeEdges,
    clusters: [],
    idToIndex,
    clusterByNodeId: new Map(),
  };
}

export function computeGraphFitTransform(positions, clusters = [], { viewWidth = 1040, viewHeight = 640, paddingX = 110, paddingY = 96 } = {}) {
  if (!Array.isArray(positions) || positions.length === 0) {
    return { zoom: 0.9, pan: { x: 0, y: 0 } };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const n of positions) {
    const r = Math.min(16, Math.max(4, 4 + Math.sqrt(n.deg || 0) * 2.1));
    if (n.x - r < minX) minX = n.x - r;
    if (n.x + r > maxX) maxX = n.x + r;
    if (n.y - r < minY) minY = n.y - r;
    if (n.y + r + 18 > maxY) maxY = n.y + r + 18;
  }
  for (const cl of (clusters || [])) {
    if (cl.x - cl.r < minX) minX = cl.x - cl.r;
    if (cl.x + cl.r > maxX) maxX = cl.x + cl.r;
    if (cl.y - cl.r - 24 < minY) minY = cl.y - cl.r - 24;
    if (cl.y + cl.r > maxY) maxY = cl.y + cl.r;
  }
  const spanX = Math.max(180, maxX - minX + paddingX * 2);
  const spanY = Math.max(140, maxY - minY + paddingY * 2);
  const zoom = Math.max(0.28, Math.min(1.8, +(Math.min(viewWidth / spanX, viewHeight / spanY)).toFixed(2)));
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;
  return {
    zoom,
    pan: {
      x: Math.round((viewWidth / 2 - midX) * zoom),
      y: Math.round((viewHeight / 2 - midY) * zoom),
    },
  };
}

export function buildWikiIndexOverview(pages, folders = [], translateType = x => x) {
  const list = Array.isArray(pages) ? pages : [];
  const folderMap = new Map((Array.isArray(folders) ? folders : []).map(f => [f.id, f.name]));
  const knowledge = list.filter(p => p.pageType !== 'summary' && p.pageType !== 'index');
  const summaries = list.filter(p => p.pageType === 'summary');
  const groups = new Map();
  for (const p of knowledge) {
    const raw = p.folderName || (p.folderId ? folderMap.get(p.folderId) : '') || translateType(p.pageType) || 'General';
    const label = translateType(raw) || raw;
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(p);
  }
  const categories = [...groups.entries()]
    .map(([name, items]) => ({ name, count: items.length, sample: items.slice(0, 5) }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-Hans-CN'));

  const recent = [...knowledge]
    .filter(p => p.updatedAt)
    .sort((a, b) => (new Date(b.updatedAt).getTime() || 0) - (new Date(a.updatedAt).getTime() || 0))
    .slice(0, 8);

  return {
    totalPages: knowledge.length + summaries.length,
    knowledgeCount: knowledge.length,
    summaryCount: summaries.length,
    categoryCount: categories.length,
    categories,
    summaries: summaries.slice(0, 8),
    recent: recent.length > 0 ? recent : knowledge.slice(0, 8),
  };
}

export function resolveQuickScopeCheckState({ enabled, overrides, effective, kbs }) {
  const activeKbIds = Array.isArray(overrides?.knowledgeBaseIds) ? overrides.knowledgeBaseIds : [];
  const defaultKbIds = Array.isArray(effective?.knowledgeBaseIds) ? effective.knowledgeBaseIds : [];
  const usingSettingsDefault = activeKbIds.length === 0;
  return {
    activeKbIds,
    defaultKbIds,
    usingSettingsDefault,
    // Even when WeKnora toggle is off, clearly mark "Use Settings Default" as the active scope choice
    // instead of rendering every checkbox unchecked.
    defaultRowChecked: usingSettingsDefault,
    allKbsCount: Array.isArray(kbs) ? kbs.length : 0,
    isEnabled: Boolean(enabled),
  };
}

const WEKNORA_COMMAND_PREFIX = '/weknora';

function quoteCliToken(value) {
  const str = String(value ?? '').trim();
  if (!str) return '';
  if (!/[\s"'\\]/u.test(str)) return str;
  return `"${str.replace(/["\\]/gu, '')}"`;
}

/**
 * Build the managed `/weknora ... ` composer prefix reflecting the session's
 * active quick-scope overrides so submitting the composer deterministically
 * invokes `/weknora` against the selected knowledge base(s) and options.
 */
export function buildWeKnoraCommandPrefix({ overrides = null, effective = null, kbs = [], webSearchAvailable = false } = {}) {
  const parts = [WEKNORA_COMMAND_PREFIX];
  const ov = overrides && typeof overrides === 'object' ? overrides : {};
  const eff = effective && typeof effective === 'object' ? effective : {};
  const kbList = Array.isArray(kbs) ? kbs : [];

  const activeKbIds = Array.isArray(ov.knowledgeBaseIds)
    ? [...new Set(ov.knowledgeBaseIds.map(id => String(id ?? '').trim()).filter(Boolean))]
    : [];

  if (activeKbIds.length > 0) {
    const kbById = new Map(kbList.map(kb => [kb.id, kb]));
    const nameCounts = new Map();
    for (const kb of kbList) {
      const n = typeof kb?.name === 'string' ? kb.name.trim().toLowerCase() : '';
      if (n) nameCounts.set(n, (nameCounts.get(n) || 0) + 1);
    }
    const tokens = activeKbIds.map(id => {
      const kb = kbById.get(id);
      const rawName = typeof kb?.name === 'string' ? kb.name.trim() : '';
      const safeName = rawName
        && !/[,;"'\r\n\\]/u.test(rawName)
        && (nameCounts.get(rawName.toLowerCase()) || 0) <= 1;
      return safeName ? rawName : id;
    });
    const joined = tokens.join(',');
    parts.push('--kb', quoteCliToken(joined));
  }

  const effectiveMode = ov.chatMode ?? eff.chatMode;
  const overrideAgentId = typeof ov.agentId === 'string' ? ov.agentId.trim() : '';
  if (overrideAgentId && effectiveMode === 'agent') {
    parts.push('--agent', quoteCliToken(overrideAgentId));
  } else if (ov.chatMode === 'agent' || ov.chatMode === 'knowledge') {
    parts.push('--mode', ov.chatMode);
  }

  if (webSearchAvailable && typeof ov.webSearchEnabled === 'boolean') {
    parts.push(ov.webSearchEnabled ? '--web' : '--no-web');
  }

  return `${parts.join(' ')} `;
}

/**
 * Parse a leading `/weknora` command and any managed scope flags
 * (`--kb`/`-k`, `--mode`, `--agent`, `--web`, `--no-web`) from a composer draft,
 * leaving user-specified flags (e.g. `--session`, `--new`, `--tag`) and question text untouched.
 */
export function parseWeKnoraDraftPrefix(draft) {
  const text = typeof draft === 'string' ? draft : '';
  const cmdMatch = /^([ \t]*)\/weknora(?=\s|$)([ \t]*)/u.exec(text);
  if (!cmdMatch) {
    return {
      hasCommand: false,
      start: 0,
      cmdEnd: 0,
      end: 0,
      prefix: '',
      rest: text,
      isEmptyQuery: text.trim().length === 0,
    };
  }
  const start = cmdMatch[1].length;
  const cmdEnd = start + WEKNORA_COMMAND_PREFIX.length;
  let cursor = cmdMatch[0].length;

  while (cursor < text.length) {
    const slice = text.slice(cursor);
    const flagMatch = /^(?:(?:--kb|-k)(?:=|\s+)(?:"[^"]*"|'[^']*'|\S+)|--mode(?:=|\s+)(?:knowledge|agent)|--agent(?:=|\s+)(?:"[^"]*"|'[^']*'|\S+)|--(?:no-)?web)(?:[ \t]+|$)/iu.exec(slice);
    if (!flagMatch) break;
    cursor += flagMatch[0].length;
  }

  const rest = text.slice(cursor);
  return {
    hasCommand: true,
    start,
    cmdEnd,
    end: cursor,
    prefix: text.slice(start, cursor),
    rest,
    isEmptyQuery: rest.trim().length === 0,
  };
}

/**
 * Treat a composer containing only an empty `/weknora [scope flags]` prefix
 * as empty of user draft text so card restore/follow-up buttons remain usable.
 */
export function isWeKnoraComposerEmpty(input) {
  if (!input || typeof input !== 'object') return false;
  const draft = typeof input.draft === 'string' ? input.draft : '';
  if (draft === '') return true;
  const claimedWeKnora = input.phase === 'claimed' && input.claim?.name === 'weknora';
  const plain = input.phase === 'plain' && !input.claim;
  if (!claimedWeKnora && !plain) return false;
  const parsed = parseWeKnoraDraftPrefix(draft);
  return parsed.hasCommand && parsed.isEmptyQuery;
}

/**
 * Compute the exact `inputActions.insertText(text, { start, end, draftRev })`
 * edit for applying, removing, or replacing a `/weknora` command prefix,
 * properly accounting for DSH's 1-coordinate claimed command chip.
 */
export function computeWeKnoraInsertEdit(input, action, targetText = `${WEKNORA_COMMAND_PREFIX} `, busy = false) {
  if (!input || typeof input !== 'object' || busy) return null;
  if ((input.attachmentIds?.length ?? 0) > 0 || (input.occurrences?.length ?? 0) > 0) return null;

  const draft = typeof input.draft === 'string' ? input.draft : '';
  const draftRev = input.draftRev;
  const claimed = input.phase === 'claimed' && input.claim?.name === 'weknora';
  const plain = input.phase === 'plain' && !input.claim;
  if (!claimed && !plain) return null;

  const parsed = parseWeKnoraDraftPrefix(draft);
  if (claimed && (!parsed.hasCommand || parsed.start !== 0)) return null;

  if (action === 'apply') {
    const desired = typeof targetText === 'string' && targetText.startsWith(WEKNORA_COMMAND_PREFIX)
      ? targetText
      : `${WEKNORA_COMMAND_PREFIX} `;
    if (claimed) {
      const targetTail = desired.slice(WEKNORA_COMMAND_PREFIX.length);
      const currentTail = draft.slice(WEKNORA_COMMAND_PREFIX.length, parsed.end);
      if (currentTail === targetTail) return { noop: true };
      return {
        text: targetTail,
        start: 1,
        end: 1 + (parsed.end - WEKNORA_COMMAND_PREFIX.length),
        draftRev,
      };
    }
    if (parsed.hasCommand) {
      if (parsed.start === 0 && draft.slice(0, parsed.end) === desired) return { noop: true };
      return {
        text: desired,
        start: parsed.start,
        end: parsed.end,
        draftRev,
      };
    }
    if (draft.trimStart().startsWith('/')) return null;
    return {
      text: desired,
      start: 0,
      end: 0,
      draftRev,
    };
  }

  if (action === 'remove') {
    if (!parsed.hasCommand) return { noop: true };
    if (claimed) {
      return {
        text: '',
        start: 0,
        end: 1 + (parsed.end - WEKNORA_COMMAND_PREFIX.length),
        draftRev,
      };
    }
    return {
      text: '',
      start: parsed.start,
      end: parsed.end,
      draftRev,
    };
  }

  if (action === 'replace-empty') {
    if (!isWeKnoraComposerEmpty(input)) return null;
    const replacement = typeof targetText === 'string' ? targetText : '';
    if (!replacement) return null;
    if (claimed) {
      const tailEnd = 1 + (draft.length - WEKNORA_COMMAND_PREFIX.length);
      if (replacement.startsWith(`${WEKNORA_COMMAND_PREFIX} `) || replacement === WEKNORA_COMMAND_PREFIX) {
        return {
          text: replacement.slice(WEKNORA_COMMAND_PREFIX.length),
          start: 1,
          end: tailEnd,
          draftRev,
        };
      }
      return {
        text: replacement,
        start: 0,
        end: tailEnd,
        draftRev,
      };
    }
    return {
      text: replacement,
      start: 0,
      end: draft.length,
      draftRev,
    };
  }

  return null;
}
