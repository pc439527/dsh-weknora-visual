function PanelIcon() {
  return h('svg', {
    width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
  }, h('path', { d: 'M12 6C9.4 4 6.8 4 3 5v13c3.8-1 6.4-1 9 1 2.6-2 5.2-2 9-1V5c-3.8-1-6.4-1-9 1Zm0 0v13' }));
}

function WkIcon({ name, size = 15, style }) {
  const p = {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
    style: { flex: 'none', ...style },
  };
  switch (name) {
    case 'chevron-down': return h('svg', p, h('path', { d: 'M6 9l6 6 6-6' }));
    case 'chevron-right': return h('svg', p, h('path', { d: 'M9 6l6 6-6 6' }));
    case 'search': return h('svg', p, h('circle', { cx: 11, cy: 11, r: 7 }), h('path', { d: 'M20 20l-3.5-3.5' }));
    case 'plus': return h('svg', p, h('path', { d: 'M12 5v14M5 12h14' }));
    case 'refresh': return h('svg', p, h('path', { d: 'M21 12a9 9 0 1 1-2.64-6.36L21 8' }), h('path', { d: 'M21 3v5h-5' }));
    case 'sidebar': return h('svg', p, h('rect', { x: 3, y: 4, width: 18, height: 16, rx: 2 }), h('path', { d: 'M9 4v16' }));
    case 'maximize': return h('svg', p, h('path', { d: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7' }));
    case 'minimize': return h('svg', p, h('path', { d: 'M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7' }));
    case 'download': return h('svg', p, h('path', { d: 'M12 3v12m0 0l-4-4m4 4l4-4M4 19h16' }));
    case 'more': return h('svg', p, h('circle', { cx: 5, cy: 12, r: 1.5, fill: 'currentColor' }), h('circle', { cx: 12, cy: 12, r: 1.5, fill: 'currentColor' }), h('circle', { cx: 19, cy: 12, r: 1.5, fill: 'currentColor' }));
    case 'filter': return h('svg', p, h('path', { d: 'M4 6h16M7 12h10M10 18h4' }));
    case 'copy': return h('svg', p, h('rect', { x: 9, y: 9, width: 11, height: 11, rx: 2 }), h('path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }));
    case 'trash': return h('svg', p, h('path', { d: 'M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6' }));
    case 'tag': return h('svg', p, h('path', { d: 'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z' }), h('circle', { cx: 7, cy: 7, r: 1.2, fill: 'currentColor' }));
    case 'check': return h('svg', p, h('path', { d: 'M5 13l4 4L19 7' }));
    case 'eye': return h('svg', p, h('path', { d: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z' }), h('circle', { cx: 12, cy: 12, r: 3 }));
    case 'eye-off': return h('svg', p, h('path', { d: 'M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22' }));
    case 'arrow-left': return h('svg', p, h('path', { d: 'M15 18l-6-6 6-6' }));
    case 'arrow-right': return h('svg', p, h('path', { d: 'M9 18l6-6-6-6' }));
    case 'arrow-up-right': return h('svg', p, h('path', { d: 'M7 17L17 7M8 7h9v9' }));
    case 'arrow-down-left': return h('svg', p, h('path', { d: 'M17 7L7 17M16 17H7V8' }));
    case 'fit': return h('svg', p, h('circle', { cx: 12, cy: 12, r: 3 }), h('path', { d: 'M3 9V5a2 2 0 0 1 2-2h4M21 9V5a2 2 0 0 0-2-2h-4M3 15v4a2 2 0 0 0 2 2h4M21 15v4a2 2 0 0 1-2 2h-4' }));
    case 'graph': return h('svg', p, h('circle', { cx: 5, cy: 12, r: 2.5 }), h('circle', { cx: 19, cy: 6, r: 2.5 }), h('circle', { cx: 19, cy: 18, r: 2.5 }), h('line', { x1: 7.2, y1: 11, x2: 16.7, y2: 7 }), h('line', { x1: 7.2, y1: 13, x2: 16.7, y2: 17 }));
    case 'send': return h('svg', p, h('line', { x1: 22, y1: 2, x2: 11, y2: 13 }), h('polygon', { points: '22 2 15 22 11 13 2 9 22 2' }));
    case 'sort': return h('svg', p, h('path', { d: 'M3 6h18M6 12h12M10 18h4' }));
    case 'sparkles': return h('svg', p, h('path', { d: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z' }));
    case 'file': return h('svg', p, h('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }), h('polyline', { points: '14 2 14 8 20 8' }));
    case 'x': return h('svg', p, h('path', { d: 'M18 6L6 18M6 6l12 12' }));
    default: return null;
  }
}

function useDismiss(ref, open, onClose) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) onClose(); };
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
}

function translateWikiType(rawType, t) {
  const k = (rawType || '').toLowerCase();
  if (k === 'concept') return t('wikiConcept');
  if (k === 'entity') return t('wikiEntity');
  if (k === 'index') return t('wikiIndex');
  if (k === 'summary') return t('wikiSummary');
  return rawType || '';
}

function FileTypeIcon({ doc }) {
  const ext = getDocExt(doc);
  let color = '#94a3b8';
  let bg = 'rgba(148, 163, 184, 0.12)';
  let label = (ext || 'DOC').slice(0, 4).toUpperCase();
  if (ext === 'pdf') { color = '#f87171'; bg = 'rgba(248, 113, 113, 0.12)'; label = 'PDF'; }
  else if (ext === 'doc' || ext === 'docx') { color = '#60a5fa'; bg = 'rgba(96, 165, 250, 0.12)'; label = 'DOC'; }
  else if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') { color = '#4ade80'; bg = 'rgba(74, 222, 128, 0.12)'; label = 'XLS'; }
  else if (ext === 'html' || ext === 'htm') { color = '#fb923c'; bg = 'rgba(251, 146, 60, 0.12)'; label = 'HTML'; }
  else if (ext === 'url') { color = '#a78bfa'; bg = 'rgba(167, 139, 250, 0.12)'; label = 'URL'; }
  else if (ext === 'faq') { color = '#fbbf24'; bg = 'rgba(251, 191, 36, 0.12)'; label = 'FAQ'; }
  else if (ext === 'md' || ext === 'markdown' || ext === 'txt') { color = '#38bdf8'; bg = 'rgba(56, 189, 248, 0.12)'; label = ext === 'txt' ? 'TXT' : 'MD'; }

  return h('span', {
    className: 'weknora-filetype-icon',
    style: { background: bg, color },
    'aria-hidden': true,
  }, h('svg', { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none' },
    h('path', { d: 'M6 3h8l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z', stroke: color, strokeWidth: 1.5, strokeLinejoin: 'round', fill: 'none', opacity: 0.85 }),
    h('path', { d: 'M14 3v4h4', stroke: color, strokeWidth: 1.5, strokeLinejoin: 'round' }),
    h('text', {
      x: 11.5, y: 17, textAnchor: 'middle', fill: color,
      fontSize: label.length >= 4 ? 5.3 : 6.2, fontWeight: 700, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    }, label),
  ));
}

function stripDuplicateLeadingH1(content, title) {
  if (!content || !title) return content || '';
  const lines = content.replace(/\r\n?/gu, '\n').split('\n');
  let firstNonEmpty = 0;
  while (firstNonEmpty < lines.length && !lines[firstNonEmpty].trim()) firstNonEmpty++;
  if (firstNonEmpty >= lines.length) return content;
  const m = /^ {0,3}#\s+(.+)$/u.exec(lines[firstNonEmpty]);
  if (m) {
    const headingText = m[1].replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/gu, (_, s, l) => l || s).trim().toLowerCase();
    if (headingText === title.trim().toLowerCase()) {
      lines.splice(firstNonEmpty, 1);
      return lines.join('\n').replace(/^\n+/, '');
    }
  }
  return content;
}

function renderWikiInline(text, onOpenSlug, onHoverSlug = null) {
  if (typeof text !== 'string' || !text) return text;
  const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[([^\]]+)\]\(([^)\s]+)\)/gu;
  const out = [];
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    out.push(text.slice(last, m.index));
    last = m.index + m[0].length;
    if (m[1] !== undefined) {
      out.push(h('code', { key: m.index }, m[1]));
    } else if (m[2] !== undefined) {
      out.push(h('strong', { key: m.index }, m[2]));
    } else if (m[3]) {
      const slug = m[3].trim();
      const label = (m[4] || m[3]).trim();
      out.push(h('button', {
        key: m.index,
        type: 'button',
        className: 'weknora-wiki-link',
        onClick: () => onOpenSlug(slug),
        onMouseEnter: onHoverSlug ? (e) => onHoverSlug(slug, e.currentTarget.getBoundingClientRect()) : undefined,
        onMouseLeave: onHoverSlug ? () => onHoverSlug(null, null) : undefined,
      }, label));
    } else if (m[5] && m[6]) {
      const href = m[6].trim();
      if (/^https?:\/\//i.test(href)) {
        out.push(h('a', { key: m.index, href, target: '_blank', rel: 'noopener noreferrer' }, m[5]));
      } else {
        const slug = href.replace(/^\/+/, '');
        out.push(h('button', {
          key: m.index,
          type: 'button',
          className: 'weknora-wiki-link',
          onClick: () => onOpenSlug(slug),
          onMouseEnter: onHoverSlug ? (e) => onHoverSlug(slug, e.currentTarget.getBoundingClientRect()) : undefined,
          onMouseLeave: onHoverSlug ? () => onHoverSlug(null, null) : undefined,
        }, m[5]));
      }
    }
  }
  out.push(text.slice(last));
  return out;
}

function extractWikiHeadings(text) {
  const lines = (text || '').replace(/\r\n?/gu, '\n').split('\n');
  const headings = [];
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^ {0,3}(`{3,}|~{3,})/u.test(line)) { inFence = !inFence; continue; }
    if (inFence) continue;
    const m = /^ {0,3}(#{1,4})\s+(.+)$/u.exec(line);
    if (m) {
      const clean = m[2].replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/gu, (_, s, l) => l || s).trim();
      headings.push({ id: `weknora-wiki-h-${headings.length}`, level: m[1].length, text: clean });
    }
  }
  return headings;
}

function renderWikiMarkdown(text, onOpenSlug, images = [], t = null, onHoverSlug = null) {
  const lines = (text || '').replace(/\r\n?/gu, '\n').split('\n');
  const imageBySource = new Map(imageList(images, new Set(), new Set()).map(img => [img.source, img]));
  const blocks = [];
  let i = 0;
  let headingIdx = 0;
  const IMG_LINE_RE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)$/u;
  while (i < lines.length) {
    const line = lines[i++];
    if (!line.trim()) continue;
    const hMatch = /^ {0,3}(#{1,6})\s+(.+)$/u.exec(line);
    if (hMatch) {
      const hid = hMatch[1].length <= 4 ? `weknora-wiki-h-${headingIdx++}` : undefined;
      const level = Math.min(6, Math.max(2, hMatch[1].length));
      blocks.push(h(`h${level}`, { key: i, id: hid }, renderWikiInline(hMatch[2], onOpenSlug, onHoverSlug)));
      continue;
    }
    const imgMatch = IMG_LINE_RE.exec(line.trim());
    if (imgMatch && imageBySource.has(imgMatch[2]) && t) {
      blocks.push(h('div', { key: i, className: 'weknora-gallery' },
        h(ImagePreview, { image: imageBySource.get(imgMatch[2]), alt: imgMatch[1], t })));
      continue;
    }
    const fMatch = /^ {0,3}(`{3,}|~{3,})/u.exec(line);
    if (fMatch) {
      const start = i;
      while (i < lines.length && !lines[i].trim().startsWith(fMatch[1])) i++;
      blocks.push(h('pre', { key: i }, h('code', null, lines.slice(start, i).join('\n'))));
      i++;
      continue;
    }
    if (/^ {0,3}[-*+]\s+/u.test(line)) {
      const items = [line.replace(/^ {0,3}[-*+]\s+/u, '')];
      while (i < lines.length && /^ {0,3}[-*+]\s+/u.test(lines[i])) {
        items.push(lines[i++].replace(/^ {0,3}[-*+]\s+/u, ''));
      }
      blocks.push(h('ul', { key: i }, items.map((it, idx) => h('li', { key: idx }, renderWikiInline(it, onOpenSlug, onHoverSlug)))));
      continue;
    }
    if (/^ {0,3}\d+[.)]\s+/u.test(line)) {
      const items = [line.replace(/^ {0,3}\d+[.)]\s+/u, '')];
      while (i < lines.length && /^ {0,3}\d+[.)]\s+/u.test(lines[i])) {
        items.push(lines[i++].replace(/^ {0,3}\d+[.)]\s+/u, ''));
      }
      blocks.push(h('ol', { key: i }, items.map((it, idx) => h('li', { key: idx }, renderWikiInline(it, onOpenSlug, onHoverSlug)))));
      continue;
    }
    if (/^ {0,3}>\s?/u.test(line)) {
      const qLines = [line.replace(/^ {0,3}>\s?/u, '')];
      while (i < lines.length && /^ {0,3}>\s?/u.test(lines[i])) {
        qLines.push(lines[i++].replace(/^ {0,3}>\s?/u, ''));
      }
      blocks.push(h('blockquote', { key: i }, qLines.map((ln, idx) => h(Fragment, { key: idx }, idx > 0 ? h('br') : null, renderWikiInline(ln, onOpenSlug, onHoverSlug)))));
      continue;
    }
    const para = [line];
    while (i < lines.length && lines[i].trim() && !/^ {0,3}(?:#{1,6}\s+|`{3,}|~{3,}|[-*+]\s+|\d+[.)]\s+|>\s?)/u.test(lines[i]) && !IMG_LINE_RE.test(lines[i].trim())) {
      para.push(lines[i++]);
    }
    blocks.push(h('p', { key: i }, para.map((ln, idx) => h(Fragment, { key: idx }, idx > 0 ? h('br') : null, renderWikiInline(ln, onOpenSlug, onHoverSlug)))));
  }
  return h('div', { className: 'weknora-body' }, blocks);
}

function graphNodeColor(pageType) {
  const t = (pageType || '').toLowerCase();
  if (t === 'index') return '#4ADE80';
  if (t === 'summary') return '#60A5FA';
  if (t === 'concept') return '#A78BFA';
  if (t === 'entity') return '#FBBF24';
  return '#94A3B8';
}

function dispatchWorkbenchJump(detail) {
  if (typeof window === 'undefined') return;
  window.__weknoraPendingTarget = detail;
  window.dispatchEvent(new CustomEvent('weknora:open-workbench', { detail }));
}

function copyTextToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
  }
  return Promise.resolve(false);
}

async function dispatchAskInChat(prompt) {
  if (!prompt || typeof window === 'undefined') return { inserted: false, copied: false };
  const copied = await copyTextToClipboard(prompt);
  window.__weknoraPendingAskPrompt = prompt;
  window.dispatchEvent(new CustomEvent('weknora:ask-in-chat', { detail: { prompt } }));

  const inWorkbench = Boolean(document.querySelector('.weknora-wb'));
  if (inWorkbench) {
    const activeSessionItem = document.querySelector('[role="treeitem"][aria-selected="true"], [role="treeitem"][data-active="true"]');
    const sidebarPanelBtn = document.querySelector('button[aria-label="WeKnora 知识库"], button[aria-label="WeKnora KB"]');
    if (activeSessionItem) activeSessionItem.click();
    else if (sidebarPanelBtn) sidebarPanelBtn.click();
  }

  await new Promise(resolve => setTimeout(resolve, 140));
  if (window.__weknoraPendingAskPrompt !== prompt) {
    return { inserted: true, copied };
  }

  const editable = document.querySelector('[contenteditable="true"][role="textbox"], textarea[placeholder], [contenteditable="true"]');
  if (editable) {
    try {
      editable.focus();
      if (editable.tagName === 'TEXTAREA' || editable.tagName === 'INPUT') {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set
          || Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
        if (setter) setter.call(editable, prompt);
        else editable.value = prompt;
        editable.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        document.execCommand('selectAll', false, null);
        document.execCommand('insertText', false, prompt);
      }
      window.__weknoraPendingAskPrompt = null;
      return { inserted: true, copied };
    } catch {
      // clipboard fallback already completed
    }
  }
  return { inserted: false, copied };
}
