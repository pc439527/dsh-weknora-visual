function WikiView({ kbId, kbName, initialSlug, sidebarVisible = true, focusMode = false, onAskInChat, onAskCopy, onJumpDoc, onLocateGraph, t }) {
  const [pages, setPages] = useState([]);
  const [folders, setFolders] = useState([]);
  const [subTab, setSubTab] = useState('knowledge'); // 'knowledge' | 'summary'
  const [searchText, setSearchText] = useState('');
  const [expandedFolders, setExpandedFolders] = useState({});
  const [activeSlug, setActiveSlug] = useState(initialSlug || 'index');
  const [history, setHistory] = useState([initialSlug || 'index']);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [activePage, setActivePage] = useState(null);
  const [activeHeadingId, setActiveHeadingId] = useState('');
  const [hoverPreview, setHoverPreview] = useState(null); // { page, x, y }
  const [sidebarWidth, setSidebarWidth] = useState(256);
  const [resizing, setResizing] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingPage, setLoadingPage] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const readerRef = useRef(null);

  async function loadPages(kw = '') {
    if (!kbId) return;
    setLoadingList(true);
    setErrorMsg('');
    try {
      const params = new URLSearchParams({ action: 'wiki-pages', kbId });
      if (kw.trim()) params.set('keyword', kw.trim());
      const res = await fetch(`api/weknora-visual/workbench?${params}`, { credentials: 'same-origin' });
      const data = await res.json();
      if (!data?.ok) {
        setErrorMsg(data?.error || t('wikiEmpty'));
        setPages([]);
        return;
      }
      setPages(Array.isArray(data.pages) ? data.pages : []);
      setFolders(Array.isArray(data.folders) ? data.folders : []);
    } catch (err) {
      setErrorMsg(err?.message || t('wikiEmpty'));
    } finally {
      setLoadingList(false);
    }
  }

  async function openPage(slug, { pushHistory = true } = {}) {
    if (!kbId) return;
    const target = slug || 'index';
    setActiveSlug(target);
    setHoverPreview(null);
    if (pushHistory) {
      setHistory(prev => {
        const sliced = prev.slice(0, historyIdx + 1);
        if (sliced[sliced.length - 1] === target) return sliced;
        const next = [...sliced, target].slice(-30);
        setHistoryIdx(next.length - 1);
        return next;
      });
    }
    setLoadingPage(true);
    setErrorMsg('');
    try {
      const action = target === 'index' ? 'wiki-index' : 'wiki-page';
      const params = new URLSearchParams({ action, kbId });
      if (target !== 'index') params.set('slug', target);
      const res = await fetch(`api/weknora-visual/workbench?${params}`, { credentials: 'same-origin' });
      const data = await res.json();
      if (!data?.ok) {
        setErrorMsg(data?.error || t('wikiEmpty'));
        setActivePage(null);
        return;
      }
      setActivePage(data.page || null);
      setActiveHeadingId('');
      if (readerRef.current) readerRef.current.scrollTop = 0;
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    } finally {
      setLoadingPage(false);
    }
  }

  function goHistory(delta) {
    const nextIdx = historyIdx + delta;
    if (nextIdx < 0 || nextIdx >= history.length) return;
    setHistoryIdx(nextIdx);
    openPage(history[nextIdx], { pushHistory: false });
  }

  useEffect(() => {
    const startSlug = initialSlug || 'index';
    setHistory([startSlug]);
    setHistoryIdx(0);
    loadPages('');
    openPage(startSlug, { pushHistory: false });
  }, [kbId, initialSlug]);

  const cleanedContent = useMemo(
    () => stripDuplicateLeadingH1(activePage?.content || activePage?.summary || '', activePage?.title || ''),
    [activePage?.content, activePage?.summary, activePage?.title],
  );
  const headings = useMemo(() => extractWikiHeadings(cleanedContent), [cleanedContent]);

  // Track active heading while scrolling
  useEffect(() => {
    const el = readerRef.current;
    if (!el || headings.length === 0) return () => {};
    const onScroll = () => {
      const top = el.getBoundingClientRect().top + 80;
      let current = headings[0]?.id || '';
      for (const hd of headings) {
        const node = el.querySelector(`#${hd.id}`);
        if (node && node.getBoundingClientRect().top <= top) current = hd.id;
      }
      setActiveHeadingId(current);
    };
    onScroll();
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [headings, activePage?.slug]);

  const pageBySlug = useMemo(() => {
    const map = new Map();
    for (const p of pages) {
      if (p.slug) map.set(p.slug, p);
      if (p.title) map.set(p.title.toLowerCase(), p);
    }
    return map;
  }, [pages]);

  function handleHoverSlug(slug, rect) {
    if (!slug || !rect) { setHoverPreview(null); return; }
    const found = pageBySlug.get(slug) || pageBySlug.get(slug.toLowerCase());
    if (!found) { setHoverPreview(null); return; }
    const x = Math.max(12, Math.min(rect.left, window.innerWidth - 296));
    const y = rect.bottom + 8 + 120 > window.innerHeight ? Math.max(12, rect.top - 110) : rect.bottom + 8;
    setHoverPreview({ page: found, x, y });
  }

  function startResize(e) {
    e.preventDefault();
    const startX = e.clientX;
    const startW = sidebarWidth;
    setResizing(true);
    const onMove = (ev) => setSidebarWidth(Math.max(196, Math.min(420, startW + (ev.clientX - startX))));
    const onUp = () => {
      setResizing(false);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  const folderNameById = useMemo(() => new Map(folders.map(f => [f.id, f.name])), [folders]);
  const filteredPages = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return pages.filter(p => !q || p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q));
  }, [pages, searchText]);
  const summaryPages = useMemo(() => filteredPages.filter(p => p.pageType === 'summary'), [filteredPages]);
  const knowledgePages = useMemo(() => filteredPages.filter(p => p.pageType !== 'summary' && p.pageType !== 'index'), [filteredPages]);
  const groupedKnowledge = useMemo(() => {
    const groups = new Map();
    for (const p of knowledgePages) {
      const rawGroup = p.folderName || (p.folderId ? folderNameById.get(p.folderId) : '') || translateWikiType(p.pageType, t) || t('wikiUncategorized');
      const group = translateWikiType(rawGroup, t) || rawGroup;
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(p);
    }
    return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh-Hans-CN'));
  }, [knowledgePages, folderNameById, t]);

  const activeFolderLabel = useMemo(() => {
    if (!activePage) return '';
    const raw = activePage.folderName || (activePage.folderId ? folderNameById.get(activePage.folderId) : '') || '';
    return translateWikiType(raw, t) || raw;
  }, [activePage, folderNameById, t]);

  const sourceDocs = useMemo(() => {
    if (!activePage) return [];
    const raw = activePage.sourceDocs || activePage.sources || (activePage.documentTitle ? [activePage.documentTitle] : []);
    const list = Array.isArray(raw) ? raw.filter(Boolean) : [];
    if (list.length > 0) return list;
    // Summary pages are typically titled "<docName> - Summary" — infer original doc title for one-click jump
    if (activePage.pageType === 'summary' && activePage.title) {
      const stripped = activePage.title.replace(/\s*[-–—]\s*(?:Summary|摘要)\s*$/iu, '').trim();
      if (stripped && stripped !== activePage.title) return [stripped];
    }
    return [];
  }, [activePage]);

  const indexOverview = useMemo(
    () => buildWikiIndexOverview(pages, folders, raw => translateWikiType(raw, t)),
    [pages, folders, t],
  );
  const isBlankIndex = Boolean(activePage && (activeSlug === 'index' || activePage.pageType === 'index') && !cleanedContent.trim());

  const showRightAside = !focusMode && activePage && !isBlankIndex && (headings.length > 0 || (activePage.outLinks?.length > 0) || (activePage.inLinks?.length > 0) || sourceDocs.length > 0);

  return h('div', { className: 'weknora-wiki-layout' },
    sidebarVisible && h(Fragment, null,
      h('aside', { className: 'weknora-wiki-sidebar', style: { width: `${sidebarWidth}px` } },
        h('div', { className: 'weknora-input-icon-left', style: { flex: 'none' } },
          h(WkIcon, { name: 'search', size: 13 }),
          h('input', {
            className: 'weknora-wb-search-input',
            type: 'search',
            value: searchText,
            placeholder: t('wikiSearch'),
            onChange: e => setSearchText(e.target.value),
            onKeyDown: e => { if (e.key === 'Enter') loadPages(e.target.value); },
          }),
        ),
        h('div', { className: 'weknora-wiki-seg' },
          h('button', {
            type: 'button',
            className: `weknora-wiki-seg-btn${subTab === 'knowledge' ? ' is-active' : ''}`,
            onClick: () => setSubTab('knowledge'),
          }, t('wikiKnowledge'), h('span', { style: { opacity: 0.7 } }, knowledgePages.length)),
          h('button', {
            type: 'button',
            className: `weknora-wiki-seg-btn${subTab === 'summary' ? ' is-active' : ''}`,
            onClick: () => setSubTab('summary'),
          }, t('wikiSummary'), h('span', { style: { opacity: 0.7 } }, summaryPages.length)),
        ),
        subTab === 'knowledge' && h('button', {
          type: 'button',
          className: `weknora-wiki-item${activeSlug === 'index' ? ' is-active' : ''}`,
          onClick: () => openPage('index'),
        }, h('span', { className: 'weknora-wiki-item-label' }, t('wikiIndex'))),
        h('div', { className: 'weknora-wiki-tree' },
          loadingList && h(PendingStatus, { t, labelKey: 'pendingDocs' }),
          !loadingList && subTab === 'summary' && summaryPages.map(p => h('button', {
            key: p.slug, type: 'button',
            className: `weknora-wiki-item${activeSlug === p.slug ? ' is-active' : ''}`,
            title: p.title,
            onClick: () => openPage(p.slug),
          }, h('span', { className: 'weknora-wiki-item-label' }, p.title))),
          !loadingList && subTab === 'knowledge' && groupedKnowledge.map(([group, items]) => {
            const isOpen = expandedFolders[group] === true || searchText.trim().length > 0 || items.some(it => it.slug === activeSlug);
            return h('div', { key: group, style: { minInlineSize: 0 } },
              h('button', {
                type: 'button',
                className: 'weknora-wiki-folder-head',
                title: group,
                onClick: () => setExpandedFolders(prev => ({ ...prev, [group]: !isOpen })),
              },
              h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '4px', minInlineSize: 0, flex: 1 } },
                h(WkIcon, { name: isOpen ? 'chevron-down' : 'chevron-right', size: 12, style: { opacity: 0.65 } }),
                h('span', { className: 'weknora-wiki-item-label' }, group),
              ),
              h('span', { className: 'weknora-caption', style: { flex: 'none' } }, String(items.length))),
              isOpen && h('div', { className: 'weknora-wiki-children' },
                items.map(p => h('button', {
                  key: p.slug, type: 'button',
                  className: `weknora-wiki-item${activeSlug === p.slug ? ' is-active' : ''}`,
                  title: p.title,
                  onClick: () => openPage(p.slug),
                }, h('span', { className: 'weknora-wiki-item-label' }, p.title)))),
            );
          }),
        ),
      ),
      h('div', {
        className: `weknora-resizer${resizing ? ' is-dragging' : ''}`,
        onMouseDown: startResize,
        role: 'separator',
        'aria-orientation': 'vertical',
      }),
    ),
    h('div', { className: 'weknora-wiki-main' },
      h('main', { className: 'weknora-wiki-reader', ref: readerRef },
        h('div', { className: 'weknora-wiki-article' },
          loadingPage && h(PendingStatus, { t, labelKey: 'pendingDocs' }),
          !loadingPage && errorMsg && h('p', { className: 'weknora-caption' }, errorMsg),
          !loadingPage && !errorMsg && !activePage && h('p', { className: 'weknora-caption' }, t('wikiEmpty')),
          !loadingPage && activePage && h(Fragment, null,
            h('div', { className: 'weknora-wiki-navrow' },
              h('div', { className: 'weknora-wiki-crumb' },
                h('button', {
                  type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
                  disabled: historyIdx <= 0, title: t('wikiBack'),
                  onClick: () => goHistory(-1),
                }, h(WkIcon, { name: 'arrow-left', size: 14 })),
                h('button', {
                  type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
                  disabled: historyIdx >= history.length - 1, title: t('wikiForward'),
                  onClick: () => goHistory(1),
                }, h(WkIcon, { name: 'arrow-right', size: 14 })),
                activeFolderLabel && h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } },
                  `${activeFolderLabel} / ${activePage.title || activePage.slug}`),
              ),
              h('div', { className: 'weknora-actions' },
                onLocateGraph && !isBlankIndex && h('button', {
                  type: 'button',
                  className: 'weknora-button weknora-button-ghost weknora-button-sm',
                  title: t('wikiLocateGraph'),
                  onClick: () => onLocateGraph(activePage.title || activePage.slug),
                }, h(WkIcon, { name: 'graph', size: 13 }), t('wikiLocateGraph')),
                sourceDocs.length > 0 && onJumpDoc && h('button', {
                  type: 'button',
                  className: 'weknora-button weknora-button-ghost weknora-button-sm',
                  onClick: () => {
                    const first = sourceDocs[0];
                    const docTitle = typeof first === 'string' ? first : (first.title || first.fileName || '');
                    if (docTitle) onJumpDoc(docTitle);
                  },
                }, h(WkIcon, { name: 'file', size: 13 }), t('wikiLocateDoc')),
                onAskInChat && h('button', {
                  type: 'button',
                  className: 'weknora-button weknora-button-sm',
                  onClick: () => onAskInChat(activePage.title || activePage.slug),
                }, h(WkIcon, { name: 'send', size: 12 }), t('wbAskInChat')),
                onAskCopy && h('button', {
                  type: 'button',
                  className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
                  title: t('wbCopyAsk'),
                  onClick: () => onAskCopy(activePage.title || activePage.slug),
                }, h(WkIcon, { name: 'copy', size: 13 })),
              ),
            ),
            h('h1', { className: 'weknora-wiki-h1' }, isBlankIndex ? (kbName ? `${kbName} · ${t('wikiOverviewTitle')}` : t('wikiOverviewTitle')) : (activePage.title || activePage.slug)),
            h('div', { className: 'weknora-wiki-meta' },
              activePage.pageType && h('span', { className: 'weknora-badge' }, translateWikiType(activePage.pageType, t)),
              activePage.updatedAt && h('span', null, `${t('wikiUpdatedAt')} ${formatShortTime(activePage.updatedAt)}`),
              isBlankIndex && h('span', null, t('wikiOverviewHint')),
            ),
            isBlankIndex
              ? h('div', { className: 'weknora-wiki-overview' },
                h('div', { className: 'weknora-wiki-stats-grid' },
                  h('div', { className: 'weknora-wiki-stat-card' },
                    h('span', { className: 'weknora-caption' }, t('wikiOverviewPages')),
                    h('span', { className: 'weknora-wiki-stat-val' }, String(indexOverview.totalPages)),
                  ),
                  h('div', { className: 'weknora-wiki-stat-card' },
                    h('span', { className: 'weknora-caption' }, t('wikiOverviewCategories')),
                    h('span', { className: 'weknora-wiki-stat-val' }, String(indexOverview.categoryCount)),
                  ),
                  h('div', { className: 'weknora-wiki-stat-card' },
                    h('span', { className: 'weknora-caption' }, t('wikiOverviewSummaries')),
                    h('span', { className: 'weknora-wiki-stat-val' }, String(indexOverview.summaryCount)),
                  ),
                ),
                indexOverview.categories.length > 0 && h('div', { className: 'weknora-wiki-cat-grid' },
                  indexOverview.categories.map(cat => h('div', { key: cat.name, className: 'weknora-wiki-cat-card' },
                    h('div', { className: 'weknora-wiki-cat-head' },
                      h('span', null, cat.name),
                      h('span', { className: 'weknora-wb-count-pill' }, String(cat.count)),
                    ),
                    h('div', { className: 'weknora-wiki-cat-links' },
                      cat.sample.map(item => h('button', {
                        key: item.slug, type: 'button', className: 'weknora-wiki-cat-chip', title: item.title,
                        onClick: () => openPage(item.slug),
                      }, item.title || item.slug)),
                    ),
                  )),
                ),
                indexOverview.summaries.length > 0 && h('div', { className: 'weknora-field' },
                  h('div', { className: 'weknora-wiki-aside-title', style: { paddingInline: 0 } }, t('wikiOverviewSummaries')),
                  h('div', { className: 'weknora-wiki-cat-links' },
                    indexOverview.summaries.map(item => h('button', {
                      key: item.slug, type: 'button', className: 'weknora-wiki-cat-chip', title: item.title,
                      onClick: () => openPage(item.slug),
                    }, item.title || item.slug)),
                  ),
                ),
              )
              : renderWikiMarkdown(cleanedContent, openPage, activePage.images || [], t, handleHoverSlug),
          ),
        ),
      ),
      showRightAside && h('aside', { className: 'weknora-wiki-aside' },
        headings.length > 0 && h('div', { className: 'weknora-wiki-aside-sec' },
          h('div', { className: 'weknora-wiki-aside-title' }, t('wikiToc')),
          h('nav', { className: 'weknora-wiki-toc-list', 'aria-label': t('wikiToc') },
            headings.slice(0, 24).map(hd => h('button', {
              key: hd.id,
              type: 'button',
              className: `weknora-wiki-toc-btn${activeHeadingId === hd.id ? ' is-active' : ''}`,
              style: { paddingInlineStart: `${6 + Math.max(0, hd.level - 2) * 10}px` },
              title: hd.text,
              onClick: () => {
                setActiveHeadingId(hd.id);
                readerRef.current?.querySelector(`#${hd.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              },
            },
            activeHeadingId === hd.id && h('span', { className: 'weknora-wb-dot is-ok' }),
            h('span', null, hd.text))),
          ),
        ),
        activePage.outLinks?.length > 0 && h('div', { className: 'weknora-wiki-aside-sec' },
          h('div', { className: 'weknora-wiki-aside-title' }, t('wikiRelated')),
          h('div', { className: 'weknora-wiki-toc-list' }, activePage.outLinks.map(slug => {
            const label = pageBySlug.get(slug)?.title || slug;
            return h('button', {
              key: slug, type: 'button', className: 'weknora-wiki-rel-btn', title: label,
              onClick: () => openPage(slug),
              onMouseEnter: e => handleHoverSlug(slug, e.currentTarget.getBoundingClientRect()),
              onMouseLeave: () => handleHoverSlug(null, null),
            }, h(WkIcon, { name: 'arrow-up-right', size: 12 }), h('span', null, label));
          })),
        ),
        activePage.inLinks?.length > 0 && h('div', { className: 'weknora-wiki-aside-sec' },
          h('div', { className: 'weknora-wiki-aside-title' }, t('wikiBacklinks')),
          h('div', { className: 'weknora-wiki-toc-list' }, activePage.inLinks.map(slug => {
            const label = pageBySlug.get(slug)?.title || slug;
            return h('button', {
              key: slug, type: 'button', className: 'weknora-wiki-rel-btn', title: label,
              onClick: () => openPage(slug),
              onMouseEnter: e => handleHoverSlug(slug, e.currentTarget.getBoundingClientRect()),
              onMouseLeave: () => handleHoverSlug(null, null),
            }, h(WkIcon, { name: 'arrow-down-left', size: 12 }), h('span', null, label));
          })),
        ),
        sourceDocs.length > 0 && h('div', { className: 'weknora-wiki-aside-sec' },
          h('div', { className: 'weknora-wiki-aside-title' }, t('wikiSources')),
          h('div', { className: 'weknora-wiki-toc-list' }, sourceDocs.map((src, idx) => {
            const title = typeof src === 'string' ? src : (src.title || src.fileName || '');
            if (!title) return null;
            return h('button', {
              key: idx, type: 'button', className: 'weknora-wiki-rel-btn', title,
              onClick: () => onJumpDoc?.(title),
            }, h(WkIcon, { name: 'arrow-up-right', size: 12 }), h('span', null, title));
          })),
        ),
      ),
      hoverPreview && h('div', {
        className: 'weknora-wiki-hovercard',
        style: { left: `${hoverPreview.x}px`, top: `${hoverPreview.y}px` },
      },
        h('div', { className: 'weknora-row', style: { justifyContent: 'space-between', gap: '6px' } },
          h('strong', { style: { fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, hoverPreview.page.title || hoverPreview.page.slug),
          hoverPreview.page.pageType && h('span', { className: 'weknora-badge' }, translateWikiType(hoverPreview.page.pageType, t)),
        ),
        hoverPreview.page.summary && h('p', { style: { margin: 0, fontSize: '12px', color: 'var(--wk-text-2)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' } }, hoverPreview.page.summary),
      ),
    ),
  );
}
