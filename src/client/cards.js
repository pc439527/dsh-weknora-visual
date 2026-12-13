function PendingStatus({ t, labelKey = 'pending', hintKey }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const started = Date.now();
    const id = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);
  const elapsed = seconds >= 60
    ? `${Math.floor(seconds / 60)}m${seconds % 60}s`
    : `${seconds}s`;
  return h('div', { className: 'weknora-pending', role: 'status' },
    h('span', { className: 'weknora-spinner', 'aria-hidden': true }),
    h('span', null, t(labelKey)),
    h('span', { className: 'weknora-elapsed', 'aria-label': `${seconds} s` }, elapsed),
    hintKey && h('span', { className: 'weknora-caption' }, t(hintKey)),
  );
}

function CommandCard({ node, useInput, useSession, inputActions, t }) {
  const question = typeof node.args === 'string' ? node.args : '';
  const outcome = node.outcome;
  const result = useMemo(() => outcome?.kind === 'success' ? parseAskOutcome(outcome.text) : null,
    [outcome?.kind, outcome?.text]);
  const restoredDraft = result?.noMatch ? question : `${prefix} ${question}`;
  const restoreLabel = result?.noMatch ? 'regular' : outcome?.kind === 'error' ? 'retry' : 'restore';
  const inputState = useInput(value => value);
  const busy = useSession(sessionBusy);
  const draftEmpty = isWeKnoraComposerEmpty(inputState);
  const draftExists = !draftEmpty;
  const draftIsQuestion = inputState?.draft === restoredDraft;
  const [restored, setRestored] = useState(false);
  const [preview, setPreview] = useState(null);
  const [showSave, setShowSave] = useState(false);
  const [saveKbs, setSaveKbs] = useState([]);
  const [saveKbId, setSaveKbId] = useState('');
  const [saveTitle, setSaveTitle] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [savedTarget, setSavedTarget] = useState('');
  const [saveError, setSaveError] = useState('');
  const content = useMemo(() => result && renderMarkdown(result.answer, result.images, t, true), [result, t]);
  const canRestore = Boolean(computeWeKnoraInsertEdit(inputState, 'replace-empty', `${prefix} `, busy));
  function insertDraft(text) {
    if (!text) return;
    const edit = computeWeKnoraInsertEdit(inputState, 'replace-empty', text, busy);
    if (edit) {
      setRestored(Boolean(inputActions.insertText(edit.text, { start: edit.start, end: edit.end, draftRev: edit.draftRev })));
    }
  }
  function restore() {
    if (question.trim()) insertDraft(restoredDraft);
  }
  async function openSaveForm() {
    if (showSave) {
      setShowSave(false);
      return;
    }
    setSaveError('');
    setSaveTitle(question.trim().replace(/^--\S+(?:\s+\S+)?\s*/gu, '').slice(0, 60) || 'WeKnora 问答笔记');
    setShowSave(true);
    if (saveKbs.length === 0) {
      try {
        const res = await fetch('api/weknora-visual/mode?meta=1', { credentials: 'same-origin' });
        const data = await res.json();
        const list = Array.isArray(data?.knowledgeBases) ? data.knowledgeBases : [];
        setSaveKbs(list);
        const preferred = (data?.lastSaveKbId && list.some(k => k.id === data.lastSaveKbId))
          ? data.lastSaveKbId
          : (result?.knowledgeBases?.[0]?.id || list[0]?.id || '');
        setSaveKbId(preferred);
      } catch {
        // fallback to result KB if mode endpoint fails
        if (result?.knowledgeBases?.[0]?.id) setSaveKbId(result.knowledgeBases[0].id);
      }
    }
  }
  async function submitSaveNote() {
    if (!result?.answer || !saveKbId || savingNote) return;
    setSavingNote(true);
    setSaveError('');
    try {
      const md = question.trim() ? `# ${saveTitle.trim() || question.trim()}\n\n${result.answer}` : result.answer;
      const res = await fetch('api/weknora-visual/workbench', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save-manual',
          kbId: saveKbId,
          title: saveTitle.trim() || undefined,
          content: md,
        }),
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      const kbName = data.document?.knowledgeBase?.name
        || saveKbs.find(k => k.id === saveKbId)?.name
        || saveKbId;
      setSavedTarget(kbName);
      setShowSave(false);
    } catch (err) {
      setSaveError(err?.message || t('failed'));
    } finally {
      setSavingNote(false);
    }
  }
  const followUpDraft = result?.sessionId ? `${prefix} --session ${result.sessionId} ` : `${prefix} `;
  return h(ImageViewer.Provider, { value: setPreview }, h('article', { className: 'weknora-card' },
    h('div', { className: 'weknora-header' },
      h('strong', null, t('toggle')),
      result && h('span', { className: 'weknora-badge' }, result.mode === 'agent' ? t('modeAgent') : t('modeRag')),
      result?.webSearchEnabled && h('span', { className: 'weknora-badge weknora-badge-ok' }, t('webSearchBadge')),
      ...(result?.knowledgeBases ?? []).map(kb => h('span', { key: kb.id, className: 'weknora-badge' }, kb.name || kb.id)),
      ...(result?.tagIds ?? []).map(tag => h('span', { key: `tag-${tag}`, className: 'weknora-badge' }, `#${tag}`)),
    ),
    question && h('p', { className: 'weknora-question' }, question),
    !outcome && h(PendingStatus, { t, labelKey: 'pending', hintKey: 'pendingHint' }),
    outcome && !result && h('p', { className: 'weknora-error', role: 'alert' },
      outcome.kind === 'error' ? outcome.text || t('failed') : t('invalid')),
    result && h(Fragment, null,
      result.noMatch && h('p', { className: 'weknora-caption' }, t('noMatch')),
      content,
      result.references.length > 0 && h('details', null,
        h('summary', null, `${t('references')} (${result.references.length})`),
        h('ol', { className: 'weknora-ref-list' }, result.references.map((reference, index) => h('li', { key: index, className: 'weknora-ref-item' },
          h('div', { className: 'weknora-header' },
            h('strong', null, reference.title || t('source')),
            reference.knowledgeBaseName && h('span', { className: 'weknora-badge' }, reference.knowledgeBaseName),
            reference.title && h('button', {
              type: 'button',
              className: 'weknora-badge weknora-ref-link',
              title: t('wbJumpHint'),
              onClick: () => dispatchWorkbenchJump({ tab: 'docs', kbName: reference.knowledgeBaseName || '', keyword: reference.title }),
            }, '↗'),
          ),
          reference.excerpt && renderMarkdown(reference.excerpt, reference.images, t, true),
        ))),
      ),
      result.truncated && h('p', { className: 'weknora-caption' }, t('truncated')),
    ),
    outcome && h('footer', null,
      result && h('button', { type: 'button', className: 'weknora-button', disabled: !canRestore,
        onClick: () => insertDraft(followUpDraft) }, t('followUp')),
      result && h('button', { type: 'button', className: 'weknora-button', disabled: !canRestore,
        onClick: () => insertDraft(`${prefix} --new `) }, t('newSession')),
      result && !result.noMatch && h('button', { type: 'button', className: 'weknora-button',
        onClick: openSaveForm }, savedTarget ? `${t('savedToKb')} ${savedTarget}` : t('saveToKb')),
      question.trim() && h('button', { type: 'button', className: 'weknora-button', disabled: !canRestore,
        onClick: restore }, t(restoreLabel)),
      h('span', { className: 'weknora-caption', role: 'status' },
        restored && (draftIsQuestion || draftExists) ? t('restored') : draftExists ? t('draftInUse') : null),
    ),
    showSave && result && h('div', { className: 'weknora-inline-save' },
      h('div', { className: 'weknora-field' },
        h('span', { className: 'weknora-caption' }, t('saveTitleLabel')),
        h('input', {
          className: 'weknora-input',
          type: 'text',
          value: saveTitle,
          onChange: e => setSaveTitle(e.target.value),
        }),
      ),
      h('div', { className: 'weknora-field' },
        h('span', { className: 'weknora-caption' }, t('saveKbSelect')),
        h('select', {
          className: 'weknora-input',
          value: saveKbId,
          onChange: e => setSaveKbId(e.target.value),
        },
        saveKbs.map(kb => h('option', { key: kb.id, value: kb.id }, kb.name || kb.id))),
      ),
      saveError && h('p', { className: 'weknora-error' }, saveError),
      h('div', { className: 'weknora-actions' },
        h('button', {
          type: 'button',
          className: 'weknora-button weknora-button-primary',
          disabled: savingNote || !saveKbId,
          onClick: submitSaveNote,
        }, savingNote ? t('savingToKb') : t('saveConfirm')),
        h('button', {
          type: 'button',
          className: 'weknora-button',
          disabled: savingNote,
          onClick: () => setShowSave(false),
        }, t('wbCancel')),
      ),
    ),
    preview && h(ImageDialog, { preview, dismiss: setPreview, t }),
  ));
}

