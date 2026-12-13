function ToolMediaView({ toolName, block, t }) {
  const [preview, setPreview] = useState(null);
  const meta = block && typeof block === 'object' && 'meta' in block ? block.meta : undefined;
  const images = useMemo(() => {
    if (!Array.isArray(meta?.images)) return [];
    const list = imageList(meta.images, new Set(), new Set());
    const titleByPath = new Map(meta.images.filter(i => i?.path && i?.title).map(i => [i.path, i.title]));
    return list.filter(img => Boolean(img.path)).map(img => ({ ...img, title: titleByPath.get(img.path) || '' }));
  }, [meta]);

  if (!meta || typeof meta !== 'object') {
    const pendingMap = {
      weknora_ask: 'pending',
      weknora_search: 'pendingSearch',
      weknora_read_chunks: 'pendingChunks',
      weknora_wiki_read: 'pendingWiki',
      weknora_graph_search: 'pendingGraph',
    };
    return h('div', { className: 'weknora-tool-card' },
      h('div', { className: 'weknora-pending' },
        h('span', { className: 'weknora-spinner', 'aria-hidden': true }),
        h('span', null, t(pendingMap[toolName] || 'pendingSearch')),
      ));
  }

  const sources = Array.isArray(meta.sources) ? meta.sources : [];
  const kind = meta.kind || toolName;
  const isSearch = kind === 'weknora_search';
  const isChunks = kind === 'weknora_chunks' || toolName === 'weknora_read_chunks';
  const isWiki = kind === 'weknora_wiki_read' || toolName === 'weknora_wiki_read';
  const isGraph = kind === 'weknora_graph_search' || toolName === 'weknora_graph_search';
  const cardTitle = isSearch ? t('searchTitle')
    : isChunks ? t('chunksToolTitle')
    : isWiki ? t('wikiToolTitle')
    : isGraph ? t('graphToolTitle')
    : t('toggle');

  return h(ImageViewer.Provider, { value: setPreview },
    h('div', { className: 'weknora-tool-card' },
      h('div', { className: 'weknora-header' },
        h('strong', null, cardTitle),
        meta.knowledgeBase && h('span', { className: 'weknora-badge' }, meta.knowledgeBase),
        isSearch && typeof meta.resultCount === 'number' && h('span', { className: 'weknora-badge' }, `${meta.resultCount} ${t('hits')}`),
        isChunks && typeof meta.resultCount === 'number' && h('span', { className: 'weknora-badge' }, `${meta.resultCount} ${t('chunksCount')}`),
        isWiki && meta.title && h('span', { className: 'weknora-badge weknora-badge-ok' }, meta.title),
        isWiki && Array.isArray(meta.outLinks) && meta.outLinks.length > 0 && h('span', { className: 'weknora-badge' }, `${t('outLinksLabel')} ${meta.outLinks.length}`),
        isWiki && Array.isArray(meta.inLinks) && meta.inLinks.length > 0 && h('span', { className: 'weknora-badge' }, `${t('inLinksLabel')} ${meta.inLinks.length}`),
        isGraph && typeof meta.nodeCount === 'number' && h('span', { className: 'weknora-badge weknora-badge-ok' }, `${meta.nodeCount} ${t('graphNodes')}`),
        isGraph && typeof meta.edgeCount === 'number' && h('span', { className: 'weknora-badge' }, `${meta.edgeCount} ${t('graphEdges')}`),
        images.length > 0 && h('span', { className: 'weknora-badge weknora-badge-ok' }, `${images.length} ${t('image')}`),
        meta.query && h('span', { className: 'weknora-caption' }, meta.query),
      ),
      sources.length > 0 && h('div', { className: 'weknora-row' },
        ...sources.map((src, idx) => h('button', {
          key: idx,
          type: 'button',
          className: 'weknora-badge weknora-ref-link',
          title: t('wbJumpHint'),
          onClick: () => dispatchWorkbenchJump({
            tab: isGraph ? 'graph' : (isWiki ? 'wiki' : 'docs'),
            kbName: meta.knowledgeBase || '',
            keyword: src,
          }),
        }, src)),
      ),
      images.length > 0 && h('div', { className: 'weknora-gallery' },
        images.map((img, idx) => h('div', { key: `${idx}:${img.path}`, className: 'weknora-tool-thumb' },
          h(ImagePreview, { image: img, alt: img.alt || img.title, t }),
          (img.alt || img.title) && h('span', { className: 'weknora-tool-thumb-cap', title: img.alt || img.title }, img.alt || img.title),
        )),
      ),
      preview && h(ImageDialog, { preview, dismiss: setPreview, t }),
    ));
}

