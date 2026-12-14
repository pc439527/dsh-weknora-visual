function inputReady(input, busy) {
  return !busy && input?.phase === 'plain' && !input.claim
    && input.attachmentIds.length === 0 && input.occurrences.length === 0;
}

function sessionBusy(session) {
  return session.running || session.removed || session.pendingSubmissions.length > 0;
}

function commandMatch(draft) {
  return /^\s*\/weknora(?=\s|$)[ \t]?/u.exec(draft);
}

function ComposerToggle(props) {
  const { sessionId, t } = props || {};
  return sessionId ? h(SessionModeToggle, { key: sessionId, sessionId, t, inputActions: props?.inputActions, useInput: props?.useInput }) : null;
}

function SessionModeToggle({ sessionId, t, inputActions }) {
  const [confirmedEnabled, setConfirmedEnabled] = useState(false);
  const [modeReady, setModeReady] = useState(false);
  const [modeError, setModeError] = useState('');
  const [webSearchAvailable, setWebSearchAvailable] = useState(false);
  const [tenantRestricted, setTenantRestricted] = useState(false);
  const [overrides, setOverrides] = useState({ ...EMPTY_MODE_OVERRIDES });
  const [effective, setEffective] = useState({ knowledgeBaseIds: [], chatMode: 'knowledge', agentId: '', webSearchEnabled: false });
  const [kbs, setKbs] = useState([]);
  const [agents, setAgents] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [open, setOpen] = useState(false);
  const [loadingMeta, setLoadingMeta] = useState(false);
  const [kbQuery, setKbQuery] = useState('');
  const [popoverPos, setPopoverPos] = useState({ usePortal: false, style: {} });
  const rootRef = useRef(null);
  const popoverRef = useRef(null);
  const requestSeqRef = useRef(0);
  const savingRef = useRef(false);
  const enabled = modeReady && confirmedEnabled;
  const controlsDisabled = syncing || !modeReady;

  function applyPayload(data, metaOnly) {
    if (Array.isArray(data.knowledgeBases)) setKbs(data.knowledgeBases);
    if (Array.isArray(data.agents)) setAgents(data.agents);
    setWebSearchAvailable(data.webSearchAvailable);
    if (typeof data.tenantRestricted === 'boolean') setTenantRestricted(data.tenantRestricted);
    if (metaOnly) return;
    setConfirmedEnabled(data.enabled);
    setOverrides(data.overrides);
    setEffective(data.effective);
    setModeError('');
    setModeReady(true);
  }

  async function readPayload(response) {
    const data = await response.json();
    if (!response.ok || !data?.ok || data.conversationId !== sessionId) {
      throw new Error('Could not confirm WeKnora session state.');
    }
    return data;
  }

  async function fetchState(withMeta = false, { silent = false } = {}) {
    if (!withMeta && savingRef.current) return;
    const seq = withMeta ? requestSeqRef.current : ++requestSeqRef.current;
    if (withMeta && !silent) setLoadingMeta(true);
    try {
      // A previous mount of this composer may still be saving this same session.
      if (!withMeta) {
        while (pendingModeSaves.has(sessionId)) {
          await pendingModeSaves.get(sessionId).catch(() => {});
        }
      }
      const qs = new URLSearchParams({ conversationId: sessionId });
      if (withMeta) qs.set('meta', '1');
      const res = await fetch(`api/weknora-visual/mode?${qs}`, { credentials: 'same-origin' });
      const data = await readPayload(res);
      if (withMeta || seq === requestSeqRef.current) applyPayload(data, withMeta);
    } catch {
      if (!withMeta && seq === requestSeqRef.current) {
        setModeReady(false);
        setModeError('modeLoadError');
      }
    } finally {
      if (withMeta && !silent) setLoadingMeta(false);
    }
  }

  useEffect(() => {
    fetchState();
    fetchState(true, { silent: true });
    const refresh = () => { fetchState(); };
    const handleAskPrompt = (ev) => {
      const prompt = ev?.detail?.prompt || (typeof window !== 'undefined' ? window.__weknoraPendingAskPrompt : '');
      if (!prompt || !inputActions?.insertText) return;
      try {
        if (inputActions.insertText(prompt, { start: 0, end: 0 })) {
          if (typeof window !== 'undefined') window.__weknoraPendingAskPrompt = null;
        }
      } catch {
        // fallback DOM insertion handled by dispatchAskInChat
      }
    };
    window.addEventListener('focus', refresh);
    window.addEventListener('weknora:ask-in-chat', handleAskPrompt);
    handleAskPrompt();
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('weknora:ask-in-chat', handleAskPrompt);
    };
  }, [sessionId]);

  useLayoutEffect(() => {
    if (!open) return;
    const updateLayout = () => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const marginX = 12;
      const topSafe = 48;
      const bottomSafe = 16;
      const gap = 8;
      const canPortal = Boolean(createPortal && typeof document !== 'undefined' && document.body);
      const popWidth = Math.min(340, window.innerWidth - marginX * 2);

      if (canPortal) {
        const spaceAbove = Math.max(0, rect.top - topSafe - gap);
        const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - bottomSafe - gap);
        const direction = (spaceAbove < 280 && spaceBelow > spaceAbove) ? 'down' : 'up';
        const avail = direction === 'up' ? spaceAbove : spaceBelow;
        const maxHeight = Math.max(180, Math.min(400, Math.floor(avail)));
        const left = Math.max(marginX, Math.min(rect.left, window.innerWidth - marginX - popWidth));
        const style = {
          width: `${popWidth}px`,
          maxBlockSize: `${maxHeight}px`,
          left: `${Math.round(left)}px`,
          ...(direction === 'down'
            ? { top: `${Math.round(rect.bottom + gap)}px`, bottom: 'auto' }
            : { bottom: `${Math.round(window.innerHeight - rect.top + gap)}px`, top: 'auto' }),
        };
        setPopoverPos({ usePortal: true, style });
      } else {
        let clipTop = topSafe;
        let clipBottom = window.innerHeight - bottomSafe;
        let parent = el.parentElement;
        while (parent && parent !== document.body) {
          const cs = window.getComputedStyle(parent);
          if (/hidden|auto|scroll|clip/.test(cs.overflowY || cs.overflow)) {
            const pr = parent.getBoundingClientRect();
            clipTop = Math.max(clipTop, pr.top + 8);
            clipBottom = Math.min(clipBottom, pr.bottom - 8);
          }
          parent = parent.parentElement;
        }
        const spaceAbove = Math.max(0, rect.top - clipTop - gap);
        const spaceBelow = Math.max(0, clipBottom - rect.bottom - gap);
        const direction = (spaceAbove < 260 && spaceBelow > spaceAbove) ? 'down' : 'up';
        const avail = direction === 'up' ? spaceAbove : spaceBelow;
        const maxHeight = Math.max(180, Math.min(400, Math.floor(avail)));
        let shiftX = 0;
        if (rect.left + popWidth > window.innerWidth - marginX) {
          shiftX = Math.max(-(rect.left - marginX), (window.innerWidth - marginX) - (rect.left + popWidth));
        }
        const style = {
          width: `${popWidth}px`,
          maxBlockSize: `${maxHeight}px`,
          left: `${Math.round(shiftX)}px`,
          ...(direction === 'down'
            ? { top: 'calc(100% + 8px)', bottom: 'auto' }
            : { bottom: 'calc(100% + 8px)', top: 'auto' }),
        };
        setPopoverPos({ usePortal: false, style });
      }
    };
    updateLayout();
    window.addEventListener('resize', updateLayout);
    window.addEventListener('scroll', updateLayout, true);
    return () => {
      window.removeEventListener('resize', updateLayout);
      window.removeEventListener('scroll', updateLayout, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setKbQuery('');
      return;
    }
    fetchState();
    fetchState(true, { silent: kbs.length > 0 });
    const onDocClick = (event) => {
      if (rootRef.current?.contains(event.target)) return;
      if (popoverRef.current?.contains(event.target)) return;
      setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  async function patchMode(patch) {
    if (!modeReady || pendingModeSaves.has(sessionId)) return;
    savingRef.current = true;
    requestSeqRef.current += 1;
    setSyncing(true);
    const save = fetch('api/weknora-visual/mode', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...patch, conversationId: sessionId }),
    }).then(readPayload);
    pendingModeSaves.set(sessionId, save);
    try {
      applyPayload(await save, false);
    } catch {
      setModeReady(false);
      setModeError('modeSaveError');
    } finally {
      pendingModeSaves.delete(sessionId);
      savingRef.current = false;
      setSyncing(false);
    }
  }

  const activeKbIds = modeReady && Array.isArray(overrides.knowledgeBaseIds) ? overrides.knowledgeBaseIds : [];
  const effectiveKbIds = Array.isArray(effective.knowledgeBaseIds) ? effective.knowledgeBaseIds : [];
  const displayKbIds = activeKbIds.length > 0 ? activeKbIds : (enabled ? effectiveKbIds : []);

  async function toggle() {
    if (syncing) return;
    if (!modeReady) {
      if (modeError) await fetchState();
      return;
    }
    if (!enabled && activeKbIds.length === 0) {
      // Avoid enabling without an explicit KB choice — open the picker so user selects manually.
      setOpen(true);
      return;
    }
    await patchMode({ enabled: !enabled });
  }

  const kbById = useMemo(() => {
    const map = new Map();
    for (const kb of kbs) map.set(kb.id, kb);
    return map;
  }, [kbs]);

  const resolvedDisplayKbs = useMemo(() => displayKbIds.map(id => {
    const found = kbById.get(id);
    return { id, name: found?.name || '', resolved: Boolean(found?.name) };
  }), [displayKbIds, kbById]);

  const filteredKbs = useMemo(() => {
    const q = kbQuery.trim().toLowerCase();
    if (!q) return kbs;
    return kbs.filter(kb => (kb.name || '').toLowerCase().includes(q) || (kb.id || '').toLowerCase().includes(q));
  }, [kbs, kbQuery]);

  const hasOverrides = Boolean(
    (Array.isArray(overrides.knowledgeBaseIds) && overrides.knowledgeBaseIds.length > 0)
    || overrides.chatMode !== null
    || (overrides.agentId !== null && overrides.agentId !== '')
    || (webSearchAvailable && overrides.webSearchEnabled !== null),
  );

  function toggleKb(kbId) {
    const nextSet = new Set(activeKbIds);
    if (nextSet.has(kbId)) nextSet.delete(kbId);
    else nextSet.add(kbId);
    const nextList = [...nextSet];
    if (nextList.length > 0) {
      patchMode({ enabled: true, knowledgeBaseIds: nextList });
    } else {
      patchMode({ enabled: false, knowledgeBaseIds: null });
    }
  }

  // Format KB pill text so the user can see active KB(s) without opening the popover.
  let kbBadgePrimary = '';
  let kbBadgeMore = '';
  if (resolvedDisplayKbs.length > 0) {
    const allResolved = resolvedDisplayKbs.every(item => item.resolved);
    if (!allResolved && kbs.length === 0) {
      kbBadgePrimary = `${resolvedDisplayKbs.length}${t('popoverKbUnit')}`;
    } else {
      const names = resolvedDisplayKbs.map(item => item.name || item.id);
      if (names.length === 1) {
        kbBadgePrimary = names[0];
      } else if (names.length === 2 && (names[0].length + names[1].length) <= 16) {
        kbBadgePrimary = `${names[0]}、${names[1]}`;
      } else {
        kbBadgePrimary = names[0];
        kbBadgeMore = `+${names.length - 1}`;
      }
    }
  } else if (enabled) {
    kbBadgePrimary = t('popoverAllLabel');
  }

  const modeParts = [];
  if (enabled) {
    if (effective.chatMode === 'agent') modeParts.push(t('modeAgent'));
    if (webSearchAvailable && effective.webSearchEnabled) modeParts.push(t('webSearchBadge'));
  }

  const tooltipLines = [
    modeError ? t(modeError) : `${t('tooltip')}（${t(!modeReady ? 'modeLoading' : enabled ? 'tooltipOn' : 'tooltipOff')}）`,
    `${t('tooltipKbs')}：${resolvedDisplayKbs.length > 0 ? resolvedDisplayKbs.map(item => item.name || item.id).join('、') : (enabled ? t('popoverAllLabel') : t('popoverNoKb'))}`,
  ];
  if (enabled) {
    tooltipLines.push(`${t('tooltipMode')}：${effective.chatMode === 'agent' ? t('modeAgent') : t('modeRag')}`);
  }

  const isSearching = kbQuery.trim().length > 0;
  const scopeState = resolveQuickScopeCheckState({ enabled, overrides, effective, kbs });

  const popoverNode = open && h('div', {
    ref: popoverRef,
    className: `weknora-popover${popoverPos.usePortal ? ' is-portal' : ''}`,
    style: popoverPos.style,
    role: 'dialog',
    'aria-label': t('popoverTitle'),
  },
  h('div', { className: 'weknora-popover-head' },
    h('strong', { style: { fontSize: '13px' } }, t('popoverTitle')),
    hasOverrides && h('button', {
      type: 'button',
      className: 'weknora-button weknora-button-sm',
      disabled: controlsDisabled,
      onClick: () => patchMode({ enabled: false, resetOverrides: true }),
    }, t('popoverReset')),
  ),
  modeError && h('button', {
    type: 'button', className: 'weknora-button weknora-button-sm', onClick: () => fetchState(),
  }, t(modeError)),
  h('div', { className: 'weknora-popover-kb-sec' },
    h('div', { className: 'weknora-popover-subhead' },
      h('span', { className: 'weknora-caption' }, t('popoverKbs')),
      h('span', { className: 'weknora-popover-submeta' },
        kbs.length > 0 && h('span', null,
          activeKbIds.length > 0
            ? `${t('popoverSelectedCount')} ${activeKbIds.length}/${kbs.length}`
            : `${t('popoverTotalCount')} ${kbs.length}`,
        ),
        activeKbIds.length > 0 && h('button', {
          type: 'button',
          className: 'weknora-popover-clear',
          disabled: controlsDisabled,
          onClick: () => patchMode({ enabled: false, knowledgeBaseIds: null }),
        }, t('popoverClearSelection')),
      ),
    ),
    activeKbIds.length > 0 && h('div', { className: 'weknora-popover-chips' },
      activeKbIds.map(id => {
        const label = kbById.get(id)?.name || id;
        return h('span', { key: id, className: 'weknora-popover-chip', title: label },
          h('span', { className: 'weknora-popover-chip-text' }, label),
          h('button', {
            type: 'button',
            className: 'weknora-popover-chip-x',
            disabled: controlsDisabled,
            'aria-label': `Remove ${label}`,
            onClick: () => toggleKb(id),
          }, '×'),
        );
      }),
    ),
    !loadingMeta && kbs.length > 4 && h('div', { className: 'weknora-popover-search-wrap' },
      h('input', {
        type: 'text',
        className: 'weknora-popover-search',
        value: kbQuery,
        placeholder: t('popoverSearchPlaceholder'),
        onChange: e => setKbQuery(e.target.value),
      }),
      kbQuery && h('button', {
        type: 'button',
        className: 'weknora-popover-search-clear',
        'aria-label': t('popoverClearSelection'),
        onClick: () => setKbQuery(''),
      }, '×'),
    ),
    h('div', { className: 'weknora-popover-list' },
      loadingMeta && h('span', { className: 'weknora-caption', style: { padding: '6px 8px' } }, t('popoverLoading')),
      !loadingMeta && kbs.length === 0 && h('span', { className: 'weknora-caption', style: { padding: '6px 8px' } }, tenantRestricted ? t('popoverNoTenantKb') : t('popoverEmptyKbs')),
      !loadingMeta && kbs.length > 0 && !isSearching && h('label', {
        className: `weknora-popover-item is-default-row${scopeState.defaultRowChecked ? ' is-selected' : ''}`,
      },
        h('input', {
          type: 'checkbox',
          checked: scopeState.defaultRowChecked,
          disabled: controlsDisabled,
          onChange: () => patchMode({
            enabled: !(enabled && activeKbIds.length === 0),
            knowledgeBaseIds: null,
          }),
        }),
        h('span', { className: 'weknora-popover-item-name' }, t('popoverAllKbs')),
        !enabled && h('span', { className: 'weknora-caption', style: { fontSize: '11px' } }, t('popoverDefaultHint')),
      ),
      !loadingMeta && isSearching && filteredKbs.length === 0 && h('span', {
        className: 'weknora-caption',
        style: { padding: '10px 8px', textAlign: 'center' },
      }, t('popoverSearchEmpty')),
      !loadingMeta && filteredKbs.map(kb => {
        const checked = activeKbIds.includes(kb.id);
        return h('label', {
          key: kb.id,
          className: `weknora-popover-item${checked ? ' is-selected' : ''}`,
        },
          h('input', {
            type: 'checkbox',
            checked,
            disabled: controlsDisabled,
            onChange: () => toggleKb(kb.id),
          }),
          h('span', { className: 'weknora-popover-item-name', title: kb.name || kb.id }, kb.name || kb.id),
          typeof kb.knowledgeCount === 'number' && h('span', { className: 'weknora-popover-item-count' }, kb.knowledgeCount),
        );
      }),
    ),
  ),
  h('div', { className: 'weknora-popover-foot' },
    h('div', { className: 'weknora-field' },
      h('span', { className: 'weknora-caption' }, t('popoverMode')),
      h('div', { className: 'weknora-popover-seg' },
        h('button', {
          type: 'button',
          className: `weknora-button weknora-button-sm${effective.chatMode === 'knowledge' ? ' is-active' : ''}`,
          disabled: controlsDisabled,
          onClick: () => patchMode({ chatMode: 'knowledge' }),
        }, t('modeRag')),
        h('button', {
          type: 'button',
          className: `weknora-button weknora-button-sm${effective.chatMode === 'agent' ? ' is-active' : ''}`,
          disabled: controlsDisabled,
          onClick: () => patchMode({ chatMode: 'agent' }),
        }, t('modeAgent')),
      ),
    ),
    effective.chatMode === 'agent' && agents.length > 0 && h('div', { className: 'weknora-field' },
      h('span', { className: 'weknora-caption' }, t('popoverAgent')),
      h('select', {
        className: 'weknora-input',
        value: effective.agentId || '',
        disabled: controlsDisabled,
        onChange: e => patchMode({ agentId: e.target.value || null }),
      },
      h('option', { value: '' }, 'Default'),
      agents.map(ag => h('option', { key: ag.id, value: ag.id }, ag.name || ag.id))),
    ),
    webSearchAvailable && h('label', { className: 'weknora-popover-item' },
      h('input', {
        type: 'checkbox',
        checked: Boolean(effective.webSearchEnabled),
        disabled: controlsDisabled,
        onChange: e => patchMode({ webSearchEnabled: e.target.checked }),
      }),
      h('span', { className: 'weknora-popover-item-name' }, t('popoverWebSearch')),
    ),
  ));

  return h('div', { className: 'weknora-toggle-group', ref: rootRef },
    h('button', {
      type: 'button',
      className: 'weknora-button weknora-toggle',
      disabled: syncing || (!modeReady && !modeError),
      title: tooltipLines.join('\n'),
      'aria-pressed': modeReady ? enabled : undefined,
      'aria-busy': syncing || (!modeReady && !modeError),
      onClick: toggle,
      onMouseDown: event => { event.preventDefault(); },
    },
    h('svg', {
      width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
      strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
    }, h('path', { d: 'M12 6C9.4 4 6.8 4 3 5v13c3.8-1 6.4-1 9 1 2.6-2 5.2-2 9-1V5c-3.8-1-6.4-1-9 1Zm0 0v13' })),
    h('span', { className: 'weknora-toggle-label' }, t('toggle')),
    modeError && h('span', { className: 'weknora-toggle-meta weknora-toggle-error', role: 'status' }, t('modeRetry')),
    kbBadgePrimary && h('span', { className: `weknora-toggle-kb${enabled ? ' is-active' : ''}` },
      h('span', { className: 'weknora-toggle-kb-name' }, kbBadgePrimary),
      kbBadgeMore && h('span', { className: 'weknora-toggle-kb-more' }, kbBadgeMore),
    ),
    modeParts.length > 0 && h('span', { className: 'weknora-toggle-meta' }, modeParts.join('·')),
    enabled && h('span', { className: 'weknora-toggle-dot', 'aria-hidden': true })),
    h('button', {
      type: 'button',
      className: `weknora-button weknora-toggle-caret${enabled ? ' is-active' : ''}`,
      title: t('popoverToggleAria'),
      'aria-label': t('popoverToggleAria'),
      'aria-expanded': open,
      onClick: () => setOpen(v => !v),
      onMouseDown: event => { event.preventDefault(); },
    }, h('svg', {
      width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
      strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
    }, h('path', { d: 'M6 9l6 6 6-6' }))),
    popoverNode && (popoverPos.usePortal && createPortal ? createPortal(popoverNode, document.body) : popoverNode),
  );
}

