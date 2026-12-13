function imageRecord(value) {
  if (typeof value?.source !== 'string' || !value.source || typeof value.path !== 'string') return null;
  if (value.path !== '' && !/^api\/weknora-visual\/image\?token=[A-Za-z0-9_-]{1,6000}$/u.test(value.path)) return null;
  return { source: value.source, path: value.path, alt: typeof value.alt === 'string' ? value.alt : '' };
}

function imageList(values, seenSources = new Set(), seenPaths = new Set()) {
  if (!Array.isArray(values)) return [];
  const images = [];
  for (const value of values) {
    const image = imageRecord(value);
    if (!image || seenSources.has(image.source) || (image.path && seenPaths.has(image.path))) continue;
    seenSources.add(image.source);
    if (image.path) seenPaths.add(image.path);
    images.push(image);
  }
  return images;
}

function cleanCitationMarkup(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/<think\b[^>]*>[\s\S]*?<\/think>/giu, '')
    .replace(/<think\b[^>]*>[\s\S]*$/giu, '')
    .replace(/<(?:kb|ref)\b[^>]*\/>/giu, '')
    .replace(/<ref\b[^>]*>([\s\S]*?)<\/ref>/giu, '$1')
    .replace(/<(?:kb|ref)\b[^>]*$/giu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function parseJsonOutcome(text) {
  try {
    const result = JSON.parse(text);
    return result && typeof result === 'object' ? result : null;
  } catch {
    return null;
  }
}

function parseAskOutcome(text) {
  const result = parseJsonOutcome(text);
  if (result?.version !== 1 || typeof result.answer !== 'string'
    || !Array.isArray(result.images) || !Array.isArray(result.references)) return null;
  const images = imageList(result.images, new Set(), new Set());
  return {
    answer: cleanCitationMarkup(result.answer),
    images,
    references: result.references.filter(value => typeof value?.title === 'string'
      && typeof value.excerpt === 'string').map(value => ({
        title: cleanCitationMarkup(value.title),
        excerpt: cleanCitationMarkup(value.excerpt),
        knowledgeBaseName: typeof value.knowledgeBaseName === 'string' ? value.knowledgeBaseName : '',
        images: imageList(value.images, new Set(), new Set()),
      })),
    knowledgeBases: Array.isArray(result.knowledgeBases) ? result.knowledgeBases : [],
    sessionId: typeof result.sessionId === 'string' ? result.sessionId : '',
    mode: result.mode === 'agent' ? 'agent' : 'knowledge',
    agentId: typeof result.agentId === 'string' ? result.agentId : '',
    webSearchEnabled: result.webSearchEnabled === true,
    tagIds: Array.isArray(result.tagIds) ? result.tagIds : [],
    noMatch: result.noMatch === true,
    truncated: result.truncated === true,
  };
}

function ImagePreview({ image, alt, t }) {
  const [failed, setFailed] = useState(false);
  const show = useContext(ImageViewer);
  const src = image.path;
  const description = alt || image.alt || t('image');
  if (failed || !src) {
    return h('span', { className: 'weknora-caption', role: failed ? 'status' : undefined },
      `${t('unavailable')} · ${description}`);
  }
  return h('button', {
    type: 'button', className: 'weknora-button weknora-image',
    onClick: event => { show({ src, description, opener: event.currentTarget }); },
    'aria-label': `${t('enlarge')} · ${description}`, 'aria-haspopup': 'dialog',
  }, h('img', { src, alt: description, loading: 'lazy', decoding: 'async', onError: () => setFailed(true) }));
}

function ImageDialog({ preview, dismiss, t }) {
  const [failed, setFailed] = useState(false);
  const dialog = useRef(null);
  const name = useId();
  useLayoutEffect(() => { dialog.current?.showModal(); }, []);
  return h('dialog', {
    className: 'weknora-dialog', ref: dialog, 'aria-labelledby': name,
    onClose: () => { dismiss(null); preview.opener?.focus?.(); },
  },
  h('button', { className: 'weknora-button', type: 'button',
    onClick: () => dialog.current?.close() }, t('close')),
  h('p', { id: name }, preview.description),
  failed ? h('p', { role: 'status' }, t('unavailable'))
    : h('img', { src: preview.src, alt: preview.description, onError: () => setFailed(true) }));
}

function renderGallery(images, t) {
  if (images.length === 0) return null;
  return h('div', { className: 'weknora-gallery' }, images.map((image, index) =>
    h(ImagePreview, { key: `${index}:${image.path}`, image, t })));
}

function safeHref(destination) {
  if (!/^https?:\/\//iu.test(destination)) return null;
  try {
    const url = new URL(destination);
    return url.username || url.password ? null : url.href;
  } catch {
    return null;
  }
}

// Render the Markdown subset directly to fixed React elements. Raw HTML stays text.
// Underscore emphasis requires non-word boundaries so identifiers like max_completion_tokens stay intact.
function renderInline(text, images, used, t, depth = 0, links = true) {
  if (depth >= 8) return [text];
  const pattern = /\\(?<escaped>[\\`*_[\]<>!])|(?<ticks>`+)(?<code>[^`]*?)\k<ticks>|(?<imagePrefix>!?)\[(?<label>[^\[\]\n]*)\]\((?:<(?<angleUrl>[^>\n]+)>|(?<plainUrl>(?:[^\s()<>]|\([^()\s]*\))+))(?:[ \t]+["'][^\n]*?["'])?\)|(?<starEmph>\*\*|~~|\*)(?<starContent>\S(?:.*?\S)?)\k<starEmph>|(?<![A-Za-z0-9_])(?<underEmph>__|_)(?<underContent>\S(?:.*?\S)?)\k<underEmph>(?![A-Za-z0-9_])/gu;
  const parts = [];
  let end = 0;
  for (const match of text.matchAll(pattern)) {
    const { escaped, ticks, code, imagePrefix, label, angleUrl, plainUrl, starEmph, starContent, underEmph, underContent } = match.groups;
    const key = match.index;
    parts.push(text.slice(end, key));
    end = key + match[0].length;
    if (escaped) parts.push(escaped);
    else if (ticks) parts.push(h('code', { key }, code));
    else if (imagePrefix === '!') {
      const image = images.get(angleUrl ?? plainUrl);
      if (image && links) {
        used.add(image.source);
        parts.push(h(ImagePreview, { key: `${key}:${image.path}`, image, alt: label, t }));
      } else {
        parts.push(h('span', { key, className: 'weknora-caption' },
          label ? `${t('unavailable')} · ${label}` : t('unavailable')));
      }
    } else if (label !== undefined) {
      const href = links && safeHref(angleUrl ?? plainUrl);
      const children = renderInline(label, images, used, t, depth + 1, false);
      parts.push(href ? h('a', { key, href, target: '_blank', rel: 'noopener noreferrer' }, children)
        : h(Fragment, { key }, children));
    } else {
      const emphasis = starEmph ?? underEmph;
      const content = starContent ?? underContent;
      const tag = emphasis === '~~' ? 'del' : emphasis.length === 2 ? 'strong' : 'em';
      parts.push(h(tag, { key }, renderInline(content, images, used, t, depth + 1, links)));
    }
  }
  parts.push(text.slice(end));
  return parts;
}

function renderCellWithBreaks(cell, inline) {
  const parts = splitHtmlBreaks(cell ?? '');
  if (parts.length <= 1) return inline(parts[0] ?? '');
  const nodes = [];
  parts.forEach((part, idx) => {
    if (idx > 0) nodes.push(h('br', { key: `cbr-${idx}` }));
    nodes.push(h(Fragment, { key: `cln-${idx}` }, inline(part)));
  });
  return nodes;
}

function renderParagraphLines(lines, inline) {
  const nodes = [];
  lines.forEach((line, idx) => {
    if (idx > 0) nodes.push(h('br', { key: `br-${idx}` }));
    nodes.push(h(Fragment, { key: `ln-${idx}` }, renderCellWithBreaks(line, inline)));
  });
  return nodes;
}

function renderMarkdown(text, records, t, showUnusedGallery = true) {
  const images = new Map((records ?? []).map(image => [image.source, image]));
  const used = new Set();
  const inline = value => renderInline(value, images, used, t);
  const parsed = parseMarkdownBlocks(text);
  const blocks = parsed.map(block => {
    if (block.type === 'code') {
      return h('div', { key: block.key, className: 'weknora-code-block' },
        block.lang && h('span', { className: 'weknora-code-lang' }, block.lang),
        h('pre', null, h('code', null, block.code)),
      );
    }
    if (block.type === 'hr') {
      return h('hr', { key: block.key, className: 'weknora-hr' });
    }
    if (block.type === 'heading') {
      return h(`h${Math.min(6, block.level + 2)}`, { key: block.key }, inline(block.text));
    }
    if (block.type === 'callout') {
      return h('div', { key: block.key, className: 'weknora-callout' },
        renderParagraphLines(block.lines, inline),
      );
    }
    if (block.type === 'table') {
      const colCount = Math.max(block.headers.length, ...block.rows.map(r => r.length));
      const colIndexes = Array.from({ length: colCount }, (_, ci) => ci);
      return h('div', { key: block.key, className: 'weknora-table-wrap' },
        h('table', { className: 'weknora-table' },
          !block.hideHeader && h('thead', null, h('tr', null,
            colIndexes.map(ci => h('th', { key: ci }, renderCellWithBreaks(block.headers[ci] ?? '', inline))))),
          block.rows.length > 0 && h('tbody', null, block.rows.map((row, ri) => h('tr', { key: ri },
            colIndexes.map(ci => h('td', { key: ci }, renderCellWithBreaks(row[ci] ?? '', inline)))))),
        ),
      );
    }
    if (block.type === 'list') {
      const items = block.items.map((itemText, idx) => h('li', { key: idx }, renderCellWithBreaks(itemText, inline)));
      const props = block.ordered ? { key: block.key, start: block.start } : { key: block.key };
      return h(block.ordered ? 'ol' : 'ul', props, items);
    }
    if (block.type === 'quote') {
      return h('blockquote', { key: block.key }, renderParagraphLines(block.lines, inline));
    }
    return h('p', { key: block.key }, renderParagraphLines(block.lines, inline));
  });
  return h('div', { className: 'weknora-body' }, blocks,
    showUnusedGallery ? renderGallery([...images.values()].filter(image => !used.has(image.source)), t) : null);
}