function SearchCard({ node, t }) {
  const query = typeof node.args === 'string' ? node.args : '';
  const outcome = node.outcome;
  const [preview, setPreview] = useState(null);
  const data = useMemo(() => {
    if (outcome?.kind !== 'success') return null;
    const parsed = parseJsonOutcome(outcome.text);
    if (parsed?.version !== 1 || parsed?.kind !== 'search' || !Array.isArray(parsed.results)) return null;
    return {
      query: parsed.query || query,
      knowledgeBases: Array.isArray(parsed.knowledgeBases) ? parsed.knowledgeBases : [],
      results: parsed.results.map(item => ({
        title: cleanCitationMarkup(item?.title || ''),
        excerpt: cleanCitationMarkup(item?.excerpt || ''),
        score: typeof item?.score === 'number' ? item.score : undefined,
        knowledgeBaseName: item?.knowledgeBaseName || item?.knowledgeBaseId || '',
        images: imageList(item?.images, new Set(), new Set()),
      })),
    };
  }, [outcome?.kind, outcome?.text, query]);

  return h(ImageViewer.Provider, { value: setPreview }, h('article', { className: 'weknora-card' },
    h('div', { className: 'weknora-header' },
      h('strong', null, t('searchTitle')),
      data && h('span', { className: 'weknora-badge' }, `${data.results.length} ${t('hits')}`),
      ...(data?.knowledgeBases ?? []).map(kb => h('span', { key: kb.id, className: 'weknora-badge' }, kb.name || kb.id)),
    ),
    query && h('p', { className: 'weknora-question' }, query),
    !outcome && h(PendingStatus, { t, labelKey: 'pendingSearch' }),
    outcome && !data && h('p', { className: 'weknora-error', role: 'alert' },
      outcome.kind === 'error' ? outcome.text || t('failed') : t('invalid')),
    data && data.results.length === 0 && h('p', { className: 'weknora-caption' }, t('searchEmpty')),
    data && data.results.length > 0 && h('div', { className: 'weknora-chunk-list' },
      data.results.map((item, idx) => h('section', { key: idx, className: 'weknora-chunk' },
        h('div', { className: 'weknora-header' },
          h('strong', null, `${idx + 1}. ${item.title || t('source')}`),
          item.knowledgeBaseName && h('span', { className: 'weknora-badge' }, item.knowledgeBaseName),
          item.score !== undefined && h('span', { className: 'weknora-badge' }, `${t('score')} ${(item.score * 100).toFixed(1)}%`),
        ),
        renderMarkdown(item.excerpt, item.images, t, true),
      )),
    ),
    preview && h(ImageDialog, { preview, dismiss: setPreview, t }),
  ));
}