function installInlineImageObserver() {
  const LINE_RE = /^(?:(?:[-*•]|\d+[.)])\s+)?weknora-image\s*[:：]\s*([a-f0-9]{8,16})(?:\s*[|｜]\s*(.*))?$/iu;
  const BLOCK_SELECTOR = '.md-code-block, .code-block, .code-block-small, pre';
  const SKIP_SELECTOR = '[data-composer-seat], [data-composer-input], textarea, [contenteditable="true"], .weknora-inline-gallery, .weknora-tool-card';

  function openLightbox(src, caption) {
    const dialog = document.createElement('dialog');
    dialog.className = 'weknora-dialog';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'weknora-button';
    closeBtn.textContent = '关闭图片';
    closeBtn.addEventListener('click', () => dialog.close());
    const title = document.createElement('p');
    title.textContent = caption || 'WeKnora 图片';
    const img = document.createElement('img');
    img.src = src;
    img.alt = caption || 'WeKnora 图片';
    dialog.append(closeBtn, title, img);
    dialog.addEventListener('close', () => dialog.remove());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    document.body.append(dialog);
    dialog.showModal();
  }

  function parseFenceItems(text) {
    if (typeof text !== 'string' || !/weknora-image\s*[:：]/i.test(text)) return null;
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (!lines.length) return null;
    const items = [];
    for (const line of lines) {
      const m = LINE_RE.exec(line);
      if (!m) return null;
      items.push({ id: m[1].toLowerCase(), caption: (m[2] || '').trim() });
    }
    return items;
  }

  function extractLineItems(text) {
    if (typeof text !== 'string' || !/weknora-image\s*[:：]/i.test(text)) return null;
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (!lines.length) return null;
    const items = [];
    let matchedCount = 0;
    for (const line of lines) {
      const m = LINE_RE.exec(line);
      if (m) {
        matchedCount += 1;
        items.push({ id: m[1].toLowerCase(), caption: (m[2] || '').trim() });
      }
    }
    if (!items.length) return null;
    return { items, allMatched: matchedCount === lines.length };
  }

  function mountGalleryAfter(container, items, { hideContainer = true } = {}) {
    if (!container || container.closest(SKIP_SELECTOR)) return;
    const sig = items.map(i => `${i.id}:${i.caption}`).join('|');
    const next = container.nextElementSibling;
    const hasMountedGallery = Boolean(next && next.classList.contains('weknora-inline-gallery') && next.dataset.weknoraOwnerSig === sig);
    const hiddenOk = !hideContainer || container.classList.contains('weknora-hidden-fence');
    if (container.dataset.weknoraInlineSig === sig && hasMountedGallery && hiddenOk) return;
    container.dataset.weknoraInlineSig = sig;
    if (hideContainer) container.classList.add('weknora-hidden-fence');
    if (next && next.classList.contains('weknora-inline-gallery') && next.dataset.weknoraOwnerSig) {
      next.remove();
    }
    const gallery = document.createElement('div');
    gallery.className = 'weknora-inline-gallery';
    gallery.dataset.weknoraOwnerSig = sig;
    for (const item of items) {
      const src = `api/weknora-visual/image?id=${item.id}`;
      const fig = document.createElement('figure');
      fig.className = 'weknora-inline-figure';
      const img = document.createElement('img');
      img.src = src;
      img.alt = item.caption || 'WeKnora 图片';
      img.title = item.caption ? `${item.caption}（点击查看大图）` : '点击查看大图';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('click', () => openLightbox(src, item.caption));
      img.addEventListener('error', () => {
        img.replaceWith(Object.assign(document.createElement('span'), {
          className: 'weknora-caption',
          textContent: `图片无法显示 · ${item.caption || item.id}`,
        }));
      });
      fig.append(img);
      if (item.caption) {
        const cap = document.createElement('figcaption');
        cap.textContent = item.caption;
        fig.append(cap);
      }
      gallery.append(fig);
    }
    container.insertAdjacentElement('afterend', gallery);
  }

  function hydrateBlock(codeEl) {
    if (!codeEl || codeEl.closest(SKIP_SELECTOR)) return;
    const items = parseFenceItems(codeEl.textContent || '');
    if (!items || !items.length) return;
    const container = codeEl.closest(BLOCK_SELECTOR) || codeEl;
    mountGalleryAfter(container, items, { hideContainer: true });
  }

  function hydrateInlineCode(codeEl) {
    if (!codeEl || codeEl.closest(SKIP_SELECTOR) || codeEl.closest('pre, [data-code-block-content]')) return;
    const items = parseFenceItems(codeEl.textContent || '');
    if (!items || !items.length) return;
    const parentP = codeEl.parentElement?.tagName === 'P' ? codeEl.parentElement : null;
    const soleInParagraph = parentP
      && parentP.children.length === 1
      && (parentP.textContent || '').trim() === (codeEl.textContent || '').trim();
    mountGalleryAfter(soleInParagraph ? parentP : codeEl, items, { hideContainer: true });
  }

  function hydrateBareParagraph(pEl) {
    if (!pEl || pEl.closest(SKIP_SELECTOR) || pEl.classList.contains('weknora-hidden-fence')) return;
    for (const child of pEl.children) {
      if (child.tagName !== 'BR') return;
    }
    const rawText = pEl.innerText ?? pEl.textContent ?? '';
    const extracted = extractLineItems(rawText);
    if (!extracted) return;
    mountGalleryAfter(pEl, extracted.items, { hideContainer: extracted.allMatched });
  }

  function hydrateBareListItem(liEl) {
    if (!liEl || liEl.closest(SKIP_SELECTOR) || liEl.classList.contains('weknora-hidden-fence')) return;
    if (liEl.querySelector('pre, code, p, .weknora-inline-gallery')) return;
    for (const child of liEl.children) {
      if (child.tagName !== 'BR') return;
    }
    const rawText = liEl.innerText ?? liEl.textContent ?? '';
    const extracted = extractLineItems(rawText);
    if (!extracted) return;
    mountGalleryAfter(liEl, extracted.items, { hideContainer: extracted.allMatched });
  }

  function scan(root) {
    if (!root || root.nodeType !== 1 || !root.isConnected) return;
    if (root.matches?.('pre code, [data-code-block-content]')) {
      hydrateBlock(root);
      return;
    }
    if (root.matches?.('code')) {
      hydrateInlineCode(root);
      return;
    }
    if (root.matches?.('p')) {
      hydrateBareParagraph(root);
    }
    if (root.matches?.('li')) {
      hydrateBareListItem(root);
    }
    for (const node of root.querySelectorAll('pre code, [data-code-block-content]')) hydrateBlock(node);
    for (const node of root.querySelectorAll('code')) hydrateInlineCode(node);
    for (const node of root.querySelectorAll('p')) hydrateBareParagraph(node);
    for (const node of root.querySelectorAll('li')) hydrateBareListItem(node);
  }

  let raf = 0;
  const pendingRoots = new Set();
  const flush = () => {
    raf = 0;
    const batch = [...pendingRoots];
    pendingRoots.clear();
    for (const root of batch) scan(root);
  };
  const queueRoot = (node) => {
    if (!node || node.nodeType !== 1) return;
    if (node.closest?.(SKIP_SELECTOR)) return;
    pendingRoots.add(node);
    if (!raf) raf = requestAnimationFrame(flush);
  };

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === 'characterData') {
        const parent = m.target?.parentElement;
        if (parent) queueRoot(parent.closest(BLOCK_SELECTOR) || parent);
      } else if (m.type === 'childList') {
        for (const added of m.addedNodes) {
          if (added.nodeType === 1) queueRoot(added.closest?.(BLOCK_SELECTOR) || added);
          else if (added.nodeType === 3 && added.parentElement) {
            queueRoot(added.parentElement.closest(BLOCK_SELECTOR) || added.parentElement);
          }
        }
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  queueRoot(document.body);
  return () => {
    if (raf) cancelAnimationFrame(raf);
    pendingRoots.clear();
    observer.disconnect();
  };
}

