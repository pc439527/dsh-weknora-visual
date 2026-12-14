function SettingsSection({ t }) {
  const [activeTab, setActiveTab] = useState('conn'); // 'conn' | 'kb' | 'workbench' | 'advanced'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [baseUrl, setBaseUrl] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [keyMenuOpen, setKeyMenuOpen] = useState(false);
  const [apiKeyMeta, setApiKeyMeta] = useState({ configured: false, masked: '', directKeySet: false, authSource: 'none' });
  const [apiKeyEnv, setApiKeyEnv] = useState('WEKNORA_API_KEY');
  const [tenantId, setTenantId] = useState('');
  const [kbIdsText, setKbIdsText] = useState('');
  const [availableKbs, setAvailableKbs] = useState([]);
  const [availableAgents, setAvailableAgents] = useState([]);
  const [kbPickerOpen, setKbPickerOpen] = useState(false);
  const [kbSearch, setKbSearch] = useState('');
  const [storageOriginsText, setStorageOriginsText] = useState('');
  const [defaultSearchCount, setDefaultSearchCount] = useState(6);
  const [defaultChatMode, setDefaultChatMode] = useState('knowledge');
  const [defaultAgentId, setDefaultAgentId] = useState('');
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const [allowWrite, setAllowWrite] = useState(false);
  const [workbenchActions, setWorkbenchActions] = useState({ ...DEFAULT_WORKBENCH_ACTIONS });
  const [workbenchNotice, setWorkbenchNotice] = useState('');
  const [requestTimeoutMs, setRequestTimeoutMs] = useState(30000);
  const [chatTimeoutMs, setChatTimeoutMs] = useState(180000);
  const [streamIdleTimeoutMs, setStreamIdleTimeoutMs] = useState(60000);
  const [statusMsg, setStatusMsg] = useState(null);
  const [forbiddenMsg, setForbiddenMsg] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [refreshingMeta, setRefreshingMeta] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState(null);
  const keyMenuRef = useRef(null);
  const kbPickerRef = useRef(null);
  useDismiss(keyMenuRef, keyMenuOpen, () => setKeyMenuOpen(false));
  useDismiss(kbPickerRef, kbPickerOpen, () => setKbPickerOpen(false));

  function applyLoaded(s) {
    setSavedSnapshot(s);
    setBaseUrl(s.baseUrl || '');
    setApiKeyMeta({
      configured: Boolean(s.apiKeyConfigured),
      masked: s.apiKeyMasked || '',
      directKeySet: Boolean(s.directKeySet),
      authSource: s.authSource || 'none',
    });
    setApiKeyEnv(s.apiKeyEnv || 'WEKNORA_API_KEY');
    setTenantId(s.tenantId || '');
    setKbIdsText(Array.isArray(s.knowledgeBaseIds) ? s.knowledgeBaseIds.join(', ') : '');
    setStorageOriginsText(Array.isArray(s.storageOrigins) ? s.storageOrigins.join(', ') : '');
    if (typeof s.defaultSearchCount === 'number') setDefaultSearchCount(s.defaultSearchCount);
    setDefaultChatMode(s.defaultChatMode === 'agent' ? 'agent' : 'knowledge');
    setDefaultAgentId(s.defaultAgentId || '');
    setWebSearchEnabled(Boolean(s.webSearchEnabled));
    setAllowWrite(Boolean(s.allowWrite));
    if (s.workbenchActions && typeof s.workbenchActions === 'object') {
      setWorkbenchActions({ ...DEFAULT_WORKBENCH_ACTIONS, ...s.workbenchActions });
    }
    setWorkbenchNotice(typeof s.workbenchNotice === 'string' ? s.workbenchNotice : '');
    if (typeof s.requestTimeoutMs === 'number') setRequestTimeoutMs(s.requestTimeoutMs);
    if (typeof s.chatTimeoutMs === 'number') setChatTimeoutMs(s.chatTimeoutMs);
    if (typeof s.streamIdleTimeoutMs === 'number') setStreamIdleTimeoutMs(s.streamIdleTimeoutMs);
  }

  useEffect(() => {
    let alive = true;
    fetch('api/weknora-visual/settings', { credentials: 'same-origin' })
      .then(async res => ({ status: res.status, data: await res.json().catch(() => null) }))
      .then(({ status, data }) => {
        if (!alive) return;
        if (status === 403) {
          setForbiddenMsg(data?.error || t('settingsAdminOnly'));
          return;
        }
        if (data?.ok && data.settings) {
          applyLoaded(data.settings);
          if (data.settings.baseUrl && data.settings.apiKeyConfigured) {
            fetch('api/weknora-visual/mode?meta=1', { credentials: 'same-origin' })
              .then(r => r.json())
              .then(meta => {
                if (!alive || !meta?.ok) return;
                if (Array.isArray(meta.knowledgeBases)) setAvailableKbs(meta.knowledgeBases);
                if (Array.isArray(meta.agents)) setAvailableAgents(meta.agents);
              })
              .catch(() => {});
          }
        } else {
          setStatusMsg({ ok: false, text: data?.error || t('failed') });
        }
      })
      .catch(err => {
        if (alive) setStatusMsg({ ok: false, text: err?.message || t('failed') });
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const selectedKbIds = useMemo(() => kbIdsText.split(',').map(s => s.trim()).filter(Boolean), [kbIdsText]);
  const selectedKbSet = useMemo(() => new Set(selectedKbIds), [selectedKbIds]);
  const kbById = useMemo(() => new Map(availableKbs.map(kb => [kb.id, kb])), [availableKbs]);
  const filteredPickerKbs = useMemo(() => {
    const q = kbSearch.trim().toLowerCase();
    if (!q) return availableKbs;
    return availableKbs.filter(kb => (kb.name || '').toLowerCase().includes(q) || (kb.id || '').toLowerCase().includes(q));
  }, [availableKbs, kbSearch]);

  function toggleKb(id) {
    const next = new Set(selectedKbSet);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setKbIdsText([...next].join(', '));
  }

  async function handleSave(clearApiKey = false) {
    setSaving(true);
    setStatusMsg(null);
    try {
      const payload = {
        baseUrl: baseUrl.trim(),
        apiKeyEnv: apiKeyEnv.trim() || 'WEKNORA_API_KEY',
        tenantId: tenantId.trim(),
        knowledgeBaseIds: kbIdsText.split(',').map(s => s.trim()).filter(Boolean),
        storageOrigins: storageOriginsText.split(',').map(s => s.trim()).filter(Boolean),
        defaultSearchCount: Number.parseInt(String(defaultSearchCount), 10) || 6,
        defaultChatMode,
        defaultAgentId: defaultAgentId.trim(),
        webSearchEnabled,
        allowWrite,
        workbenchActions,
        workbenchNotice: workbenchNotice.trim(),
        requestTimeoutMs: Number.parseInt(String(requestTimeoutMs), 10) || 30000,
        chatTimeoutMs: Number.parseInt(String(chatTimeoutMs), 10) || 180000,
        streamIdleTimeoutMs: Number.parseInt(String(streamIdleTimeoutMs), 10) || 60000,
      };
      if (clearApiKey) payload.clearApiKey = true;
      else if (apiKeyInput.trim()) payload.apiKey = apiKeyInput.trim();
      const res = await fetch('api/weknora-visual/settings', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data?.ok) {
        setStatusMsg({ ok: false, text: data?.error || t('failed') });
      } else {
        applyLoaded(data.settings);
        setApiKeyInput('');
        setShowApiKey(false);
        setStatusMsg({ ok: true, text: t('saveOk') });
      }
    } catch (err) {
      setStatusMsg({ ok: false, text: err?.message || t('failed') });
    } finally {
      setSaving(false);
    }
  }

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('api/weknora-visual/test', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          baseUrl: baseUrl.trim(),
          apiKey: apiKeyInput.trim() || undefined,
          apiKeyEnv: apiKeyEnv.trim() || undefined,
          tenantId: tenantId.trim(),
        }),
      });
      const data = await res.json();
      setTestResult(data);
      if (data?.ok) {
        if (Array.isArray(data.knowledgeBases)) setAvailableKbs(data.knowledgeBases);
        if (Array.isArray(data.agents)) setAvailableAgents(data.agents);
      }
    } catch (err) {
      setTestResult({ ok: false, error: err?.message || t('failed') });
    } finally {
      setTesting(false);
    }
  }

  async function handleRefreshMeta() {
    setRefreshingMeta(true);
    try {
      const r = await fetch('api/weknora-visual/mode?meta=1', { credentials: 'same-origin' });
      const meta = await r.json();
      if (meta?.ok) {
        if (Array.isArray(meta.knowledgeBases)) setAvailableKbs(meta.knowledgeBases);
        if (Array.isArray(meta.agents)) setAvailableAgents(meta.agents);
      }
    } catch {
      // ignore
    } finally {
      setRefreshingMeta(false);
    }
  }

  const isDirty = useMemo(() => {
    if (!savedSnapshot) return false;
    if (apiKeyInput.trim()) return true;
    const normList = arr => (Array.isArray(arr) ? arr.join(', ') : '');
    const curActions = JSON.stringify(workbenchActions);
    const savedActions = JSON.stringify({ ...DEFAULT_WORKBENCH_ACTIONS, ...(savedSnapshot.workbenchActions || {}) });
    return (
      baseUrl.trim() !== (savedSnapshot.baseUrl || '')
      || (apiKeyEnv.trim() || 'WEKNORA_API_KEY') !== (savedSnapshot.apiKeyEnv || 'WEKNORA_API_KEY')
      || tenantId.trim() !== (savedSnapshot.tenantId || '')
      || kbIdsText.split(',').map(s => s.trim()).filter(Boolean).join(', ') !== normList(savedSnapshot.knowledgeBaseIds)
      || storageOriginsText.split(',').map(s => s.trim()).filter(Boolean).join(', ') !== normList(savedSnapshot.storageOrigins)
      || (Number.parseInt(String(defaultSearchCount), 10) || 6) !== (savedSnapshot.defaultSearchCount ?? 6)
      || defaultChatMode !== (savedSnapshot.defaultChatMode === 'agent' ? 'agent' : 'knowledge')
      || defaultAgentId.trim() !== (savedSnapshot.defaultAgentId || '')
      || Boolean(webSearchEnabled) !== Boolean(savedSnapshot.webSearchEnabled)
      || Boolean(allowWrite) !== Boolean(savedSnapshot.allowWrite)
      || workbenchNotice.trim() !== (savedSnapshot.workbenchNotice || '')
      || (Number.parseInt(String(requestTimeoutMs), 10) || 30000) !== (savedSnapshot.requestTimeoutMs ?? 30000)
      || (Number.parseInt(String(chatTimeoutMs), 10) || 180000) !== (savedSnapshot.chatTimeoutMs ?? 180000)
      || (Number.parseInt(String(streamIdleTimeoutMs), 10) || 60000) !== (savedSnapshot.streamIdleTimeoutMs ?? 60000)
      || curActions !== savedActions
    );
  }, [
    savedSnapshot, apiKeyInput, baseUrl, apiKeyEnv, tenantId, kbIdsText, storageOriginsText,
    defaultSearchCount, defaultChatMode, defaultAgentId, webSearchEnabled, allowWrite,
    workbenchActions, workbenchNotice, requestTimeoutMs, chatTimeoutMs, streamIdleTimeoutMs,
  ]);

  if (loading) {
    return h('div', { className: 'weknora-settings' },
      h('p', { className: 'weknora-caption' }, t('settingsLoading')));
  }

  if (forbiddenMsg) {
    return h('div', { className: 'weknora-settings' },
      h('header', { className: 'weknora-set-header' },
        h('h2', { className: 'weknora-set-title' }, h(PanelIcon), t('settingsNav')),
      ),
      h('p', { className: 'weknora-caption', style: { marginTop: '12px' } }, forbiddenMsg));
  }

  function SwitchControl({ checked, onChange, disabled }) {
    return h('span', { className: 'weknora-switch' },
      h('input', { type: 'checkbox', checked, disabled, onChange: e => onChange(e.target.checked) }),
      h('span', { className: 'weknora-switch-track', 'aria-hidden': true }));
  }

  const isConfigured = Boolean(apiKeyMeta.configured && baseUrl.trim());

  return h('div', { className: 'weknora-settings' },
    h('header', { className: 'weknora-set-header' },
      h('h2', { className: 'weknora-set-title' }, h(PanelIcon), t('settingsNav')),
      h('span', { className: `weknora-set-status-pill${isConfigured ? ' is-ok' : ''}` },
        h('span', { className: `weknora-wb-dot ${isConfigured ? 'is-ok' : 'is-err'}` }),
        isConfigured ? t('fieldApiKeySaved') : t('fieldApiKeyMissing')),
    ),

    h('nav', { className: 'weknora-set-tabs', role: 'tablist' },
      [
        ['conn', t('setTabConn')],
        ['kb', t('setTabKb')],
        ['workbench', t('setTabWorkbench')],
        ['advanced', t('setTabAdvanced')],
      ].map(([key, label]) => h('button', {
        key, type: 'button', role: 'tab', 'aria-selected': activeTab === key,
        className: `weknora-set-tab${activeTab === key ? ' is-active' : ''}`,
        onClick: () => setActiveTab(key),
      }, label)),
    ),

    h('div', { className: 'weknora-set-body' },
      activeTab === 'conn' && h('section', { className: 'weknora-set-section' },
        h('div', { className: 'weknora-field' },
          h('label', null, t('fieldBaseUrl')),
          h('input', {
            className: 'weknora-input', type: 'url', value: baseUrl,
            placeholder: 'https://weknora.example.com/api/v1',
            onChange: e => setBaseUrl(e.target.value),
          }),
          h('span', { className: 'weknora-caption' }, t('fieldBaseUrlHint')),
        ),
        h('div', { className: 'weknora-field' },
          h('div', { className: 'weknora-row', style: { justifyContent: 'space-between' } },
            h('label', null, t('fieldApiKey')),
            h('div', { className: 'weknora-row', style: { gap: '6px' } },
              h('span', { className: `weknora-badge ${apiKeyMeta.configured ? 'weknora-badge-ok' : ''}` },
                h('span', { className: `weknora-wb-dot ${apiKeyMeta.configured ? 'is-ok' : ''}` }),
                apiKeyMeta.configured ? t('fieldApiKeySaved') : t('fieldApiKeyMissing')),
              apiKeyMeta.directKeySet && h('div', { className: 'weknora-menu-anchor', ref: keyMenuRef },
                h('button', {
                  type: 'button',
                  className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
                  title: t('wbMoreActions'),
                  onClick: () => setKeyMenuOpen(v => !v),
                }, h(WkIcon, { name: 'more', size: 14 })),
                keyMenuOpen && h('div', { className: 'weknora-dropdown is-right', style: { minInlineSize: '150px' }, role: 'menu' },
                  h('button', {
                    type: 'button', role: 'menuitem', className: 'weknora-dropdown-item is-danger', disabled: saving,
                    onClick: () => { setKeyMenuOpen(false); handleSave(true); },
                  }, h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, h(WkIcon, { name: 'trash', size: 13 }), t('fieldClearKey'))),
                ),
              ),
            ),
          ),
          h('div', { className: 'weknora-input-wrap' },
            h('input', {
              className: 'weknora-input',
              type: showApiKey ? 'text' : 'password',
              autoComplete: 'off',
              value: apiKeyInput,
              placeholder: apiKeyMeta.configured ? `•••••••••••••••• (${apiKeyMeta.masked || t('fieldApiKeySaved')})` : t('fieldApiKeyPlaceholder'),
              onChange: e => setApiKeyInput(e.target.value),
            }),
            h('button', {
              type: 'button',
              className: 'weknora-input-action',
              title: showApiKey ? t('setHideKey') : t('setShowKey'),
              onClick: () => setShowApiKey(v => !v),
            }, h(WkIcon, { name: showApiKey ? 'eye-off' : 'eye', size: 14 })),
          ),
        ),
        h('details', { className: 'weknora-set-details' },
          h('summary', null, t('setFallbackGroup')),
          h('div', { className: 'weknora-set-details-body' },
            h('div', { className: 'weknora-grid-2' },
              h('div', { className: 'weknora-field' },
                h('label', null, t('fieldApiKeyEnv')),
                h('input', {
                  className: 'weknora-input', type: 'text', value: apiKeyEnv,
                  onChange: e => setApiKeyEnv(e.target.value),
                }),
                h('span', { className: 'weknora-caption' }, t('fieldApiKeyEnvHint')),
              ),
              h('div', { className: 'weknora-field' },
                h('label', null, t('fieldTenantId')),
                h('input', {
                  className: 'weknora-input', type: 'text', value: tenantId,
                  placeholder: t('fieldTenantIdPlaceholder'),
                  onChange: e => setTenantId(e.target.value),
                }),
              ),
            ),
          ),
        ),
        h('div', { className: 'weknora-row', style: { justifyContent: 'space-between', paddingTop: '2px' } },
          h('button', { type: 'button', className: 'weknora-button', disabled: testing, onClick: handleTest },
            testing ? t('btnTesting') : t('setBtnTestSimple')),
          testResult && (testResult.ok
            ? h('span', { className: 'weknora-ok', style: { fontSize: '12.5px' } },
              `${t('testOk')} · ${testResult.latencyMs ?? 0} ms · ${testResult.knowledgeBases?.length ?? 0} ${t('statusKbs')}`)
            : h('span', { className: 'weknora-error', role: 'alert' }, testResult.error || t('failed'))),
        ),
      ),

      activeTab === 'kb' && h('section', { className: 'weknora-set-section' },
        h('div', { className: 'weknora-field' },
          h('div', { className: 'weknora-row', style: { justifyContent: 'space-between' } },
            h('label', null, t('fieldKbs')),
            h('button', {
              type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-sm',
              disabled: refreshingMeta,
              onClick: handleRefreshMeta,
            }, h(WkIcon, { name: 'refresh', size: 12 }), t('setRefreshMeta')),
          ),
          availableKbs.length > 0
            ? h('div', { className: 'weknora-menu-anchor', style: { display: 'block', width: '100%' }, ref: kbPickerRef },
              h('button', {
                type: 'button',
                className: 'weknora-set-kb-trigger',
                'aria-expanded': kbPickerOpen,
                onClick: () => setKbPickerOpen(v => !v),
              },
              selectedKbIds.length === 0
                ? h('span', { className: 'weknora-caption' }, t('setKbAllSelected'))
                : h('div', { className: 'weknora-row', style: { gap: '4px', flex: 1 } },
                  selectedKbIds.map(id => {
                    const name = kbById.get(id)?.name || id;
                    return h('span', { key: id, className: 'weknora-popover-chip', title: id },
                      h('span', { className: 'weknora-popover-chip-text' }, name),
                      h('span', {
                        role: 'button', tabIndex: 0, className: 'weknora-popover-chip-x',
                        onClick: e => { e.stopPropagation(); toggleKb(id); },
                      }, '×'),
                    );
                  })),
              h(WkIcon, { name: 'chevron-down', size: 14, style: { opacity: 0.65 } })),
              kbPickerOpen && h('div', { className: 'weknora-dropdown', style: { width: '100%', maxInlineSize: '100%' } },
                h('div', { className: 'weknora-input-icon-left', style: { marginBottom: '2px' } },
                  h(WkIcon, { name: 'search', size: 13 }),
                  h('input', {
                    type: 'search', className: 'weknora-wb-search-input',
                    value: kbSearch, placeholder: t('setKbSearchPlaceholder'),
                    onChange: e => setKbSearch(e.target.value),
                  }),
                ),
                h('div', { className: 'weknora-dropdown-list' },
                  selectedKbIds.length > 0 && h('button', {
                    type: 'button', className: 'weknora-dropdown-item',
                    onClick: () => setKbIdsText(''),
                  }, h('span', { style: { color: 'var(--wk-accent-text)' } }, t('kbSelectAll'))),
                  filteredPickerKbs.map(kb => {
                    const checked = selectedKbSet.has(kb.id);
                    return h('button', {
                      key: kb.id, type: 'button',
                      className: `weknora-dropdown-item${checked ? ' is-active' : ''}`,
                      onClick: () => toggleKb(kb.id),
                    },
                    h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 } }, kb.name || kb.id),
                    checked && h(WkIcon, { name: 'check', size: 14 }));
                  }),
                ),
              ),
            )
            : h('input', {
              className: 'weknora-input', type: 'text', value: kbIdsText,
              placeholder: 'kb-id-1, kb-id-2',
              onChange: e => setKbIdsText(e.target.value),
            }),
          h('span', { className: 'weknora-caption' }, t('fieldKbsHint')),
        ),
        h('div', { className: 'weknora-grid-2' },
          h('div', { className: 'weknora-field' },
            h('label', null, t('fieldChatMode')),
            h('select', {
              className: 'weknora-input',
              value: defaultChatMode,
              onChange: e => setDefaultChatMode(e.target.value === 'agent' ? 'agent' : 'knowledge'),
            },
            h('option', { value: 'knowledge' }, t('fieldChatModeRag')),
            h('option', { value: 'agent' }, t('fieldChatModeAgent'))),
          ),
          h('div', { className: 'weknora-field' },
            h('label', null, t('fieldDefaultAgent')),
            availableAgents.length > 0
              ? h('select', {
                className: 'weknora-input',
                value: defaultAgentId,
                onChange: e => setDefaultAgentId(e.target.value),
              },
              h('option', { value: '' }, '—'),
              ...availableAgents.map(agent => h('option', { key: agent.id, value: agent.id }, agent.name || agent.id)))
              : h('input', {
                className: 'weknora-input', type: 'text', value: defaultAgentId,
                placeholder: 'builtin-quick-answer',
                onChange: e => setDefaultAgentId(e.target.value),
              }),
            h('span', { className: 'weknora-caption' }, t('fieldDefaultAgentHint')),
          ),
        ),
        h('div', { className: 'weknora-set-switches', style: { borderTop: '1px solid var(--wk-border)', paddingTop: '4px' } },
          h('label', { className: 'weknora-set-switch-row' },
            h('span', { className: 'weknora-set-switch-meta' },
              h('span', { className: 'weknora-set-switch-title' }, t('fieldWebSearch')),
              h('span', { className: 'weknora-caption' }, t('setWebSearchHint')),
            ),
            h(SwitchControl, { checked: webSearchEnabled, onChange: setWebSearchEnabled }),
          ),
          h('label', { className: 'weknora-set-switch-row' },
            h('span', { className: 'weknora-set-switch-meta' },
              h('span', { className: 'weknora-set-switch-title' }, t('setAllowWriteSimple')),
              h('span', { className: 'weknora-caption' }, t('fieldAllowWriteHint')),
            ),
            h(SwitchControl, { checked: allowWrite, onChange: setAllowWrite }),
          ),
        ),
      ),

      activeTab === 'workbench' && h('section', { className: 'weknora-set-section' },
        h('div', { className: 'weknora-set-switches' },
          [
            ['createKb', 'wbActCreateKb'],
            ['addDoc', 'wbActAddDoc'],
            ['manageTags', 'wbActManageTags'],
            ['download', 'wbActDownload'],
            ['delete', 'wbActDelete'],
          ].map(([key, labelKey]) => h('label', { key, className: 'weknora-set-switch-row' },
            h('span', { className: 'weknora-set-switch-meta' },
              h('span', { className: 'weknora-set-switch-title' }, t(labelKey)),
            ),
            h(SwitchControl, {
              checked: Boolean(workbenchActions[key]),
              onChange: val => setWorkbenchActions(prev => ({ ...prev, [key]: val })),
            }),
          )),
        ),
        h('div', { className: 'weknora-field', style: { paddingTop: '6px', borderTop: '1px solid var(--wk-border)' } },
          h('label', null, t('wbNoticeField')),
          h('input', {
            className: 'weknora-input',
            type: 'text',
            maxLength: 300,
            value: workbenchNotice,
            placeholder: t('wbNoticePlaceholder'),
            onChange: e => setWorkbenchNotice(e.target.value),
          }),
        ),
      ),

      activeTab === 'advanced' && h('section', { className: 'weknora-set-section' },
        h('div', { className: 'weknora-grid-2' },
          h('div', { className: 'weknora-field' },
            h('label', null, t('fieldSearchCount')),
            h('input', { className: 'weknora-input', type: 'number', min: 1, max: 20, value: defaultSearchCount, onChange: e => setDefaultSearchCount(e.target.value) }),
          ),
          h('div', { className: 'weknora-field' },
            h('label', null, t('fieldReqTimeout')),
            h('input', { className: 'weknora-input', type: 'number', min: 1000, max: 120000, value: requestTimeoutMs, onChange: e => setRequestTimeoutMs(e.target.value) }),
          ),
          h('div', { className: 'weknora-field' },
            h('label', null, t('fieldChatTimeout')),
            h('input', { className: 'weknora-input', type: 'number', min: 5000, max: 900000, value: chatTimeoutMs, onChange: e => setChatTimeoutMs(e.target.value) }),
          ),
          h('div', { className: 'weknora-field' },
            h('label', null, t('fieldIdleTimeout')),
            h('input', { className: 'weknora-input', type: 'number', min: 5000, max: 300000, value: streamIdleTimeoutMs, onChange: e => setStreamIdleTimeoutMs(e.target.value) }),
          ),
        ),
        h('div', { className: 'weknora-field' },
          h('label', null, t('fieldStorageOrigins')),
          h('input', { className: 'weknora-input', type: 'text', value: storageOriginsText, placeholder: 'https://cdn.example.com', onChange: e => setStorageOriginsText(e.target.value) }),
        ),
      ),
    ),

    h('footer', { className: 'weknora-set-footer' },
      h('span', { className: statusMsg ? (statusMsg.ok ? 'weknora-ok' : 'weknora-error') : 'weknora-caption', style: { fontSize: '12.5px' }, role: 'status' },
        statusMsg ? statusMsg.text : (isDirty ? t('setUnsavedBadge') : '')),
      h('div', { className: 'weknora-row' },
        savedSnapshot && h('button', {
          type: 'button', className: 'weknora-button', disabled: saving || !isDirty,
          onClick: () => { applyLoaded(savedSnapshot); setApiKeyInput(''); setStatusMsg(null); },
        }, t('setResetChanges')),
        h('button', { type: 'button', className: 'weknora-button weknora-btn-primary', disabled: saving, onClick: () => handleSave(false) },
          saving ? t('btnSaving') : t('btnSave')),
      ),
    ),
  );
}
