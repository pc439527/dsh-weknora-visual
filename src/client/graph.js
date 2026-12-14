function GraphView({ kbId, focusNodeQuery = '', onOpenWikiSlug, onAskInChat, onAskCopy, t }) {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [queryText, setQueryText] = useState('');
  const [graphMode, setGraphMode] = useState('global'); // 'global' | 'local' | 'cluster'
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [hoveredId, setHoveredId] = useState('');
  const [hiddenTypes, setHiddenTypes] = useState(() => new Set());
  const [localHops, setLocalHops] = useState(2); // 1 | 2 | 3
  const [neighborQuery, setNeighborQuery] = useState('');
  const [neighborTypeFilter, setNeighborTypeFilter] = useState('all');
  const [zoom, setZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);
  const modeMenuRef = useRef(null);
  useDismiss(modeMenuRef, modeMenuOpen, () => setModeMenuOpen(false));

  async function loadWikiGraph() {
    if (!kbId) return;
    setLoading(true);
    setErrorMsg('');
    setSelectedId('');
    try {
      const res = await fetch(`api/weknora-visual/workbench?action=wiki-graph&kbId=${encodeURIComponent(kbId)}`, { credentials: 'same-origin' });
      const data = await res.json();
      if (!data?.ok) {
        setErrorMsg(data?.error || t('graphEmpty'));
        setNodes([]);
        setEdges([]);
        return;
      }
      setNodes(Array.isArray(data.nodes) ? data.nodes : []);
      setEdges(Array.isArray(data.edges) ? data.edges : []);
    } catch (err) {
      setErrorMsg(err?.message || t('graphEmpty'));
    } finally {
      setLoading(false);
    }
  }

  async function runEntitySearch() {
    if (!kbId || !queryText.trim()) return;
    setLoading(true);
    setErrorMsg('');
    setSelectedId('');
    try {
      const params = new URLSearchParams({ action: 'graph-search', kbId, query: queryText.trim() });
      const res = await fetch(`api/weknora-visual/workbench?${params}`, { credentials: 'same-origin' });
      const data = await res.json();
      if (!data?.ok) {
        setErrorMsg(data?.error || t('graphEmpty'));
        return;
      }
      setNodes(Array.isArray(data.nodes) ? data.nodes : []);
      setEdges(Array.isArray(data.edges) ? data.edges : []);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadWikiGraph(); }, [kbId]);

  const fullNeighborMap = useMemo(() => {
    const map = new Map();
    for (const e of edges) {
      if (!map.has(e.source)) map.set(e.source, new Set());
      if (!map.has(e.target)) map.set(e.target, new Set());
      map.get(e.source).add(e.target);
      map.get(e.target).add(e.source);
    }
    return map;
  }, [edges]);

  // Pick default anchor when switching to local mode with no selection
  const localAnchorId = useMemo(() => {
    if (selectedId) return selectedId;
    if (!nodes.length) return '';
    const idxNode = nodes.find(n => (n.pageType || '').toLowerCase() === 'index');
    if (idxNode) return idxNode.id;
    let best = nodes[0];
    let bestDeg = -1;
    for (const n of nodes) {
      const d = fullNeighborMap.get(n.id)?.size ?? 0;
      if (d > bestDeg) { best = n; bestDeg = d; }
    }
    return best.id;
  }, [selectedId, nodes, fullNeighborMap]);

  const filteredNodes = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    let list = nodes.filter(n => {
      const typeKey = (n.pageType || '').toLowerCase();
      if (typeKey && hiddenTypes.has(typeKey)) return false;
      if (!q) return true;
      return (n.title || '').toLowerCase().includes(q) || (n.slug || '').toLowerCase().includes(q) || (n.group || '').toLowerCase().includes(q);
    });
    if (graphMode === 'local' && localAnchorId) {
      const allowed = new Set([localAnchorId]);
      let frontier = [localAnchorId];
      for (let step = 0; step < localHops; step++) {
        const next = [];
        for (const cur of frontier) {
          for (const nb of (fullNeighborMap.get(cur) ?? [])) {
            if (!allowed.has(nb)) { allowed.add(nb); next.push(nb); }
          }
        }
        frontier = next;
      }
      list = list.filter(n => allowed.has(n.id));
    }
    return list;
  }, [nodes, queryText, hiddenTypes, graphMode, localAnchorId, localHops, fullNeighborMap]);

  const layout = useMemo(
    () => computeGraphLayout(filteredNodes, edges, graphMode, t('graphClusterOther')),
    [filteredNodes, edges, graphMode, t],
  );

  function fitView(targetLayout = layout) {
    const tf = computeGraphFitTransform(targetLayout.positions, targetLayout.clusters);
    setZoom(tf.zoom);
    setPan(tf.pan);
  }

  // Auto-fit viewport cleanly whenever graph data or layout mode changes
  useEffect(() => {
    if (layout.positions.length > 0) {
      const tf = computeGraphFitTransform(layout.positions, layout.clusters);
      setZoom(tf.zoom);
      setPan(tf.pan);
    }
  }, [layout.positions.length, graphMode, kbId]);

  // Auto-focus node when jumping from Wiki → Graph
  useEffect(() => {
    const q = (focusNodeQuery || '').trim().toLowerCase();
    if (!q || !nodes.length) return;
    const exact = nodes.find(n => (n.title || '').toLowerCase() === q || (n.slug || '').toLowerCase() === q);
    const partial = exact || nodes.find(n => (n.title || '').toLowerCase().includes(q) || (n.slug || '').toLowerCase().includes(q));
    if (partial) {
      setSelectedId(partial.id);
      setNeighborQuery('');
      setNeighborTypeFilter('all');
    }
  }, [focusNodeQuery, nodes]);

  // Keyboard shortcuts for graph exploration (+ / - / 0 / Escape)
  useEffect(() => {
    const onKey = (e) => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/i.test(e.target.tagName)) return;
      if (e.key === '+' || e.key === '=') setZoom(z => Math.min(2.8, +(z + 0.22).toFixed(2)));
      else if (e.key === '-') setZoom(z => Math.max(0.28, +(z - 0.22).toFixed(2)));
      else if (e.key === '0') fitView();
      else if (e.key === 'Escape' && selectedId) setSelectedId('');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [layout, selectedId]);

  const focusId = hoveredId || selectedId;
  const neighborMap = useMemo(() => {
    const map = new Map();
    for (const e of layout.edges) {
      if (!map.has(e.source)) map.set(e.source, new Set());
      if (!map.has(e.target)) map.set(e.target, new Set());
      map.get(e.source).add(e.target);
      map.get(e.target).add(e.source);
    }
    return map;
  }, [layout.edges]);
  const nodeById = useMemo(() => new Map(layout.positions.map(n => [n.id, n])), [layout.positions]);
  const selectedNode = selectedId ? nodeById.get(selectedId) : null;
  const selectedNeighbors = useMemo(() => {
    if (!selectedId) return [];
    return [...(neighborMap.get(selectedId) ?? [])]
      .map(id => nodeById.get(id))
      .filter(Boolean)
      .sort((a, b) => (b.deg || 0) - (a.deg || 0) || (a.title || '').localeCompare(b.title || '', 'zh-Hans-CN'));
  }, [selectedId, neighborMap, nodeById]);

  const filteredNeighbors = useMemo(() => {
    const q = neighborQuery.trim().toLowerCase();
    return selectedNeighbors.filter(nb => {
      if (neighborTypeFilter !== 'all' && (nb.pageType || '').toLowerCase() !== neighborTypeFilter) return false;
      if (!q) return true;
      return (nb.title || '').toLowerCase().includes(q) || (nb.slug || '').toLowerCase().includes(q);
    });
  }, [selectedNeighbors, neighborQuery, neighborTypeFilter]);

  // Progressive zoom-level label selection with 2D screen-space bounding-box collision avoidance
  const visibleLabelIds = useMemo(() => {
    const chosen = new Set();
    const boxes = [];
    const candidates = [...layout.positions].sort((a, b) => {
      const pa = (a.id === focusId ? 10000 : 0) + (a.pageType === 'index' ? 5000 : 0) + (a.deg || 0);
      const pb = (b.id === focusId ? 10000 : 0) + (b.pageType === 'index' ? 5000 : 0) + (b.deg || 0);
      return pb - pa;
    });

    let maxLabels = 12;
    if (zoom >= 1.5) maxLabels = candidates.length;
    else if (zoom >= 1.0) maxLabels = 75;
    else if (zoom >= 0.6) maxLabels = 32;
    else maxLabels = 12;

    const focusNeighbors = focusId ? neighborMap.get(focusId) : null;

    for (const node of candidates) {
      const isFocus = node.id === focusId;
      const isNb = Boolean(focusNeighbors?.has(node.id));
      if (!isFocus && !isNb && chosen.size >= maxLabels) continue;

      const r = Math.min(16, Math.max(4, 4 + Math.sqrt(node.deg || 0) * 2.1));
      const sx = (node.x - 520) * zoom + 520 + pan.x;
      const sy = (node.y - 320) * zoom + 320 + pan.y + (r + 11) * zoom;
      const labelLen = Math.min(20, (node.title || '').length);
      const w = Math.max(42, labelLen * 7.2) + 8;
      const hBox = 16;
      const box = { x1: sx - w / 2, x2: sx + w / 2, y1: sy - hBox / 2, y2: sy + hBox / 2 };

      if (!isFocus) {
        let collides = false;
        for (const other of boxes) {
          if (box.x1 < other.x2 && box.x2 > other.x1 && box.y1 < other.y2 && box.y2 > other.y1) {
            collides = true;
            break;
          }
        }
        if (collides) continue;
      }
      chosen.add(node.id);
      boxes.push(box);
    }
    return chosen;
  }, [layout.positions, zoom, pan.x, pan.y, focusId, neighborMap]);

  const modeLabel = graphMode === 'local' ? t('graphModeLocal')
    : graphMode === 'cluster' ? t('graphModeCluster')
      : t('graphModeGlobal');

  return h('div', { className: 'weknora-graph-wrap' },
    loading
      ? h('div', { className: 'weknora-wb-empty' }, h(PendingStatus, { t, labelKey: 'pendingDocs' }))
      : layout.positions.length === 0
        ? h('div', { className: 'weknora-wb-empty' }, h('p', null, errorMsg || t('graphEmpty')))
        : h('div', { className: 'weknora-graph-layout' },
          h('div', {
            className: 'weknora-graph-stage',
            onWheel: e => {
              e.preventDefault();
              setZoom(z => Math.max(0.3, Math.min(2.8, +(z + (e.deltaY < 0 ? 0.14 : -0.14)).toFixed(2))));
            },
            onMouseDown: e => {
              if (e.target.closest?.('[data-node-id], .weknora-graph-topbar, .weknora-graph-zoom, .weknora-graph-bottom')) return;
              dragRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
            },
            onMouseMove: e => {
              if (!dragRef.current) return;
              setPan({ x: e.clientX - dragRef.current.x, y: e.clientY - dragRef.current.y });
            },
            onMouseUp: () => { dragRef.current = null; },
            onMouseLeave: () => { dragRef.current = null; },
          },
          /* Floating Top Toolbar */
          h('div', { className: 'weknora-graph-topbar' },
            h('div', { className: 'weknora-graph-bar-group' },
              h('div', { className: 'weknora-input-icon-left', style: { width: '190px' } },
                h(WkIcon, { name: 'search', size: 13 }),
                h('input', {
                  className: 'weknora-wb-search-input',
                  style: { blockSize: '28px', border: 0, background: 'transparent' },
                  type: 'search',
                  value: queryText,
                  placeholder: t('graphSearchPlaceholder'),
                  onChange: e => setQueryText(e.target.value),
                  onKeyDown: e => { if (e.key === 'Enter' && queryText.trim()) runEntitySearch(); },
                }),
              ),
              h('div', { style: { width: '1px', height: '16px', background: 'var(--wk-border)' } }),
              h('div', { className: 'weknora-menu-anchor', ref: modeMenuRef },
                h('button', {
                  type: 'button',
                  className: 'weknora-button weknora-button-ghost weknora-button-sm',
                  'aria-expanded': modeMenuOpen,
                  onClick: () => setModeMenuOpen(v => !v),
                }, modeLabel, h(WkIcon, { name: 'chevron-down', size: 13 })),
                modeMenuOpen && h('div', { className: 'weknora-dropdown', style: { minInlineSize: '150px' }, role: 'menu' },
                  [
                    ['global', t('graphModeGlobal')],
                    ['local', t('graphModeLocal')],
                    ['cluster', t('graphModeCluster')],
                  ].map(([mKey, mLabel]) => h('button', {
                    key: mKey, type: 'button', role: 'menuitem',
                    className: `weknora-dropdown-item${graphMode === mKey ? ' is-active' : ''}`,
                    onClick: () => { setGraphMode(mKey); setModeMenuOpen(false); },
                  }, h('span', null, mLabel), graphMode === mKey && h(WkIcon, { name: 'check', size: 13 }))),
                ),
              ),
              graphMode === 'local' && h('div', { className: 'weknora-actions', style: { gap: '2px' } },
                [[1, t('graphHop1')], [2, t('graphHop2')], [3, t('graphHop3')]].map(([hop, label]) => h('button', {
                  key: hop, type: 'button',
                  className: `weknora-button weknora-button-sm${localHops === hop ? '' : ' weknora-button-ghost'}`,
                  style: localHops === hop ? { color: 'var(--wk-accent-text)', background: 'var(--wk-accent-bg)', borderColor: 'transparent' } : undefined,
                  onClick: () => setLocalHops(hop),
                }, label)),
              ),
              h('button', {
                type: 'button',
                className: 'weknora-button weknora-button-ghost weknora-button-sm',
                onClick: () => { setZoom(0.85); setPan({ x: 0, y: 0 }); setQueryText(''); setHiddenTypes(new Set()); setGraphMode('global'); loadWikiGraph(); },
              }, t('graphReset')),
            ),
          ),

          /* Main SVG Canvas */
          h('svg', { className: 'weknora-graph-svg', viewBox: '0 0 1040 640' },
            h('g', { transform: `translate(${pan.x} ${pan.y}) translate(520 320) scale(${zoom}) translate(-520 -320)` },
              /* Cluster halos in cluster mode */
              graphMode === 'cluster' && layout.clusters.map(cl => h('g', { key: cl.label },
                h('circle', {
                  cx: cl.x, cy: cl.y, r: cl.r,
                  fill: 'rgba(148, 163, 184, 0.045)',
                  stroke: 'rgba(148, 163, 184, 0.22)',
                  strokeWidth: 1.2 / Math.max(0.55, Math.sqrt(zoom)),
                  strokeDasharray: '5 5',
                }),
              )),
              /* Edges */
              layout.edges.map((edge, idx) => {
                const a = nodeById.get(edge.source);
                const b = nodeById.get(edge.target);
                if (!a || !b) return null;
                const highlighted = focusId && (edge.source === focusId || edge.target === focusId);
                const dimmed = focusId && !highlighted;
                const isCrossCluster = graphMode === 'cluster' && a.cluster && b.cluster && a.cluster !== b.cluster;
                const baseOpacity = isCrossCluster ? 0.03 : 0.12;
                return h('line', {
                  key: idx,
                  x1: a.x, y1: a.y, x2: b.x, y2: b.y,
                  stroke: highlighted ? 'var(--wk-accent-text)' : '#94A3B8',
                  strokeOpacity: dimmed ? 0.03 : (highlighted ? 0.78 : baseOpacity),
                  strokeWidth: highlighted ? 1.7 / Math.sqrt(zoom) : 0.85 / Math.sqrt(zoom),
                });
              }),
              /* Node Circles Layer (all circles rendered below labels so dots never obscure text) */
              h('g', { className: 'weknora-graph-nodes' },
                layout.positions.map(node => {
                  const deg = node.deg ?? neighborMap.get(node.id)?.size ?? 0;
                  const r = Math.min(16, Math.max(4, 4 + Math.sqrt(deg) * 2.1));
                  const isFocused = focusId === node.id;
                  const isNeighbor = Boolean(focusId && neighborMap.get(focusId)?.has(node.id));
                  const dimmed = Boolean(focusId && !isFocused && !isNeighbor);
                  return h('g', {
                    key: node.id,
                    'data-node-id': node.id,
                    transform: `translate(${node.x} ${node.y})`,
                    style: { cursor: 'pointer', opacity: dimmed ? 0.14 : 1, transition: 'opacity 150ms ease-out' },
                    onMouseEnter: () => setHoveredId(node.id),
                    onMouseLeave: () => setHoveredId(''),
                    onClick: () => { setSelectedId(node.id); setNeighborQuery(''); setNeighborTypeFilter('all'); },
                  },
                  h('circle', {
                    r,
                    fill: graphNodeColor(node.pageType),
                    stroke: isFocused ? 'var(--wk-text)' : 'var(--wk-bg)',
                    strokeWidth: isFocused ? 2.4 / Math.sqrt(zoom) : 1 / Math.sqrt(zoom),
                  }));
                }),
              ),
              /* Top Labels Layer (always above circles & edges for crisp legibility) */
              h('g', { className: 'weknora-graph-labels' },
                graphMode === 'cluster' && layout.clusters.map(cl => h('text', {
                  key: `cl-${cl.label}`,
                  x: cl.x, y: cl.y - cl.r - 10 / Math.max(0.6, Math.sqrt(zoom)),
                  textAnchor: 'middle', fill: 'var(--wk-text)',
                  fontSize: 13 / Math.max(0.55, Math.sqrt(zoom)), fontWeight: 600,
                  className: 'weknora-graph-label',
                }, `${cl.label} (${cl.count})`)),
                layout.positions.map(node => {
                  if (!visibleLabelIds.has(node.id)) return null;
                  const deg = node.deg ?? neighborMap.get(node.id)?.size ?? 0;
                  const r = Math.min(16, Math.max(4, 4 + Math.sqrt(deg) * 2.1));
                  const isFocused = focusId === node.id;
                  const isNeighbor = Boolean(focusId && neighborMap.get(focusId)?.has(node.id));
                  const dimmed = Boolean(focusId && !isFocused && !isNeighbor);
                  const displayTitle = isFocused ? node.title : (node.title.length > 20 ? `${node.title.slice(0, 20)}…` : node.title);
                  return h('text', {
                    key: `lbl-${node.id}`,
                    x: node.x,
                    y: node.y + r + 12 / Math.sqrt(zoom),
                    textAnchor: 'middle',
                    fill: isFocused ? 'var(--wk-text)' : 'var(--wk-text-2)',
                    fontSize: (isFocused ? 12.5 : 10.5) / Math.max(0.6, Math.sqrt(zoom)),
                    fontWeight: isFocused ? 600 : 400,
                    style: { opacity: dimmed ? 0.12 : 1, transition: 'opacity 150ms ease-out' },
                    className: 'weknora-graph-label',
                  }, displayTitle);
                }),
              ),
            ),
          ),

          /* Floating Zoom Controls */
          h('div', { className: 'weknora-graph-zoom' },
            h('button', {
              type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
              title: '+', onClick: () => setZoom(z => Math.min(2.8, +(z + 0.22).toFixed(2))),
            }, h(WkIcon, { name: 'plus', size: 14 })),
            h('button', {
              type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
              title: '−', onClick: () => setZoom(z => Math.max(0.3, +(z - 0.22).toFixed(2))),
            }, '−'),
            h('button', {
              type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
              title: t('graphLayout'), onClick: fitView,
            }, h(WkIcon, { name: 'fit', size: 14 })),
          ),

          /* Floating Bottom Legend & Stats */
          h('div', { className: 'weknora-graph-bottom' },
            h('div', { className: 'weknora-graph-legend' },
              [
                ['index', '#4ADE80', t('wikiIndex')],
                ['summary', '#60A5FA', t('wikiSummary')],
                ['concept', '#A78BFA', t('wikiConcept')],
                ['entity', '#FBBF24', t('wikiEntity')],
              ].map(([k, color, label]) => {
                const off = hiddenTypes.has(k);
                return h('button', {
                  key: k, type: 'button',
                  className: `weknora-graph-legend-btn${off ? ' is-off' : ''}`,
                  'aria-pressed': !off,
                  onClick: () => setHiddenTypes(prev => {
                    const next = new Set(prev);
                    if (next.has(k)) next.delete(k);
                    else next.add(k);
                    return next;
                  }),
                }, h('span', { className: 'weknora-wb-dot', style: { background: color } }), label);
              }),
            ),
            h('div', { className: 'weknora-graph-stats' },
              `${layout.positions.length} ${t('graphNodes')} · ${layout.edges.length} ${t('graphEdges')}`),
          )),

          /* Right Node Details Drawer */
          selectedNode && h('aside', { className: 'weknora-graph-inspector' },
            h('div', { className: 'weknora-row', style: { justifyContent: 'space-between', alignItems: 'flex-start' } },
              h('strong', { style: { fontSize: '14.5px', lineHeight: 1.35 } }, selectedNode.title),
              h('button', {
                type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
                title: t('close'), onClick: () => setSelectedId(''),
              }, h(WkIcon, { name: 'x', size: 14 })),
            ),
            h('div', { className: 'weknora-row', style: { gap: '6px' } },
              selectedNode.pageType && h('span', { className: 'weknora-badge' },
                h('span', { className: 'weknora-wb-dot', style: { background: graphNodeColor(selectedNode.pageType) } }),
                translateWikiType(selectedNode.pageType, t)),
              selectedNode.group && h('span', { className: 'weknora-badge' }, selectedNode.group),
            ),
            h('div', { style: { display: 'grid', gap: '6px' } },
              selectedNode.slug && h('button', {
                type: 'button', className: 'weknora-button weknora-btn-primary',
                onClick: () => onOpenWikiSlug(selectedNode.slug),
              }, t('graphOpenWiki')),
              h('div', { style: { display: 'grid', gridTemplateColumns: '1fr auto', gap: '6px' } },
                onAskInChat && h('button', {
                  type: 'button', className: 'weknora-button',
                  onClick: () => onAskInChat(selectedNode.title || selectedNode.slug),
                }, h(WkIcon, { name: 'send', size: 12 }), t('wbAskInChat')),
                onAskCopy && h('button', {
                  type: 'button', className: 'weknora-button weknora-button-icon',
                  title: t('wbCopyAsk'),
                  onClick: () => onAskCopy(selectedNode.title || selectedNode.slug),
                }, h(WkIcon, { name: 'copy', size: 13 })),
              ),
              h('div', { className: 'weknora-row', style: { gap: '4px' } },
                h('button', {
                  type: 'button', className: 'weknora-button weknora-button-sm', style: { flex: 1 },
                  onClick: () => { setGraphMode('local'); setLocalHops(2); },
                }, t('graphExpandLocal')),
                graphMode === 'local' && [1, 2, 3].map(hop => h('button', {
                  key: hop, type: 'button',
                  className: `weknora-button weknora-button-sm${localHops === hop ? '' : ' weknora-button-ghost'}`,
                  style: localHops === hop ? { color: 'var(--wk-accent-text)', background: 'var(--wk-accent-bg)' } : undefined,
                  onClick: () => setLocalHops(hop),
                }, `${hop}`)),
              ),
            ),
            selectedNeighbors.length > 0 && h('div', { className: 'weknora-field', style: { flex: 1, minBlockSize: 0, display: 'flex', flexDirection: 'column', gap: '6px' } },
              h('span', { className: 'weknora-caption' }, `${t('graphNeighbors')} (${filteredNeighbors.length}/${selectedNeighbors.length})`),
              selectedNeighbors.length > 5 && h('div', { className: 'weknora-input-icon-left', style: { flex: 'none' } },
                h(WkIcon, { name: 'search', size: 12 }),
                h('input', {
                  type: 'search', className: 'weknora-wb-search-input',
                  value: neighborQuery, placeholder: t('graphNeighborSearch'),
                  onChange: e => setNeighborQuery(e.target.value),
                }),
              ),
              selectedNeighbors.length > 3 && h('div', { className: 'weknora-wb-status-bar', style: { flexWrap: 'wrap' } },
                [
                  ['all', t('graphNeighborAll')],
                  ['entity', t('wikiEntity')],
                  ['concept', t('wikiConcept')],
                  ['summary', t('wikiSummary')],
                ].map(([tk, tl]) => {
                  const cnt = tk === 'all' ? selectedNeighbors.length : selectedNeighbors.filter(n => (n.pageType || '').toLowerCase() === tk).length;
                  if (tk !== 'all' && cnt === 0) return null;
                  return h('button', {
                    key: tk, type: 'button',
                    className: `weknora-wb-status-pill${neighborTypeFilter === tk ? ' is-active' : ''}`,
                    onClick: () => setNeighborTypeFilter(tk),
                  }, tl, h('span', { style: { opacity: 0.7 } }, cnt));
                }),
              ),
              h('div', { className: 'weknora-wiki-tree' },
                filteredNeighbors.map(nb => h('button', {
                  key: nb.id, type: 'button', className: 'weknora-wiki-item', title: nb.title,
                  onClick: () => { setSelectedId(nb.id); setNeighborQuery(''); setNeighborTypeFilter('all'); },
                },
                h('span', { className: 'weknora-wb-dot', style: { background: graphNodeColor(nb.pageType) } }),
                h('span', { className: 'weknora-wiki-item-label' }, nb.title)))),
            ),
          ),
        ),
  );
}