return {
  inject: ['slots', 'locale'],
  apply(ctx) {
    ctx.effect(() => ctx.locale.register(locale, dictionaries), 'weknora: localized controls');
    ctx.effect(() => {
      const tag = document.createElement('style');
      tag.textContent = styles;
      document.head.append(tag);
      return () => tag.remove();
    }, 'weknora: client styles');
    ctx.effect(() => installInlineImageObserver(), 'weknora: inline image fence hydration');
    const bound = ctx.locale.bind(locale);
    const PANEL_ID = 'weknora-kb';
    ctx.effect(() => {
      const offMain = ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main', key: PANEL_ID, locale,
      }, KnowledgeWorkbench));
      const offSide = ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist', id: PANEL_ID, order: 28,
        label: () => bound('sidebarTitle'), locale,
      }, PanelIcon));
      return () => { offMain(); offSide(); };
    }, 'weknora: sidebar workbench');
    ctx.slots.inject('settings.section', () => ctx.slots.register({
      name: 'settings.section',
      id: 'weknora-visual',
      order: 45,
      label: () => bound('settingsNav'),
      locale,
    }, SettingsSection));
    ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
      name: 'conversation.input.left', id: 'weknora-visual', locale,
    }, ComposerToggle));
    ctx.slots.inject('conversation.chat.commandview', () => ctx.slots.register({
      name: 'conversation.chat.commandview', key: 'weknora', locale,
    }, CommandCard));
    ctx.slots.inject('conversation.chat.commandview', () => ctx.slots.register({
      name: 'conversation.chat.commandview', key: 'weknora-search', locale,
    }, SearchCard));
    ctx.slots.inject('conversation.chat.commandview', () => ctx.slots.register({
      name: 'conversation.chat.commandview', key: 'weknora-kbs', locale,
    }, KbsCard));
    ctx.slots.inject('conversation.chat.commandview', () => ctx.slots.register({
      name: 'conversation.chat.commandview', key: 'weknora-status', locale,
    }, StatusCard));
    ctx.slots.inject('conversation.chat.commandview', () => ctx.slots.register({
      name: 'conversation.chat.commandview', key: 'weknora-docs', locale,
    }, DocsCard));
    ctx.slots.inject('conversation.chat.commandview', () => ctx.slots.register({
      name: 'conversation.chat.commandview', key: 'weknora-save', locale,
    }, SaveCard));
    ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
      name: 'tool.call.toolview', key: 'weknora_search', locale,
    }, ToolMediaView));
    ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
      name: 'tool.call.toolview', key: 'weknora_ask', locale,
    }, ToolMediaView));
    ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
      name: 'tool.call.toolview', key: 'weknora_read_chunks', locale,
    }, ToolMediaView));
    ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
      name: 'tool.call.toolview', key: 'weknora_wiki_read', locale,
    }, ToolMediaView));
    ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
      name: 'tool.call.toolview', key: 'weknora_graph_search', locale,
    }, ToolMediaView));
  },
};