function KbsCard({ node, useInput, useSession, inputActions, t }) {
  const outcome = node.outcome;
  const inputState = useInput(value => value);
  const busy = useSession(sessionBusy);
  const draftEmpty = isWeKnoraComposerEmpty(inputState);
  const draftExists = !draftEmpty;
  const [inserted, setInserted] = useState(false);
  const data = useMemo(() => {
    if (outcome?.kind !== 'success') return null;
    const parsed = parseJsonOutcome(outcome.text);
    if (parsed?.version !== 1 || parsed?.kind !== 'kbs' || !Array.isArray(parsed.knowledgeBases)) return null;
    return parsed;
  }, [outcome?.kind, outcome?.text]);

  const canInsert = Boolean(computeWeKnoraInsertEdit(inputState, 'replace-empty', `${prefix} `, busy));
  function insertCommand(cmd) {
    const edit = computeWeKnoraInsertEdit(inputState, 'replace-empty', cmd, busy);
    if (!edit) return;
    setInserted(Boolean(inputActions.insertText(edit.text, { start: edit.start, end: edit.end, draftRev: edit.draftRev })));
  }

  return h('article', { className: 'weknora-card' },
    h('div', { className: 'weknora-header' },
      h('strong', null, t('kbsTitle')),
      data && h('span', { className: 'weknora-badge' }, `${data.knowledgeBases.length}`),
    ),
    !outcome && h(PendingStatus, { t, labelKey: 'pendingKbs' }),
    outcome && !data && h('p', { className: 'weknora-error', role: 'alert' },
      outcome.kind === 'error' ? outcome.text || t('failed') : t('invalid')),
    data && data.knowledgeBases.length === 0 && h('p', { className: 'weknora-caption' }, t('kbsEmpty')),
    data && data.knowledgeBases.length > 0 && h(Fragment, null,
      h('div', { className: 'weknora-table-wrap' },
        h('table', { className: 'weknora-table' },
          h('thead', null, h('tr', null,
            h('th', null, t('kbName')),
            h('th', null, t('kbId')),
            h('th', null, t('kbType')),
            h('th', null, t('kbScope')),
            h('th', null, ''),
          )),
          h('tbody', null, data.knowledgeBases.map(kb => h('tr', { key: kb.id },
            h('td', null,
              h('strong', null, kb.name),
              kb.description && h('div', { className: 'weknora-caption' }, kb.description),
            ),
            h('td', null, h('code', null, kb.id)),
            h('td', null, kb.type || '—'),
            h('td', null, h('span', { className: `weknora-badge ${kb.selected ? 'weknora-badge-ok' : ''}` },
              kb.selected ? t('kbActive') : t('kbFiltered'))),
            h('td', null, h('div', { className: 'weknora-actions' },
              h('button', {
                type: 'button', className: 'weknora-button weknora-button-sm', disabled: !canInsert,
                onClick: () => insertCommand(`/weknora --kb ${kb.id} `),
              }, t('kbAskAction')),
              h('button', {
                type: 'button', className: 'weknora-button weknora-button-sm', disabled: !canInsert,
                onClick: () => insertCommand(`/weknora-search --kb ${kb.id} `),
              }, t('kbSearchAction')),
              h('button', {
                type: 'button', className: 'weknora-button weknora-button-sm', disabled: !canInsert,
                onClick: () => insertCommand(`/weknora-docs --kb ${kb.id}`),
              }, t('kbDocsAction')),
            )),
          ))),
        ),
      ),
      h('p', { className: 'weknora-caption' },
        inserted ? t('restored') : draftExists ? `${t('kbHint')} (${t('draftInUse')})` : t('kbHint')),
    ),
  );
}

function DocsCard({ node, useInput, useSession, inputActions, t }) {
  const outcome = node.outcome;
  const inputState = useInput(value => value);
  const busy = useSession(sessionBusy);
  const [inserted, setInserted] = useState(false);
  const data = useMemo(() => {
    if (outcome?.kind !== 'success') return null;
    const parsed = parseJsonOutcome(outcome.text);
    if (parsed?.version !== 1 || parsed?.kind !== 'docs' || !Array.isArray(parsed.documents)) return null;
    return parsed;
  }, [outcome?.kind, outcome?.text]);

  const canInsert = Boolean(computeWeKnoraInsertEdit(inputState, 'replace-empty', `${prefix} `, busy));
  function insertCommand(cmd) {
    const edit = computeWeKnoraInsertEdit(inputState, 'replace-empty', cmd, busy);
    if (!edit) return;
    setInserted(Boolean(inputActions.insertText(edit.text, { start: edit.start, end: edit.end, draftRev: edit.draftRev })));
  }
  function statusClass(status) {
    if (status === 'completed' || status === 'enabled') return 'weknora-badge weknora-badge-ok';
    if (status === 'failed' || status === 'error') return 'weknora-badge weknora-badge-err';
    return 'weknora-badge';
  }

  return h('article', { className: 'weknora-card' },
    h('div', { className: 'weknora-header' },
      h('strong', null, data?.isFaq ? t('docsFaqTitle') : t('docsTitle')),
      data?.knowledgeBase && h('span', { className: 'weknora-badge' }, data.knowledgeBase.name || data.knowledgeBase.id),
      data && h('span', { className: 'weknora-badge' }, `${data.total ?? data.documents.length}`),
    ),
    !outcome && h(PendingStatus, { t, labelKey: 'pendingDocs' }),
    outcome && !data && h('p', { className: 'weknora-error', role: 'alert' },
      outcome.kind === 'error' ? outcome.text || t('failed') : t('invalid')),
    data && data.documents.length === 0 && h('p', { className: 'weknora-caption' }, t('docsEmpty')),
    data && data.documents.length > 0 && h(Fragment, null,
      h('div', { className: 'weknora-table-wrap' },
        h('table', { className: 'weknora-table' },
          h('thead', null, h('tr', null,
            h('th', null, t('docTitle')),
            h('th', null, t('docType')),
            h('th', null, t('docStatus')),
            h('th', null, t('docChunks')),
            h('th', null, ''),
          )),
          h('tbody', null, data.documents.map((doc, idx) => h('tr', { key: doc.id || idx },
            h('td', null,
              h('strong', null, doc.title || t('source')),
              doc.id && h('div', { className: 'weknora-caption' }, h('code', null, doc.id)),
            ),
            h('td', null, doc.type || '—'),
            h('td', null, h('span', { className: statusClass(doc.parseStatus) }, doc.parseStatus || '—')),
            h('td', null, doc.chunkCount !== undefined ? String(doc.chunkCount) : '—'),
            h('td', null, h('button', {
              type: 'button', className: 'weknora-button weknora-button-sm', disabled: !canInsert,
              onClick: () => insertCommand(`/weknora-search --kb ${data.knowledgeBase?.id || ''} ${doc.title || ''}`),
            }, t('docSearchAction'))),
          ))),
        ),
      ),
      inserted && h('p', { className: 'weknora-caption', role: 'status' }, t('restored')),
    ),
  );
}

function SaveCard({ node, useInput, useSession, inputActions, t }) {
  const outcome = node.outcome;
  const inputState = useInput(value => value);
  const busy = useSession(sessionBusy);
  const [inserted, setInserted] = useState(false);
  const data = useMemo(() => {
    if (outcome?.kind !== 'success') return null;
    const parsed = parseJsonOutcome(outcome.text);
    if (parsed?.version !== 1 || parsed?.kind !== 'save') return null;
    return parsed;
  }, [outcome?.kind, outcome?.text]);

  const canInsert = Boolean(computeWeKnoraInsertEdit(inputState, 'replace-empty', `${prefix} `, busy));
  function insertVerify() {
    if (!data) return;
    const kbId = data.knowledgeBase?.id ? `--kb ${data.knowledgeBase.id} ` : '';
    const edit = computeWeKnoraInsertEdit(inputState, 'replace-empty', `/weknora-search ${kbId}${data.title || ''}`, busy);
    if (!edit) return;
    setInserted(Boolean(inputActions.insertText(edit.text, { start: edit.start, end: edit.end, draftRev: edit.draftRev })));
  }

  return h('article', { className: 'weknora-card' },
    h('div', { className: 'weknora-header' },
      h('strong', null, t('saveTitle')),
      data && h('span', { className: 'weknora-badge weknora-badge-ok' },
        data.type === 'url' ? t('saveTypeUrl') : t('saveTypeManual')),
      data?.knowledgeBase && h('span', { className: 'weknora-badge' }, data.knowledgeBase.name || data.knowledgeBase.id),
    ),
    !outcome && h(PendingStatus, { t, labelKey: 'pendingSave' }),
    outcome && !data && h('p', { className: 'weknora-error', role: 'alert' },
      outcome.kind === 'error' ? outcome.text || t('failed') : t('invalid')),
    data && h(Fragment, null,
      h('dl', { className: 'weknora-kv' },
        h('dt', null, t('docTitle')),
        h('dd', null, data.title || '—'),
        data.url && h(Fragment, null,
          h('dt', null, 'URL'),
          h('dd', null, data.url),
        ),
        h('dt', null, t('saveKb')),
        h('dd', null, data.knowledgeBase?.name || data.knowledgeBase?.id || '—'),
        h('dt', null, t('saveId')),
        h('dd', null, h('code', null, data.id || '—')),
        h('dt', null, t('saveStatus')),
        h('dd', null, h('span', { className: 'weknora-badge' }, data.parseStatus || 'processing')),
      ),
      h('footer', null,
        h('button', { type: 'button', className: 'weknora-button', disabled: !canInsert, onClick: insertVerify }, t('saveSearchAction')),
        inserted && h('span', { className: 'weknora-caption', role: 'status' }, t('restored')),
      ),
    ),
  );
}

function StatusCard({ node, t }) {
  const outcome = node.outcome;
  const data = useMemo(() => {
    if (outcome?.kind !== 'success') return null;
    const parsed = parseJsonOutcome(outcome.text);
    if (parsed?.version !== 1 || parsed?.kind !== 'status') return null;
    return parsed;
  }, [outcome?.kind, outcome?.text]);

  const authText = data?.authSource === 'config'
    ? t('authConfig')
    : data?.authSource === 'none'
      ? t('authNone')
      : (data?.authSource || t('authNone'));

  return h('article', { className: 'weknora-card' },
    h('div', { className: 'weknora-header' },
      h('strong', null, t('statusTitle')),
      data && h('span', { className: `weknora-badge ${data.ok ? 'weknora-badge-ok' : 'weknora-badge-err'}` },
        data.ok ? t('statusOk') : t('statusErr')),
    ),
    !outcome && h(PendingStatus, { t, labelKey: 'pendingStatus' }),
    outcome && !data && h('p', { className: 'weknora-error', role: 'alert' },
      outcome.kind === 'error' ? outcome.text || t('failed') : t('invalid')),
    data && h(Fragment, null,
      h('dl', { className: 'weknora-kv' },
        h('dt', null, t('statusUrl')),
        h('dd', null, data.baseUrl || '—'),
        h('dt', null, t('statusAuth')),
        h('dd', null, authText),
        data.ok && h(Fragment, null,
          h('dt', null, t('statusLatency')),
          h('dd', null, `${data.latencyMs ?? 0} ms`),
          h('dt', null, t('statusKbs')),
          h('dd', null, `${data.accessibleKbCount ?? 0}`),
          typeof data.agentCount === 'number' && data.agentCount > 0 && h(Fragment, null,
            h('dt', null, t('statusAgents')),
            h('dd', null, `${data.agentCount}`),
          ),
          data.defaultChatMode && h(Fragment, null,
            h('dt', null, t('statusMode')),
            h('dd', null, data.defaultChatMode === 'agent' ? t('modeAgent') : t('modeRag')),
          ),
          typeof data.allowWrite === 'boolean' && h(Fragment, null,
            h('dt', null, t('statusWrite')),
            h('dd', null, h('span', { className: `weknora-badge ${data.allowWrite ? 'weknora-badge-ok' : ''}` },
              data.allowWrite ? t('statusWriteOn') : t('statusWriteOff'))),
          ),
          data.capabilities?.version && h(Fragment, null,
            h('dt', null, t('statusVersion')),
            h('dd', null, data.capabilities.version),
          ),
          data.capabilities && h(Fragment, null,
            h('dt', null, t('statusCapabilities')),
            h('dd', null, h('div', { className: 'weknora-actions' },
              data.capabilities.vlm && h('span', { className: 'weknora-badge weknora-badge-ok' }, 'VLM'),
              data.capabilities.agent && h('span', { className: 'weknora-badge weknora-badge-ok' }, 'Agent'),
              data.capabilities.webSearch && h('span', { className: 'weknora-badge weknora-badge-ok' }, 'WebSearch'),
              data.capabilities.faq && h('span', { className: 'weknora-badge weknora-badge-ok' }, 'FAQ'),
            )),
          ),
        ),
      ),
      !data.ok && h('p', { className: 'weknora-error', role: 'alert' }, data.error || t('failed')),
      !data.ok && h('p', { className: 'weknora-caption' }, t('statusSetupHint')),
    ),
  );
}
