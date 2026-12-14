function KnowledgeWorkbench({ t }) {
  const [wbTab, setWbTab] = useState('docs'); // 'docs' | 'wiki' | 'graph'
  const [wikiTargetSlug, setWikiTargetSlug] = useState('index');
  const [graphFocusQuery, setGraphFocusQuery] = useState('');
  const [kbs, setKbs] = useState([]);
  const [selectedKbId, setSelectedKbId] = useState('');
  const [docs, setDocs] = useState([]);
  const [total, setTotal] = useState(0);
  const [docsPage, setDocsPage] = useState(1);
  const DOCS_PAGE_SIZE = 30;
  const [isFaq, setIsFaq] = useState(false);
  const [tags, setTags] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [selectedTagId, setSelectedTagId] = useState('');
  const [extFilter, setExtFilter] = useState('all'); // 'all' | 'pdf' | 'doc' | 'xls' | 'html' | 'md'
  const [sortBy, setSortBy] = useState('time'); // 'time' | 'size' | 'name'
  const [sortDir, setSortDir] = useState('desc'); // 'asc' | 'desc'
  const [selectedDocIds, setSelectedDocIds] = useState(() => new Set());
  const [batchTagId, setBatchTagId] = useState('');
  const [loadingKbs, setLoadingKbs] = useState(true);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  // RAG retrieval test drawer
  const [showRagSearch, setShowRagSearch] = useState(false);
  const [ragQuery, setRagQuery] = useState('');
  const [ragResults, setRagResults] = useState([]);
  const [ragLoading, setRagLoading] = useState(false);
  const [ragSearched, setRagSearched] = useState(false);

  // Chunks search filter
  const [chunkFilter, setChunkFilter] = useState('');
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);

  // Modals / panels
  const [showAddDoc, setShowAddDoc] = useState(false);
  const [addTab, setAddTab] = useState('upload'); // 'upload' | 'url' | 'note'
  const [showNewKb, setShowNewKb] = useState(false);
  const [showTagMgr, setShowTagMgr] = useState(false);
  const [showFaqForm, setShowFaqForm] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState('');
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');
  const [faqSimilar, setFaqSimilar] = useState('');
  const [newTagName, setNewTagName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [wbActions, setWbActions] = useState({ ...DEFAULT_WORKBENCH_ACTIONS });
  const [wbNotice, setWbNotice] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [listWidth, setListWidth] = useState(304);
  const [resizingList, setResizingList] = useState(false);
  const [kbMenuOpen, setKbMenuOpen] = useState(false);
  const [kbMenuQuery, setKbMenuQuery] = useState('');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'processing' | 'failed'
  const [batchMode, setBatchMode] = useState(false);
  const kbMenuRef = useRef(null);
  const filterMenuRef = useRef(null);
  const moreMenuRef = useRef(null);
  useDismiss(kbMenuRef, kbMenuOpen, () => setKbMenuOpen(false));
  useDismiss(filterMenuRef, filterMenuOpen, () => setFilterMenuOpen(false));
  useDismiss(moreMenuRef, moreMenuOpen, () => setMoreMenuOpen(false));

  // Form states
  const [newKbName, setNewKbName] = useState('');
  const [newKbDesc, setNewKbDesc] = useState('');
  const [newKbType, setNewKbType] = useState('document');
  const [urlInput, setUrlInput] = useState('');
  const [urlTitle, setUrlTitle] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [uploadTagId, setUploadTagId] = useState('');
  const fileInputRef = useRef(null);

  // Document preview / chunks state
  const [chunksDoc, setChunksDoc] = useState(null);
  const [chunks, setChunks] = useState([]);
  const [chunksTotal, setChunksTotal] = useState(0);
  const [chunksPage, setChunksPage] = useState(1);
  const [previewMode, setPreviewMode] = useState('origin'); // 'origin' | 'chunks' | 'info'
  const [loadingChunks, setLoadingChunks] = useState(false);
  const [originPreview, setOriginPreview] = useState({ docId: '', kind: 'markdown', html: '', pdfUrl: '', sheets: [], loading: false, fallback: false });
  const [previewImage, setPreviewImage] = useState(null);

  // Load rich original preview for HTML / PDF / XLSX documents
  useEffect(() => {
    let alive = true;
    setActiveSheetIdx(0);
    setChunkFilter('');
    if (!chunksDoc || isFaq || chunksDoc.type === 'faq' || chunksDoc.type === 'url') {
      setOriginPreview({ docId: chunksDoc?.id || '', kind: 'markdown', html: '', pdfUrl: '', sheets: [], loading: false, fallback: false });
      return () => {};
    }
    const ext = getDocExt(chunksDoc);
    if (ext === 'pdf') {
      const displayName = chunksDoc.fileName || chunksDoc.title || 'document.pdf';
      const qs = new URLSearchParams({
        action: 'download',
        inline: '1',
        knowledgeId: chunksDoc.id,
        fileName: displayName,
      });
      setOriginPreview({
        docId: chunksDoc.id,
        kind: 'pdf',
        html: '',
        pdfUrl: `api/weknora-visual/workbench?${qs}#navpanes=0`,
        sheets: [],
        loading: false,
        fallback: false,
      });
      return () => {};
    }
    if (ext === 'xlsx') {
      setOriginPreview({ docId: chunksDoc.id, kind: 'xlsx', html: '', pdfUrl: '', sheets: [], loading: true, fallback: false });
      fetch(`api/weknora-visual/workbench?action=xlsx-preview&knowledgeId=${encodeURIComponent(chunksDoc.id)}`, { credentials: 'same-origin' })
        .then(r => r.json())
        .then(data => {
          if (!alive) return;
          if (data?.ok && Array.isArray(data.sheets) && data.sheets.length > 0) {
            setOriginPreview({ docId: chunksDoc.id, kind: 'xlsx', html: '', pdfUrl: '', sheets: data.sheets, loading: false, fallback: false });
          } else {
            setOriginPreview({ docId: chunksDoc.id, kind: 'markdown', html: '', pdfUrl: '', sheets: [], loading: false, fallback: true });
          }
        })
        .catch(() => {
          if (alive) setOriginPreview({ docId: chunksDoc.id, kind: 'markdown', html: '', pdfUrl: '', sheets: [], loading: false, fallback: true });
        });
      return () => { alive = false; };
    }
    if (ext !== 'html' && ext !== 'htm') {
      setOriginPreview({ docId: chunksDoc.id, kind: 'markdown', html: '', pdfUrl: '', sheets: [], loading: false, fallback: false });
      return () => {};
    }
    setOriginPreview({ docId: chunksDoc.id, kind: 'html', html: '', pdfUrl: '', sheets: [], loading: true, fallback: false });
    fetch(`api/weknora-visual/workbench?action=download&knowledgeId=${encodeURIComponent(chunksDoc.id)}`, { credentials: 'same-origin' })
      .then(async res => {
        if (!res.ok) throw new Error('download failed');
        const html = await res.text();
        if (!alive) return;
        setOriginPreview({ docId: chunksDoc.id, kind: 'html', html, pdfUrl: '', sheets: [], loading: false, fallback: false });
      })
      .catch(() => {
        if (alive) setOriginPreview({ docId: chunksDoc.id, kind: 'markdown', html: '', pdfUrl: '', sheets: [], loading: false, fallback: true });
      });
    return () => { alive = false; };
  }, [chunksDoc?.id, isFaq]);

  function startResizeList(e) {
    e.preventDefault();
    const startX = e.clientX;
    const startW = listWidth;
    setResizingList(true);
    const onMove = (ev) => {
      setListWidth(Math.max(220, Math.min(480, startW + (ev.clientX - startX))));
    };
    const onUp = () => {
      setResizingList(false);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  const tagMap = useMemo(() => new Map(tags.map(tag => [tag.id, tag.name])), [tags]);
  const activeKb = useMemo(() => kbs.find(kb => kb.id === selectedKbId) || kbs[0] || null, [kbs, selectedKbId]);

  async function loadKbs(preferredId) {
    setLoadingKbs(true);
    setErrorMsg('');
    try {
      const res = await fetch('api/weknora-visual/workbench?action=kbs', { credentials: 'same-origin' });
      const data = await res.json();
      if (!data?.ok) {
        setErrorMsg(data?.error || t('wbNotConfigured'));
        setKbs([]);
        return;
      }
      const list = Array.isArray(data.knowledgeBases) ? data.knowledgeBases : [];
      setKbs(list);
      if (data.workbenchActions && typeof data.workbenchActions === 'object') {
        setWbActions({ ...DEFAULT_WORKBENCH_ACTIONS, ...data.workbenchActions });
      }
      if (typeof data.workbenchNotice === 'string') {
        setWbNotice(data.workbenchNotice);
      }
      if (list.length > 0) {
        const nextId = preferredId && list.some(k => k.id === preferredId)
          ? preferredId
          : (selectedKbId && list.some(k => k.id === selectedKbId) ? selectedKbId : list[0].id);
        setSelectedKbId(nextId);
      } else {
        setSelectedKbId('');
        if (data.tenantPolicy?.active && !data.tenantPolicy?.isAdmin) {
          setErrorMsg(t('wbNoTenantKb'));
        }
      }
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    } finally {
      setLoadingKbs(false);
    }
  }

  async function loadDocs(kbId, kw = keyword, tg = selectedTagId, page = docsPage, { silent = false } = {}) {
    if (!kbId) {
      setDocs([]);
      setTotal(0);
      return;
    }
    if (!silent) {
      setLoadingDocs(true);
      setErrorMsg('');
    }
    try {
      const params = new URLSearchParams({
        action: 'docs',
        kbId,
        page: String(page),
        pageSize: String(DOCS_PAGE_SIZE),
      });
      if (kw.trim()) params.set('keyword', kw.trim());
      if (tg) params.set('tagId', tg);
      const res = await fetch(`api/weknora-visual/workbench?${params}`, { credentials: 'same-origin' });
      const data = await res.json();
      if (!data?.ok) {
        if (!silent) setErrorMsg(data?.error || t('failed'));
        return;
      }
      const list = Array.isArray(data.documents) ? data.documents : [];
      setDocs(list);
      setTotal(typeof data.total === 'number' ? data.total : list.length);
      setIsFaq(Boolean(data.isFaq));
      setTags(Array.isArray(data.tags) ? data.tags : []);
      if (!silent) {
        setSelectedDocIds(new Set());
        if (page === 1 && list.length > 0) {
          handleViewChunks(list[0], 1);
        } else if (list.length === 0) {
          setChunksDoc(null);
          setChunks([]);
          setChunksTotal(0);
        }
      }
    } catch (err) {
      if (!silent) setErrorMsg(err?.message || t('failed'));
    } finally {
      if (!silent) setLoadingDocs(false);
    }
  }

  const hasProcessingDocs = useMemo(() => (
    !isFaq && docs.some(d => d.parseStatus && !['completed', 'enabled', 'failed', 'error', 'disabled'].includes(d.parseStatus))
  ), [docs, isFaq]);

  useEffect(() => { loadKbs(); }, []);
  useEffect(() => {
    if (selectedKbId) {
      setChunksDoc(null);
      setDocsPage(1);
      loadDocs(selectedKbId, keyword, selectedTagId, 1);
    }
  }, [selectedKbId, selectedTagId]);

  useEffect(() => {
    if (wbTab !== 'docs' || !selectedKbId || !hasProcessingDocs) return;
    const timer = setInterval(() => {
      loadDocs(selectedKbId, keyword, selectedTagId, docsPage, { silent: true });
    }, 4000);
    return () => clearInterval(timer);
  }, [wbTab, selectedKbId, hasProcessingDocs, keyword, selectedTagId, docsPage]);

  useEffect(() => {
    function applyJump(detail) {
      if (!detail || typeof detail !== 'object') return;
      if (detail.kbId && kbs.some(k => k.id === detail.kbId)) {
        setSelectedKbId(detail.kbId);
      } else if (detail.kbName) {
        const matched = kbs.find(k => (k.name || '').toLowerCase() === String(detail.kbName).toLowerCase());
        if (matched) setSelectedKbId(matched.id);
      }
      if (detail.tab === 'wiki') {
        if (detail.slug) setWikiTargetSlug(detail.slug);
        setWbTab('wiki');
      } else if (detail.tab === 'graph') {
        setWbTab('graph');
      } else {
        setWbTab('docs');
        if (typeof detail.keyword === 'string') {
          setKeyword(detail.keyword);
          if (selectedKbId) loadDocs(selectedKbId, detail.keyword, selectedTagId, 1);
        }
      }
    }
    if (typeof window !== 'undefined' && window.__weknoraPendingTarget && kbs.length > 0) {
      const pending = window.__weknoraPendingTarget;
      window.__weknoraPendingTarget = null;
      applyJump(pending);
    }
    const onJump = (event) => applyJump(event?.detail);
    window.addEventListener('weknora:open-workbench', onJump);
    return () => window.removeEventListener('weknora:open-workbench', onJump);
  }, [kbs, selectedKbId, selectedTagId]);

  function buildAskPrompt(topicTitle, extraContext = '') {
    const kbLabel = activeKb?.name || activeKb?.id || '';
    const kbPart = kbLabel ? `--kb "${kbLabel.replace(/"/g, '\\"')}" ` : '';
    if (extraContext) {
      return `/weknora ${kbPart}参考《${topicTitle}》片段：\n> ${extraContext.slice(0, 180).replace(/\n+/g, ' ')}\n请结合知识库进一步解释：`;
    }
    return `/weknora ${kbPart}关于《${topicTitle}》，请帮我总结关键内容：`;
  }

  async function handleCopyAskPrompt(topicTitle, extraContext = '') {
    const prompt = buildAskPrompt(topicTitle, extraContext);
    await copyTextToClipboard(prompt);
    setToastMsg(t('wbAskCopied'));
  }

  async function handleAskInChat(topicTitle, extraContext = '') {
    const prompt = buildAskPrompt(topicTitle, extraContext);
    const res = await dispatchAskInChat(prompt);
    setToastMsg(res.inserted ? t('wbAskInserted') : t('wbAskCopied'));
  }

  async function handleRunRagSearch() {
    if (!ragQuery.trim() || !selectedKbId) return;
    setRagLoading(true);
    setRagSearched(true);
    setErrorMsg('');
    try {
      const qs = new URLSearchParams({ action: 'search', kbId: selectedKbId, query: ragQuery.trim(), matchCount: '8' });
      const res = await fetch(`api/weknora-visual/workbench?${qs}`, { credentials: 'same-origin' });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      setRagResults(Array.isArray(data.results) ? data.results : []);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
      setRagResults([]);
    } finally {
      setRagLoading(false);
    }
  }

  async function handleSingleAssignTag(docId, targetTagId) {
    if (!docId) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('api/weknora-visual/workbench', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'assign-tag', knowledgeIds: [docId], tagId: targetTagId || '' }),
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      setChunksDoc(prev => (prev && prev.id === docId ? { ...prev, tagId: targetTagId || '' } : prev));
      await loadDocs(selectedKbId, keyword, selectedTagId, docsPage, { silent: true });
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    } finally {
      setSubmitting(false);
    }
  }

  function handleLocateInGraph(query) {
    setGraphFocusQuery(query || '');
    setWbTab('graph');
  }

  async function handleCreateTag() {
    if (!newTagName.trim() || !selectedKbId) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('api/weknora-visual/workbench', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create-tag', kbId: selectedKbId, name: newTagName.trim() }),
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      setNewTagName('');
      await loadDocs(selectedKbId, keyword, selectedTagId, docsPage);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRenameTag(tag) {
    const nextName = typeof window !== 'undefined' ? window.prompt(t('wbTagRename'), tag.name) : null;
    if (!nextName || !nextName.trim() || nextName.trim() === tag.name) return;
    setErrorMsg('');
    try {
      const res = await fetch('api/weknora-visual/workbench', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update-tag', kbId: selectedKbId, tagId: tag.id, name: nextName.trim() }),
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      await loadDocs(selectedKbId, keyword, selectedTagId, docsPage);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    }
  }

  async function handleDeleteTag(tag) {
    if (typeof window !== 'undefined' && !window.confirm(`${t('wbTagDeleteConfirm')}\n\n${tag.name}`)) return;
    setErrorMsg('');
    try {
      const res = await fetch('api/weknora-visual/workbench', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-tag', kbId: selectedKbId, tagId: tag.id }),
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      if (selectedTagId === tag.id) setSelectedTagId('');
      await loadDocs(selectedKbId, keyword, selectedTagId === tag.id ? '' : selectedTagId, docsPage);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    }
  }

  async function handleBatchAssignTag(targetTagId) {
    const ids = [...selectedDocIds];
    if (!ids.length) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('api/weknora-visual/workbench', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'assign-tag', knowledgeIds: ids, tagId: targetTagId || '' }),
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      setSelectedDocIds(new Set());
      await loadDocs(selectedKbId, keyword, selectedTagId, docsPage);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleBatchDeleteDocs() {
    const ids = [...selectedDocIds];
    if (!ids.length) return;
    if (typeof window !== 'undefined' && !window.confirm(`${t('wbBatchDeleteConfirm')} (${ids.length})`)) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('api/weknora-visual/workbench', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'batch-delete-docs', knowledgeIds: ids }),
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      if (chunksDoc && ids.includes(chunksDoc.id)) setChunksDoc(null);
      setSelectedDocIds(new Set());
      await loadDocs(selectedKbId, keyword, selectedTagId, docsPage);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveFaq() {
    if (!faqQuestion.trim() || !faqAnswer.trim() || !selectedKbId) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const similarQuestions = faqSimilar.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      const payload = editingFaqId
        ? { action: 'update-faq', kbId: selectedKbId, entryId: editingFaqId, question: faqQuestion.trim(), answer: faqAnswer.trim(), similarQuestions }
        : { action: 'create-faq', kbId: selectedKbId, question: faqQuestion.trim(), answer: faqAnswer.trim(), similarQuestions };
      const res = await fetch('api/weknora-visual/workbench', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      setShowFaqForm(false);
      setEditingFaqId('');
      setFaqQuestion('');
      setFaqAnswer('');
      setFaqSimilar('');
      await loadDocs(selectedKbId, keyword, selectedTagId, docsPage);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteFaq(doc) {
    if (!doc?.id || !selectedKbId) return;
    if (typeof window !== 'undefined' && !window.confirm(`${t('wbFaqDeleteConfirm')}\n\n${doc.title || doc.id}`)) return;
    setErrorMsg('');
    try {
      const res = await fetch('api/weknora-visual/workbench', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-faq', kbId: selectedKbId, entryId: doc.id }),
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      if (chunksDoc?.id === doc.id) setChunksDoc(null);
      await loadDocs(selectedKbId, keyword, selectedTagId, docsPage);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    }
  }

  async function handleUploadFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length || !selectedKbId) return;
    setSubmitting(true);
    setErrorMsg('');
    setToastMsg('');
    let uploadedCount = 0;
    try {
      for (const file of files) {
        const form = new FormData();
        form.append('kbId', selectedKbId);
        form.append('file', file, file.name);
        if (uploadTagId) form.append('tagId', uploadTagId);
        const res = await fetch('api/weknora-visual/workbench?action=upload', {
          method: 'POST',
          credentials: 'same-origin',
          body: form,
        });
        const data = await res.json();
        if (!data?.ok) throw new Error(data?.error || `Failed to upload ${file.name}`);
        uploadedCount++;
      }
      setToastMsg(`${t('wbUploadDone')} (${uploadedCount})`);
      setShowAddDoc(false);
      await loadDocs(selectedKbId, keyword, selectedTagId);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    } finally {
      setSubmitting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleCreateKb() {
    if (!newKbName.trim()) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('api/weknora-visual/workbench', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-kb',
          name: newKbName.trim(),
          description: newKbDesc.trim(),
          type: newKbType,
        }),
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      setNewKbName('');
      setNewKbDesc('');
      setShowNewKb(false);
      await loadKbs(data.knowledgeBase?.id);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleImportUrl() {
    if (!urlInput.trim() || !selectedKbId) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('api/weknora-visual/workbench', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'import-url',
          kbId: selectedKbId,
          url: urlInput.trim(),
          title: urlTitle.trim() || undefined,
          tagIds: uploadTagId ? [uploadTagId] : undefined,
        }),
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      setUrlInput('');
      setUrlTitle('');
      setShowAddDoc(false);
      setToastMsg(t('saveTitle'));
      await loadDocs(selectedKbId, keyword, selectedTagId);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveNote() {
    if (!noteContent.trim() || !selectedKbId) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('api/weknora-visual/workbench', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save-manual',
          kbId: selectedKbId,
          title: noteTitle.trim() || undefined,
          content: noteContent.trim(),
          tagIds: uploadTagId ? [uploadTagId] : undefined,
        }),
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      setNoteTitle('');
      setNoteContent('');
      setShowAddDoc(false);
      setToastMsg(t('saveTitle'));
      await loadDocs(selectedKbId, keyword, selectedTagId);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteDoc(doc) {
    if (!doc?.id) return;
    if (typeof window !== 'undefined' && !window.confirm(`${t('wbDeleteConfirm')}\n\n${doc.title || doc.id}`)) return;
    setErrorMsg('');
    try {
      const res = await fetch(`api/weknora-visual/workbench?action=doc&knowledgeId=${encodeURIComponent(doc.id)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      if (chunksDoc?.id === doc.id) setChunksDoc(null);
      await loadDocs(selectedKbId, keyword, selectedTagId);
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    }
  }

  async function handleViewChunks(doc, page = 1) {
    if (!doc?.id) return;
    setChunksDoc(doc);
    setChunksPage(page);
    if (isFaq || doc.type === 'faq') {
      setChunks([{ id: doc.id, index: 0, content: doc.answerPreview || doc.title || '', images: [] }]);
      setChunksTotal(1);
      setLoadingChunks(false);
      return;
    }
    setLoadingChunks(true);
    setChunks([]);
    setErrorMsg('');
    try {
      const params = new URLSearchParams({
        action: 'chunks',
        knowledgeId: doc.id,
        kbId: selectedKbId || '',
        page: String(page),
        pageSize: '30',
      });
      const res = await fetch(`api/weknora-visual/workbench?${params}`, {
        credentials: 'same-origin',
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || t('failed'));
      setChunks(Array.isArray(data.chunks) ? data.chunks : []);
      setChunksTotal(typeof data.total === 'number' ? data.total : (data.chunks?.length ?? 0));
    } catch (err) {
      setErrorMsg(err?.message || t('failed'));
    } finally {
      setLoadingChunks(false);
    }
  }

  function renderStatus(status) {
    if (status === 'completed' || status === 'enabled') {
      return h('span', { className: 'weknora-wb-status' },
        h('span', { className: 'weknora-wb-dot is-ok' }), t('wbStatusDone'));
    }
    if (status === 'failed' || status === 'error') {
      return h('span', { className: 'weknora-wb-status' },
        h('span', { className: 'weknora-wb-dot is-err' }), t('wbStatusFail'));
    }
    return h('span', { className: 'weknora-wb-status' },
      h('span', { className: 'weknora-wb-dot is-proc' }), status || t('wbStatusProc'));
  }

  const mergedPreviewText = useMemo(() => mergeChunksWithOverlap(chunks), [chunks]);
  const mergedPreviewImages = useMemo(() => chunks.flatMap(c => Array.isArray(c.images) ? c.images : []), [chunks]);

  const filteredMenuKbs = useMemo(() => {
    const q = kbMenuQuery.trim().toLowerCase();
    if (!q) return kbs;
    return kbs.filter(kb => (kb.name || '').toLowerCase().includes(q) || (kb.id || '').toLowerCase().includes(q));
  }, [kbs, kbMenuQuery]);

  const docStatusCounts = useMemo(() => {
    let proc = 0;
    let err = 0;
    for (const d of docs) {
      const st = d.parseStatus;
      if (st === 'failed' || st === 'error') err++;
      else if (st && st !== 'completed' && st !== 'enabled' && st !== 'disabled') proc++;
    }
    return { all: docs.length, proc, err };
  }, [docs]);

  const visibleDocs = useMemo(
    () => filterAndSortDocuments(docs, { statusFilter, extFilter, sortBy, sortDir }),
    [docs, statusFilter, extFilter, sortBy, sortDir],
  );

  const filteredChunks = useMemo(() => {
    const q = chunkFilter.trim().toLowerCase();
    if (!q) return chunks;
    return chunks.filter(c => (c.content || '').toLowerCase().includes(q));
  }, [chunks, chunkFilter]);

  // Global keyboard shortcuts inside workbench: Esc closes inline drawers/focus mode; Up/Down switches docs
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showAddDoc) { setShowAddDoc(false); return; }
        if (showNewKb) { setShowNewKb(false); return; }
        if (showTagMgr) { setShowTagMgr(false); return; }
        if (showFaqForm) { setShowFaqForm(false); return; }
        if (showRagSearch) { setShowRagSearch(false); return; }
        if (focusMode) { setFocusMode(false); return; }
      }
      if (wbTab === 'docs' && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/i.test(e.target.tagName)) return;
        if (!visibleDocs.length) return;
        const curIdx = chunksDoc ? visibleDocs.findIndex(d => d.id === chunksDoc.id) : -1;
        const nextIdx = e.key === 'ArrowDown'
          ? Math.min(visibleDocs.length - 1, curIdx + 1)
          : Math.max(0, curIdx <= 0 ? 0 : curIdx - 1);
        if (nextIdx !== curIdx && visibleDocs[nextIdx]) {
          e.preventDefault();
          handleViewChunks(visibleDocs[nextIdx], 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [wbTab, visibleDocs, chunksDoc?.id, showAddDoc, showNewKb, showTagMgr, showFaqForm, showRagSearch, focusMode]);

  const showBatchCol = !isFaq && (wbActions.delete || (wbActions.manageTags && tags.length > 0));
  const activeTagLabel = selectedTagId ? (tagMap.get(selectedTagId) || selectedTagId) : '';
  const hasActiveFilter = Boolean(selectedTagId || extFilter !== 'all' || sortBy !== 'time' || sortDir !== 'desc' || batchMode);
  const isRichOrigin = previewMode === 'origin' && !originPreview.loading && (originPreview.kind === 'html' || originPreview.kind === 'pdf') && !originPreview.fallback;
  const isXlsxOrigin = previewMode === 'origin' && !originPreview.loading && originPreview.kind === 'xlsx' && originPreview.sheets.length > 0 && !originPreview.fallback;

  return h(ImageViewer.Provider, { value: setPreviewImage }, h('div', { className: `weknora-wb${focusMode ? ' is-focus' : ''}` },
    h('header', { className: 'weknora-wb-topbar' },
      h('div', { className: 'weknora-wb-top-left' },
        wbTab !== 'graph' && h('button', {
          type: 'button',
          className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
          title: t('wbSidebarToggle'),
          'aria-label': t('wbSidebarToggle'),
          'aria-pressed': sidebarOpen && !focusMode,
          onClick: () => {
            if (focusMode) { setFocusMode(false); setSidebarOpen(true); }
            else setSidebarOpen(v => !v);
          },
        }, h(WkIcon, { name: 'sidebar', size: 15 })),
        h('div', { className: 'weknora-menu-anchor', ref: kbMenuRef },
          h('button', {
            type: 'button',
            className: 'weknora-kb-switcher',
            title: t('wbKbSwitch'),
            'aria-expanded': kbMenuOpen,
            onClick: () => setKbMenuOpen(v => !v),
          },
            h(PanelIcon),
            h('span', { className: 'weknora-kb-switcher-name' }, activeKb?.name || t('wbBreadcrumb')),
            h(WkIcon, { name: 'chevron-down', size: 14, style: { opacity: 0.65 } }),
          ),
          kbMenuOpen && h('div', { className: 'weknora-dropdown', role: 'menu' },
            kbs.length > 3 && h('div', { className: 'weknora-input-icon-left', style: { marginBottom: '2px' } },
              h(WkIcon, { name: 'search', size: 13 }),
              h('input', {
                type: 'search',
                className: 'weknora-wb-search-input',
                value: kbMenuQuery,
                placeholder: t('wbKbSearch'),
                autoFocus: true,
                onChange: e => setKbMenuQuery(e.target.value),
              }),
            ),
            h('div', { className: 'weknora-dropdown-list' },
              loadingKbs && kbs.length === 0 && h('span', { className: 'weknora-caption', style: { padding: '8px' } }, t('pendingKbs')),
              !loadingKbs && kbs.length === 0 && h('span', { className: 'weknora-caption', style: { padding: '8px' } }, t('wbNotConfigured')),
              !loadingKbs && kbs.length > 0 && filteredMenuKbs.length === 0 && h('span', { className: 'weknora-caption', style: { padding: '8px' } }, t('wbTreeEmpty')),
              filteredMenuKbs.map(kb => {
                const isCur = activeKb?.id === kb.id;
                return h('button', {
                  key: kb.id,
                  type: 'button',
                  role: 'menuitem',
                  className: `weknora-dropdown-item${isCur ? ' is-active' : ''}`,
                  onClick: () => {
                    setSelectedTagId('');
                    setSelectedKbId(kb.id);
                    setKbMenuOpen(false);
                    setKbMenuQuery('');
                  },
                },
                  h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 } }, kb.name || kb.id),
                  kb.type === 'faq' && h('span', { className: 'weknora-badge', style: { fontSize: '10px', padding: '0 4px' } }, 'FAQ'),
                  typeof kb.knowledgeCount === 'number' && h('span', { className: 'weknora-wb-count-pill' }, kb.knowledgeCount),
                  isCur && h(WkIcon, { name: 'check', size: 14 }),
                );
              }),
            ),
            wbActions.createKb && h(Fragment, null,
              h('div', { className: 'weknora-dropdown-sep' }),
              h('button', {
                type: 'button',
                role: 'menuitem',
                className: 'weknora-dropdown-item',
                onClick: () => {
                  setKbMenuOpen(false);
                  setShowNewKb(true);
                  setShowAddDoc(false);
                  setShowTagMgr(false);
                  setWbTab('docs');
                },
              },
                h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, h(WkIcon, { name: 'plus', size: 14 }), t('wbNewKb').replace(/^\+\s*/, '')),
              ),
            ),
          ),
        ),
        activeKb && h('div', { className: 'weknora-wb-navtabs', role: 'tablist' },
          h('button', {
            type: 'button', role: 'tab', 'aria-selected': wbTab === 'docs',
            className: `weknora-wb-navtab${wbTab === 'docs' ? ' is-active' : ''}`,
            onClick: () => setWbTab('docs'),
          }, t('wbTabDocs')),
          h('button', {
            type: 'button', role: 'tab', 'aria-selected': wbTab === 'wiki',
            className: `weknora-wb-navtab${wbTab === 'wiki' ? ' is-active' : ''}`,
            onClick: () => setWbTab('wiki'),
          }, t('wbTabWiki')),
          h('button', {
            type: 'button', role: 'tab', 'aria-selected': wbTab === 'graph',
            className: `weknora-wb-navtab${wbTab === 'graph' ? ' is-active' : ''}`,
            onClick: () => setWbTab('graph'),
          }, t('wbTabGraph')),
        ),
      ),
      wbNotice && h('div', { className: 'weknora-wb-notice', role: 'status', title: wbNotice },
        h('svg', {
          width: 13, height: 13, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
          strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        }, h('path', { d: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9' }), h('path', { d: 'M13.73 21a2 2 0 0 1-3.46 0' })),
        h('span', { className: 'weknora-wb-notice-text' }, wbNotice),
      ),
      h('div', { className: 'weknora-wb-top-right' },
        hasProcessingDocs && wbTab === 'docs' && h('span', { className: 'weknora-badge weknora-badge-ok' }, t('wbAutoPolling')),
        toastMsg && h('span', { className: 'weknora-ok', role: 'status', style: { fontSize: '12px' } }, toastMsg),
        activeKb && h('button', {
          type: 'button',
          className: `weknora-button weknora-button-sm${showRagSearch ? '' : ' weknora-button-ghost'}`,
          style: showRagSearch ? { color: 'var(--wk-accent-text)', borderColor: 'var(--wk-accent-border)', background: 'var(--wk-accent-bg)' } : undefined,
          'aria-pressed': showRagSearch,
          onClick: () => { setShowRagSearch(v => !v); setWbTab('docs'); },
        }, h(WkIcon, { name: 'sparkles', size: 13 }), t('wbRagTest')),
        wbTab !== 'graph' && h('button', {
          type: 'button',
          className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
          title: focusMode ? t('wbExitFocus') : t('wbFocusMode'),
          'aria-pressed': focusMode,
          onClick: () => setFocusMode(v => !v),
        }, h(WkIcon, { name: focusMode ? 'minimize' : 'maximize', size: 15 })),
        h('button', {
          type: 'button',
          className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
          title: t('wbRefresh'),
          disabled: loadingKbs || loadingDocs,
          onClick: () => { loadKbs(selectedKbId); if (selectedKbId && wbTab === 'docs') loadDocs(selectedKbId, keyword, selectedTagId, docsPage); },
        }, h(WkIcon, { name: 'refresh', size: 15 })),
      ),
    ),
    h('div', { className: 'weknora-wb-shell' },
      wbTab === 'wiki' && activeKb && h('div', { className: 'weknora-wb-main' },
        h(WikiView, {
          kbId: activeKb.id,
          kbName: activeKb.name,
          initialSlug: wikiTargetSlug,
          sidebarVisible: sidebarOpen && !focusMode,
          focusMode,
          onAskInChat: handleAskInChat,
          onAskCopy: handleCopyAskPrompt,
          onLocateGraph: handleLocateInGraph,
          onJumpDoc: docTitle => {
            setWbTab('docs');
            setKeyword(docTitle);
            loadDocs(activeKb.id, docTitle, '', 1);
          },
          t,
        }),
      ),
      wbTab === 'graph' && activeKb && h('div', { className: 'weknora-wb-main' },
        h(GraphView, {
          kbId: activeKb.id,
          focusNodeQuery: graphFocusQuery,
          onOpenWikiSlug: slug => { setWikiTargetSlug(slug || 'index'); setWbTab('wiki'); },
          onAskInChat: handleAskInChat,
          onAskCopy: handleCopyAskPrompt,
          t,
        }),
      ),
      wbTab === 'docs' && h('div', { className: 'weknora-wb-main' },
        sidebarOpen && !focusMode && h(Fragment, null,
          h('section', { className: 'weknora-wb-list-pane', style: { width: `${listWidth}px` } },
            activeKb && h('div', { className: 'weknora-wb-list-head' },
              h('div', { className: 'weknora-wb-list-title-row' },
                h('div', { className: 'weknora-wb-list-title' },
                  h('span', null, t('wbTabDocs')),
                  h('span', { className: 'weknora-wb-count-pill' }, total),
                  isFaq && h('span', { className: 'weknora-badge' }, 'FAQ'),
                ),
                wbActions.addDoc && (isFaq
                  ? h('button', {
                    type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-primary',
                    onClick: () => {
                      setEditingFaqId(''); setFaqQuestion(''); setFaqAnswer(''); setFaqSimilar('');
                      setShowFaqForm(v => !v); setShowNewKb(false);
                    },
                  }, h(WkIcon, { name: 'plus', size: 13 }), t('wbAddFaq').replace(/^\+\s*/, ''))
                  : h('button', {
                    type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-primary',
                    onClick: () => { setShowAddDoc(v => !v); setShowNewKb(false); setShowTagMgr(false); },
                  }, h(WkIcon, { name: 'plus', size: 13 }), t('wbAddDoc').replace(/^\+\s*/, ''))),
              ),
              h('div', { className: 'weknora-wb-list-search-row' },
                h('div', { className: 'weknora-input-icon-left' },
                  h(WkIcon, { name: 'search', size: 13 }),
                  h('input', {
                    className: 'weknora-wb-search-input',
                    type: 'search',
                    value: keyword,
                    placeholder: t('wbSearchPlaceholder'),
                    onChange: e => setKeyword(e.target.value),
                    onKeyDown: e => { if (e.key === 'Enter') { setDocsPage(1); loadDocs(selectedKbId, e.target.value, selectedTagId, 1); } },
                  }),
                ),
                !isFaq && h('div', { className: 'weknora-menu-anchor', ref: filterMenuRef },
                  h('button', {
                    type: 'button',
                    className: `weknora-button weknora-button-sm${hasActiveFilter ? '' : ' weknora-button-ghost'}`,
                    style: (selectedTagId || extFilter !== 'all') ? { color: 'var(--wk-accent-text)', borderColor: 'var(--wk-accent-border)' } : undefined,
                    'aria-expanded': filterMenuOpen,
                    onClick: () => setFilterMenuOpen(v => !v),
                  }, h(WkIcon, { name: 'filter', size: 13 }), activeTagLabel || (extFilter !== 'all' ? extFilter.toUpperCase() : t('wbFilter'))),
                  filterMenuOpen && h('div', { className: 'weknora-dropdown is-right', role: 'menu' },
                    h('div', { className: 'weknora-dropdown-label' }, t('wbTypeFilterLabel')),
                    h('div', { className: 'weknora-row', style: { gap: '4px', padding: '2px 6px 6px' } },
                      [
                        ['all', t('wbTypeAll')],
                        ['pdf', 'PDF'],
                        ['doc', 'DOCX'],
                        ['xls', 'XLSX'],
                        ['html', 'HTML'],
                        ['md', 'MD/TXT'],
                      ].map(([ek, el]) => h('button', {
                        key: ek, type: 'button',
                        className: `weknora-wb-status-pill${extFilter === ek ? ' is-active' : ''}`,
                        onClick: () => setExtFilter(ek),
                      }, el)),
                    ),
                    h('div', { className: 'weknora-dropdown-sep' }),
                    h('div', { className: 'weknora-dropdown-label' }, t('wbSortLabel')),
                    [
                      ['time', t('wbSortTime')],
                      ['size', t('wbSortSize')],
                      ['name', t('wbSortName')],
                    ].map(([sk, sl]) => h('button', {
                      key: sk, type: 'button', role: 'menuitem',
                      className: `weknora-dropdown-item${sortBy === sk ? ' is-active' : ''}`,
                      onClick: () => {
                        if (sortBy === sk) setSortDir(d => (d === 'desc' ? 'asc' : 'desc'));
                        else { setSortBy(sk); setSortDir(sk === 'name' ? 'asc' : 'desc'); }
                      },
                    }, h('span', null, sl), sortBy === sk && h('span', { style: { fontSize: '11px' } }, sortDir === 'asc' ? '↑' : '↓'))),
                    h('div', { className: 'weknora-dropdown-sep' }),
                    tags.length > 0 && h(Fragment, null,
                      h('div', { className: 'weknora-dropdown-label' }, t('wbColTag')),
                      h('div', { className: 'weknora-dropdown-list' },
                        h('button', {
                          type: 'button', role: 'menuitem',
                          className: `weknora-dropdown-item${selectedTagId === '' ? ' is-active' : ''}`,
                          onClick: () => { setSelectedTagId(''); setFilterMenuOpen(false); },
                        }, h('span', null, t('wbTreeAllDocs')), selectedTagId === '' && h(WkIcon, { name: 'check', size: 13 })),
                        tags.map(tag => h('button', {
                          key: tag.id, type: 'button', role: 'menuitem',
                          className: `weknora-dropdown-item${selectedTagId === tag.id ? ' is-active' : ''}`,
                          onClick: () => { setSelectedTagId(tag.id); setFilterMenuOpen(false); },
                        }, h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, `# ${tag.name}`), selectedTagId === tag.id && h(WkIcon, { name: 'check', size: 13 }))),
                      ),
                      h('div', { className: 'weknora-dropdown-sep' }),
                    ),
                    wbActions.manageTags && h('button', {
                      type: 'button', role: 'menuitem', className: 'weknora-dropdown-item',
                      onClick: () => { setFilterMenuOpen(false); setShowTagMgr(true); setShowAddDoc(false); setShowNewKb(false); },
                    }, h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, h(WkIcon, { name: 'tag', size: 13 }), t('wbManageTags'))),
                    showBatchCol && h('button', {
                      type: 'button', role: 'menuitem', className: `weknora-dropdown-item${batchMode ? ' is-active' : ''}`,
                      onClick: () => {
                        setBatchMode(v => {
                          if (v) setSelectedDocIds(new Set());
                          return !v;
                        });
                        setFilterMenuOpen(false);
                      },
                    }, h('span', null, t('wbBatchSelect')), batchMode && h(WkIcon, { name: 'check', size: 13 })),
                  ),
                ),
              ),
              !isFaq && h('div', { className: 'weknora-wb-status-bar' },
                [
                  ['all', t('wbFilterAll'), docStatusCounts.all],
                  ['processing', t('wbFilterProc'), docStatusCounts.proc],
                  ['failed', t('wbFilterErr'), docStatusCounts.err],
                ].map(([key, label, cnt]) => h('button', {
                  key, type: 'button',
                  className: `weknora-wb-status-pill${statusFilter === key ? ' is-active' : ''}`,
                  onClick: () => setStatusFilter(key),
                }, label, h('span', { style: { opacity: 0.7 } }, cnt))),
              ),
            ),
            showBatchCol && (batchMode || selectedDocIds.size > 0) && h('div', { className: 'weknora-wb-batchbar' },
              h('input', {
                type: 'checkbox',
                style: { accentColor: '#22c55e', cursor: 'pointer' },
                checked: visibleDocs.length > 0 && visibleDocs.every(d => selectedDocIds.has(d.id)),
                onChange: e => {
                  if (e.target.checked) setSelectedDocIds(new Set(visibleDocs.map(d => d.id).filter(Boolean)));
                  else setSelectedDocIds(new Set());
                },
              }),
              h('strong', { style: { fontSize: '12px' } }, `${selectedDocIds.size} ${t('wbSelectedCount')}`),
              selectedDocIds.size > 0 && wbActions.manageTags && tags.length > 0 && h(Fragment, null,
                h('select', {
                  className: 'weknora-wb-select',
                  style: { maxInlineSize: '100px' },
                  value: batchTagId,
                  onChange: e => setBatchTagId(e.target.value),
                },
                h('option', { value: '' }, t('wbClearTag')),
                ...tags.map(tag => h('option', { key: tag.id, value: tag.id }, tag.name))),
                h('button', {
                  type: 'button', className: 'weknora-button weknora-button-sm', disabled: submitting,
                  onClick: () => handleBatchAssignTag(batchTagId),
                }, t('wbBatchTag')),
              ),
              selectedDocIds.size > 0 && wbActions.delete && h('button', {
                type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-danger', disabled: submitting,
                onClick: handleBatchDeleteDocs,
              }, t('wbBatchDelete')),
              h('button', {
                type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-sm',
                style: { marginInlineStart: 'auto' },
                onClick: () => { setSelectedDocIds(new Set()); setBatchMode(false); },
              }, t('wbClearSelection')),
            ),
            h('div', {
              className: `weknora-wb-doclist${dragging ? ' is-dragging' : ''}${batchMode || selectedDocIds.size > 0 ? ' is-batch' : ''}`,
              onDragOver: e => { if (!wbActions.addDoc) return; e.preventDefault(); if (selectedKbId) setDragging(true); },
              onDragLeave: e => { if (e.currentTarget === e.target) setDragging(false); },
              onDrop: e => {
                if (!wbActions.addDoc) return;
                e.preventDefault();
                setDragging(false);
                if (selectedKbId && e.dataTransfer?.files?.length) handleUploadFiles(e.dataTransfer.files);
              },
            },
            (loadingKbs || loadingDocs) && docs.length === 0
              ? h('div', { className: 'weknora-wb-empty' }, h(PendingStatus, { t, labelKey: loadingKbs ? 'pendingKbs' : 'pendingDocs' }))
              : !activeKb
                ? h('div', { className: 'weknora-wb-empty' }, h('p', null, errorMsg || t('wbNotConfigured')))
                : visibleDocs.length === 0
                  ? h('div', { className: 'weknora-wb-empty', style: { padding: '28px 14px' } },
                    h('p', { style: { fontSize: '12.5px' } }, t('wbEmptyState')),
                    wbActions.addDoc && statusFilter === 'all' && h('button', { type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-primary', onClick: () => setShowAddDoc(true) }, t('wbAddDoc')))
                  : visibleDocs.map((doc, idx) => {
                    const sizeStr = formatFileSize(doc.fileSize);
                    const timeStr = formatShortTime(doc.createdAt || doc.updatedAt);
                    const tagLabel = doc.tagId ? (tagMap.get(doc.tagId) || doc.tagId) : '';
                    const isChecked = selectedDocIds.has(doc.id);
                    const isActive = chunksDoc?.id === doc.id;
                    const fullTitle = doc.title || doc.fileName || t('source');
                    return h('div', {
                      key: doc.id || idx,
                      className: `weknora-wb-docitem${isActive ? ' is-active' : ''}${isChecked ? ' is-checked' : ''}`,
                      onClick: () => handleViewChunks(doc, 1),
                    },
                      showBatchCol && h('span', { className: 'weknora-wb-doccheck-slot' },
                        h('input', {
                          type: 'checkbox',
                          className: 'weknora-wb-doccheck',
                          checked: isChecked,
                          onClick: e => e.stopPropagation(),
                          onChange: () => setSelectedDocIds(prev => {
                            const next = new Set(prev);
                            if (next.has(doc.id)) next.delete(doc.id);
                            else next.add(doc.id);
                            return next;
                          }),
                        }),
                      ),
                      h(FileTypeIcon, { doc }),
                      h('div', { className: 'weknora-wb-docitem-body' },
                        h('span', { className: 'weknora-wb-docitem-title', title: fullTitle }, fullTitle),
                        h('div', { className: 'weknora-wb-docitem-meta' },
                          renderStatus(doc.parseStatus),
                          sizeStr && h(Fragment, null, h('span', null, '·'), h('span', null, sizeStr)),
                          timeStr && h(Fragment, null, h('span', null, '·'), h('span', null, timeStr)),
                          tagLabel && h('span', { className: 'weknora-badge', style: { fontSize: '10px', padding: '0 5px' } }, tagLabel),
                        ),
                      ),
                    );
                  }),
            ),
            activeKb && (docsPage > 1 || total > docsPage * DOCS_PAGE_SIZE) && h('div', { className: 'weknora-wb-pager' },
              h('span', { className: 'weknora-caption' }, `${docsPage} / ${Math.max(1, Math.ceil(total / DOCS_PAGE_SIZE))}`),
              h('div', { className: 'weknora-row', style: { gap: '4px' } },
                h('button', {
                  type: 'button', className: 'weknora-button weknora-button-sm',
                  disabled: docsPage <= 1 || loadingDocs,
                  onClick: () => { const p = Math.max(1, docsPage - 1); setDocsPage(p); loadDocs(selectedKbId, keyword, selectedTagId, p); },
                }, t('wbPrevPage')),
                h('button', {
                  type: 'button', className: 'weknora-button weknora-button-sm',
                  disabled: docsPage * DOCS_PAGE_SIZE >= total || loadingDocs,
                  onClick: () => { const p = docsPage + 1; setDocsPage(p); loadDocs(selectedKbId, keyword, selectedTagId, p); },
                }, t('wbNextPage')),
              ),
            ),
          ),
          h('div', {
            className: `weknora-resizer${resizingList ? ' is-dragging' : ''}`,
            onMouseDown: startResizeList,
            role: 'separator',
            'aria-orientation': 'vertical',
          }),
        ),
        h('section', { className: 'weknora-wb-detail-pane' },
          errorMsg && h('div', { style: { padding: '10px 20px 0' } },
            h('p', { className: 'weknora-error', role: 'alert', style: { margin: 0 } }, errorMsg)),
          showRagSearch && activeKb && h('section', { className: 'weknora-rag-drawer' },
            h('div', { className: 'weknora-row', style: { justifyContent: 'space-between' } },
              h('strong', { style: { fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' } },
                h(WkIcon, { name: 'sparkles', size: 14 }), `${t('wbRagTest')} · ${activeKb.name}`),
              h('button', { type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm', onClick: () => setShowRagSearch(false) }, h(WkIcon, { name: 'x', size: 14 })),
            ),
            h('div', { className: 'weknora-row' },
              h('input', {
                className: 'weknora-input', style: { flex: 1 }, type: 'search',
                value: ragQuery, placeholder: t('wbRagPlaceholder'),
                onChange: e => setRagQuery(e.target.value),
                onKeyDown: e => { if (e.key === 'Enter') handleRunRagSearch(); },
              }),
              h('button', {
                type: 'button', className: 'weknora-button weknora-btn-primary',
                disabled: ragLoading || !ragQuery.trim(),
                onClick: handleRunRagSearch,
              }, ragLoading ? t('pendingSearch') : t('wbRagRun')),
            ),
            !ragLoading && !ragSearched && h('span', { className: 'weknora-caption' }, t('wbRagEmpty')),
            !ragLoading && ragSearched && ragResults.length === 0 && h('span', { className: 'weknora-caption' }, t('searchEmpty')),
            !ragLoading && ragResults.length > 0 && h('div', { style: { display: 'grid', gap: '8px' } },
              ragResults.map((hit, hi) => h('div', { key: hi, className: 'weknora-rag-hit' },
                h('div', { className: 'weknora-row', style: { justifyContent: 'space-between' } },
                  h('strong', { style: { fontSize: '12.5px' } }, `${hi + 1}. ${hit.title || t('source')}`),
                  h('div', { className: 'weknora-actions' },
                    typeof hit.score === 'number' && h('span', { className: 'weknora-badge weknora-badge-ok' }, `${(hit.score * 100).toFixed(1)}%`),
                    h('button', {
                      type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-sm',
                      onClick: () => handleAskInChat(hit.title || ragQuery, hit.excerpt || ''),
                    }, h(WkIcon, { name: 'send', size: 12 }), t('wbChunkAsk')),
                  ),
                ),
                renderMarkdown(cleanCitationMarkup(hit.excerpt || ''), imageList(hit.images, new Set(), new Set()), t, true),
              )),
            ),
          ),
          wbActions.manageTags && showTagMgr && activeKb && !isFaq && h('section', { className: 'weknora-wb-panel' },
            h('div', { className: 'weknora-row', style: { justifyContent: 'space-between' } },
              h('strong', null, t('wbManageTags')),
              h('button', { type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm', onClick: () => setShowTagMgr(false) }, h(WkIcon, { name: 'x', size: 14 })),
            ),
            h('div', { className: 'weknora-row' },
              h('input', {
                className: 'weknora-input',
                style: { flex: 1 },
                type: 'text',
                value: newTagName,
                placeholder: t('wbTagNamePlaceholder'),
                onChange: e => setNewTagName(e.target.value),
                onKeyDown: e => { if (e.key === 'Enter') handleCreateTag(); },
              }),
              h('button', {
                type: 'button', className: 'weknora-button weknora-btn-primary',
                disabled: submitting || !newTagName.trim(),
                onClick: handleCreateTag,
              }, t('wbCreate')),
            ),
            tags.length === 0
              ? h('p', { className: 'weknora-caption' }, t('wbTagEmpty'))
              : h('div', { style: { display: 'grid', gap: '6px', maxBlockSize: '180px', overflowY: 'auto' } }, tags.map(tag => h('div', { key: tag.id, className: 'weknora-wb-tagrow' },
                h('span', { style: { fontSize: '13px' } }, tag.name),
                h('div', { className: 'weknora-actions' },
                  h('button', { type: 'button', className: 'weknora-button weknora-button-sm', onClick: () => handleRenameTag(tag) }, t('wbTagRename')),
                  wbActions.delete && h('button', { type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-danger', onClick: () => handleDeleteTag(tag) }, t('wbDelete')),
                ),
              ))),
          ),
          wbActions.addDoc && showFaqForm && activeKb && isFaq && h('section', { className: 'weknora-wb-panel' },
            h('div', { className: 'weknora-row', style: { justifyContent: 'space-between' } },
              h('strong', null, editingFaqId ? t('wbEditFaq') : t('wbAddFaq')),
              h('button', { type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm', onClick: () => setShowFaqForm(false) }, h(WkIcon, { name: 'x', size: 14 })),
            ),
            h('div', { className: 'weknora-field' },
              h('label', null, t('wbFaqQuestion')),
              h('input', { className: 'weknora-input', type: 'text', value: faqQuestion, onChange: e => setFaqQuestion(e.target.value) }),
            ),
            h('div', { className: 'weknora-field' },
              h('label', null, t('wbFaqAnswer')),
              h('textarea', { className: 'weknora-input weknora-wb-textarea', value: faqAnswer, onChange: e => setFaqAnswer(e.target.value) }),
            ),
            h('div', { className: 'weknora-field' },
              h('label', null, t('wbFaqSimilar')),
              h('textarea', { className: 'weknora-input', rows: 2, value: faqSimilar, onChange: e => setFaqSimilar(e.target.value) }),
            ),
            h('div', { className: 'weknora-row' },
              h('button', { type: 'button', className: 'weknora-button weknora-btn-primary', disabled: submitting || !faqQuestion.trim() || !faqAnswer.trim(), onClick: handleSaveFaq }, t('wbSubmit')),
              h('button', { type: 'button', className: 'weknora-button', onClick: () => setShowFaqForm(false) }, t('wbCancel')),
            ),
          ),
          wbActions.createKb && showNewKb && h('section', { className: 'weknora-wb-panel' },
            h('div', { className: 'weknora-row', style: { justifyContent: 'space-between' } },
              h('strong', null, t('wbNewKb').replace(/^\+\s*/, '')),
              h('button', { type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm', onClick: () => setShowNewKb(false) }, h(WkIcon, { name: 'x', size: 14 })),
            ),
            h('div', { className: 'weknora-grid-2' },
              h('div', { className: 'weknora-field' },
                h('label', null, t('wbKbName')),
                h('input', { className: 'weknora-input', type: 'text', value: newKbName, onChange: e => setNewKbName(e.target.value) }),
              ),
              h('div', { className: 'weknora-field' },
                h('label', null, t('kbType')),
                h('select', { className: 'weknora-input', value: newKbType, onChange: e => setNewKbType(e.target.value) },
                  h('option', { value: 'document' }, t('wbKbTypeDoc')),
                  h('option', { value: 'faq' }, t('wbKbTypeFaq'))),
              ),
            ),
            h('div', { className: 'weknora-field' },
              h('label', null, t('wbKbDesc')),
              h('input', { className: 'weknora-input', type: 'text', value: newKbDesc, onChange: e => setNewKbDesc(e.target.value) }),
            ),
            h('div', { className: 'weknora-row' },
              h('button', { type: 'button', className: 'weknora-button weknora-btn-primary', disabled: submitting || !newKbName.trim(), onClick: handleCreateKb }, t('wbCreate')),
              h('button', { type: 'button', className: 'weknora-button', onClick: () => setShowNewKb(false) }, t('wbCancel')),
            ),
          ),
          wbActions.addDoc && showAddDoc && activeKb && h('section', { className: 'weknora-wb-panel' },
            h('div', { className: 'weknora-wb-tabs' },
              h('button', { type: 'button', className: `weknora-button weknora-button-sm${addTab === 'upload' ? '' : ' weknora-button-ghost'}`, 'aria-pressed': addTab === 'upload', onClick: () => setAddTab('upload') }, t('wbTabUpload')),
              h('button', { type: 'button', className: `weknora-button weknora-button-sm${addTab === 'url' ? '' : ' weknora-button-ghost'}`, 'aria-pressed': addTab === 'url', onClick: () => setAddTab('url') }, t('wbTabUrl')),
              h('button', { type: 'button', className: `weknora-button weknora-button-sm${addTab === 'note' ? '' : ' weknora-button-ghost'}`, 'aria-pressed': addTab === 'note', onClick: () => setAddTab('note') }, t('wbTabNote')),
              tags.length > 0 && h('select', {
                className: 'weknora-wb-select', style: { marginInlineStart: 'auto' },
                value: uploadTagId, onChange: e => setUploadTagId(e.target.value),
              },
              h('option', { value: '' }, t('wbAllTags')),
              ...tags.map(tag => h('option', { key: tag.id, value: tag.id }, tag.name))),
              h('button', { type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm', style: tags.length > 0 ? undefined : { marginInlineStart: 'auto' }, onClick: () => setShowAddDoc(false) }, h(WkIcon, { name: 'x', size: 14 })),
            ),
            addTab === 'upload' && h('div', {
              className: 'weknora-wb-drop',
              onClick: () => fileInputRef.current?.click(),
            },
            h('input', {
              ref: fileInputRef, type: 'file', multiple: true, style: { display: 'none' },
              onChange: e => handleUploadFiles(e.target.files),
            }),
            h('strong', { style: { fontSize: '13px' } }, submitting ? t('wbUploading') : t('wbDropHint'))),
            addTab === 'url' && h(Fragment, null,
              h('div', { className: 'weknora-grid-2' },
                h('div', { className: 'weknora-field' },
                  h('label', null, t('wbUrlLabel')),
                  h('input', { className: 'weknora-input', type: 'url', value: urlInput, placeholder: 'https://...', onChange: e => setUrlInput(e.target.value) }),
                ),
                h('div', { className: 'weknora-field' },
                  h('label', null, t('wbNoteTitle')),
                  h('input', { className: 'weknora-input', type: 'text', value: urlTitle, onChange: e => setUrlTitle(e.target.value) }),
                ),
              ),
              h('div', { className: 'weknora-row' },
                h('button', { type: 'button', className: 'weknora-button weknora-btn-primary', disabled: submitting || !urlInput.trim(), onClick: handleImportUrl }, t('wbSubmit')),
                h('button', { type: 'button', className: 'weknora-button', onClick: () => setShowAddDoc(false) }, t('wbCancel')),
              ),
            ),
            addTab === 'note' && h(Fragment, null,
              h('div', { className: 'weknora-field' },
                h('label', null, t('wbNoteTitle')),
                h('input', { className: 'weknora-input', type: 'text', value: noteTitle, onChange: e => setNoteTitle(e.target.value) }),
              ),
              h('div', { className: 'weknora-field' },
                h('label', null, t('wbNoteContent')),
                h('textarea', { className: 'weknora-input weknora-wb-textarea', value: noteContent, onChange: e => setNoteContent(e.target.value) }),
              ),
              h('div', { className: 'weknora-row' },
                h('button', { type: 'button', className: 'weknora-button weknora-btn-primary', disabled: submitting || !noteContent.trim(), onClick: handleSaveNote }, t('wbSubmit')),
                h('button', { type: 'button', className: 'weknora-button', onClick: () => setShowAddDoc(false) }, t('wbCancel')),
              ),
            ),
          ),
          chunksDoc
            ? h(Fragment, null,
              h('div', { className: 'weknora-wb-detail-top' },
                h('div', { className: 'weknora-wb-detail-title' },
                  h('strong', { title: chunksDoc.title || chunksDoc.fileName || chunksDoc.id }, chunksDoc.title || chunksDoc.fileName || chunksDoc.id),
                ),
                h('div', { className: 'weknora-actions' },
                  !isFaq && wbActions.download && chunksDoc.type !== 'url' && h('a', {
                    className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
                    style: { textDecoration: 'none' },
                    title: t('wbDownload'),
                    href: `api/weknora-visual/workbench?action=download&knowledgeId=${encodeURIComponent(chunksDoc.id)}`,
                    download: chunksDoc.fileName || chunksDoc.title || 'document',
                  }, h(WkIcon, { name: 'download', size: 15 })),
                  (wbActions.delete || (isFaq && wbActions.addDoc) || (!isFaq && wbActions.manageTags)) && h('div', { className: 'weknora-menu-anchor', ref: moreMenuRef },
                    h('button', {
                      type: 'button',
                      className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
                      title: t('wbMoreActions'),
                      'aria-expanded': moreMenuOpen,
                      onClick: () => setMoreMenuOpen(v => !v),
                    }, h(WkIcon, { name: 'more', size: 15 })),
                    moreMenuOpen && h('div', { className: 'weknora-dropdown is-right', style: { minInlineSize: '160px' }, role: 'menu' },
                      isFaq && wbActions.addDoc && h('button', {
                        type: 'button', role: 'menuitem', className: 'weknora-dropdown-item',
                        onClick: () => {
                          setMoreMenuOpen(false);
                          setEditingFaqId(chunksDoc.id);
                          setFaqQuestion(chunksDoc.title || '');
                          setFaqAnswer(chunksDoc.answerPreview || '');
                          setFaqSimilar('');
                          setShowFaqForm(true);
                        },
                      }, t('wbEditFaq')),
                      !isFaq && wbActions.manageTags && h('button', {
                        type: 'button', role: 'menuitem', className: 'weknora-dropdown-item',
                        onClick: () => { setMoreMenuOpen(false); setShowTagMgr(true); },
                      }, h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, h(WkIcon, { name: 'tag', size: 13 }), t('wbManageTags'))),
                      wbActions.delete && h(Fragment, null,
                        (!isFaq && wbActions.manageTags) && h('div', { className: 'weknora-dropdown-sep' }),
                        h('button', {
                          type: 'button', role: 'menuitem', className: 'weknora-dropdown-item is-danger',
                          onClick: () => {
                            setMoreMenuOpen(false);
                            if (isFaq) handleDeleteFaq(chunksDoc);
                            else handleDeleteDoc(chunksDoc);
                          },
                        }, h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, h(WkIcon, { name: 'trash', size: 13 }), t('wbDelete'))),
                      ),
                    ),
                  ),
                ),
              ),
              h('div', { className: 'weknora-wb-detail-subbar' },
                h('div', { className: 'weknora-wb-subtabs', role: 'tablist' },
                  h('button', {
                    type: 'button', role: 'tab', 'aria-selected': previewMode === 'origin',
                    className: `weknora-wb-subtab${previewMode === 'origin' ? ' is-active' : ''}`,
                    onClick: () => setPreviewMode('origin'),
                  }, t('wbPreviewOrigin')),
                  !isFaq && h('button', {
                    type: 'button', role: 'tab', 'aria-selected': previewMode === 'chunks',
                    className: `weknora-wb-subtab${previewMode === 'chunks' ? ' is-active' : ''}`,
                    onClick: () => setPreviewMode('chunks'),
                  }, t('wbPreviewChunks'), chunksTotal > 0 && h('span', { className: 'weknora-wb-count-pill' }, chunksTotal)),
                  h('button', {
                    type: 'button', role: 'tab', 'aria-selected': previewMode === 'info',
                    className: `weknora-wb-subtab${previewMode === 'info' ? ' is-active' : ''}`,
                    onClick: () => setPreviewMode('info'),
                  }, t('wbPreviewInfo')),
                ),
                h('div', { className: 'weknora-actions' },
                  previewMode === 'origin' && h('span', { className: 'weknora-badge' },
                    isRichOrigin ? t('wbPreviewBadgeOrigin') : isXlsxOrigin ? t('wbPreviewBadgeSheet') : t('wbPreviewBadgeText')),
                  h('button', {
                    type: 'button', className: 'weknora-button weknora-button-sm',
                    onClick: () => handleAskInChat(chunksDoc.title || chunksDoc.fileName || chunksDoc.id),
                  }, h(WkIcon, { name: 'send', size: 12 }), t('wbAskInChat')),
                  h('button', {
                    type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
                    title: t('wbCopyAsk'),
                    onClick: () => handleCopyAskPrompt(chunksDoc.title || chunksDoc.fileName || chunksDoc.id),
                  }, h(WkIcon, { name: 'copy', size: 13 })),
                ),
              ),
              h('div', { className: `weknora-wb-detail-body${isRichOrigin ? ' is-frame' : ''}` },
                previewMode === 'info'
                  ? h('div', { className: 'weknora-wb-reader-wrap' },
                    h('dl', { className: 'weknora-kv' },
                      h('dt', null, t('wbInfoTitle')), h('dd', null, chunksDoc.title || '—'),
                      chunksDoc.fileName && h(Fragment, null, h('dt', null, t('wbInfoFileName')), h('dd', null, chunksDoc.fileName)),
                      h('dt', null, t('wbInfoType')), h('dd', null, (getDocExt(chunksDoc) || chunksDoc.type || '—').toUpperCase()),
                      h('dt', null, t('wbInfoStatus')), h('dd', null, renderStatus(chunksDoc.parseStatus)),
                      chunksDoc.fileSize > 0 && h(Fragment, null, h('dt', null, t('wbInfoSize')), h('dd', null, formatFileSize(chunksDoc.fileSize))),
                      !isFaq && h(Fragment, null, h('dt', null, t('wbInfoChunks')), h('dd', null, String(chunksTotal))),
                      h('dt', null, t('wbInfoTag')),
                      h('dd', null,
                        !isFaq && wbActions.manageTags && tags.length > 0
                          ? h('select', {
                            className: 'weknora-wb-select',
                            value: chunksDoc.tagId || '',
                            disabled: submitting,
                            onChange: e => handleSingleAssignTag(chunksDoc.id, e.target.value),
                          },
                          h('option', { value: '' }, '—'),
                          ...tags.map(tag => h('option', { key: tag.id, value: tag.id }, tag.name)))
                          : (chunksDoc.tagId ? (tagMap.get(chunksDoc.tagId) || chunksDoc.tagId) : '—'),
                      ),
                      chunksDoc.createdAt && h(Fragment, null, h('dt', null, t('wbInfoCreated')), h('dd', null, formatFullTime(chunksDoc.createdAt))),
                      chunksDoc.updatedAt && h(Fragment, null, h('dt', null, t('wbInfoUpdated')), h('dd', null, formatFullTime(chunksDoc.updatedAt))),
                      h('dt', null, t('wbInfoId')),
                      h('dd', { className: 'weknora-row', style: { gap: '8px' } },
                        h('code', null, chunksDoc.id),
                        h('button', {
                          type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-sm',
                          onClick: async () => { await copyTextToClipboard(chunksDoc.id); setToastMsg(t('wbCopiedId')); },
                        }, h(WkIcon, { name: 'copy', size: 12 }), t('wbCopyId')),
                      ),
                    ),
                    h('div', { className: 'weknora-actions', style: { paddingTop: '10px', borderTop: '1px solid var(--wk-border)' } },
                      h('button', {
                        type: 'button', className: 'weknora-button weknora-button-sm',
                        onClick: () => handleLocateInGraph(chunksDoc.title || chunksDoc.fileName || ''),
                      }, h(WkIcon, { name: 'graph', size: 13 }), t('wikiLocateGraph')),
                      h('button', {
                        type: 'button', className: 'weknora-button weknora-button-sm',
                        onClick: () => { setWikiTargetSlug('index'); setWbTab('wiki'); },
                      }, t('wbOpenSummaryWiki')),
                      !isFaq && wbActions.download && chunksDoc.type !== 'url' && h('a', {
                        className: 'weknora-button weknora-button-sm',
                        style: { textDecoration: 'none' },
                        href: `api/weknora-visual/workbench?action=download&knowledgeId=${encodeURIComponent(chunksDoc.id)}`,
                        download: chunksDoc.fileName || chunksDoc.title || 'document',
                      }, h(WkIcon, { name: 'download', size: 13 }), t('wbDownload')),
                    ),
                  )
                  : isRichOrigin
                    ? (originPreview.kind === 'html'
                      ? h('iframe', {
                        className: 'weknora-wb-origin-frame',
                        title: chunksDoc.title || chunksDoc.fileName || 'HTML Preview',
                        sandbox: '',
                        srcDoc: originPreview.html,
                      })
                      : h('iframe', {
                        className: 'weknora-wb-origin-frame',
                        title: chunksDoc.title || chunksDoc.fileName || 'PDF Preview',
                        src: originPreview.pdfUrl,
                      }))
                    : isXlsxOrigin
                      ? h('div', { className: 'weknora-wb-reader-wrap is-wide' },
                        h('div', { className: 'weknora-sheet-wrap' },
                          originPreview.sheets.length > 1 && h('div', { className: 'weknora-sheet-tabs', role: 'tablist' },
                            originPreview.sheets.map((sh, si) => h('button', {
                              key: `${sh.name}-${si}`, type: 'button', role: 'tab', 'aria-selected': activeSheetIdx === si,
                              className: `weknora-sheet-tab${activeSheetIdx === si ? ' is-active' : ''}`,
                              onClick: () => setActiveSheetIdx(si),
                            }, sh.name, h('span', { className: 'weknora-wb-count-pill' }, sh.totalRows))),
                          ),
                          (() => {
                            const sheet = originPreview.sheets[activeSheetIdx] || originPreview.sheets[0];
                            if (!sheet || !sheet.rows.length) return h('p', { className: 'weknora-caption' }, t('wbChunksEmpty'));
                            const [headerRow, ...bodyRows] = sheet.rows;
                            return h(Fragment, null,
                              sheet.truncated && h('span', { className: 'weknora-caption' }, t('wbSheetTruncated')),
                              h('div', { className: 'weknora-table-wrap', style: { maxBlockSize: 'calc(100vh - 230px)', overflow: 'auto' } },
                                h('table', { className: 'weknora-sheet-table' },
                                  h('thead', null, h('tr', null,
                                    h('th', { className: 'weknora-sheet-rownum' }, '#'),
                                    headerRow.map((cell, ci) => h('th', { key: ci }, cell || `Col ${ci + 1}`)),
                                  )),
                                  h('tbody', null, bodyRows.map((row, ri) => h('tr', { key: ri },
                                    h('td', { className: 'weknora-sheet-rownum' }, String(ri + 2)),
                                    headerRow.map((_, ci) => h('td', { key: ci }, row[ci] ?? '')),
                                  ))),
                                ),
                              ),
                            );
                          })(),
                        ),
                      )
                      : h('div', { className: 'weknora-wb-reader-wrap' },
                        previewMode === 'origin' && originPreview.loading && h(PendingStatus, { t, labelKey: 'wbPreviewLoading' }),
                        previewMode === 'origin' && originPreview.fallback && h('span', { className: 'weknora-caption' }, t('wbPreviewFallback')),
                        loadingChunks && h(PendingStatus, { t, labelKey: 'pendingDocs' }),
                        !loadingChunks && chunks.length === 0 && h('p', { className: 'weknora-caption' }, t('wbChunksEmpty')),
                        !loadingChunks && chunks.length > 0 && (previewMode === 'origin'
                          ? renderMarkdown(mergedPreviewText, mergedPreviewImages, t, true)
                          : h(Fragment, null,
                            chunks.length > 2 && h('div', { className: 'weknora-input-icon-left', style: { maxInlineSize: '360px' } },
                              h(WkIcon, { name: 'search', size: 13 }),
                              h('input', {
                                type: 'search', className: 'weknora-wb-search-input',
                                value: chunkFilter, placeholder: t('wbChunkFilterPlaceholder'),
                                onChange: e => setChunkFilter(e.target.value),
                              }),
                            ),
                            h('div', { className: 'weknora-chunk-list' },
                              filteredChunks.map((c, idx) => {
                                const contentStr = c.content || '';
                                const estTok = estimateTokenCount(contentStr);
                                return h('div', { key: c.id || idx, className: 'weknora-chunk' },
                                  h('div', { className: 'weknora-chunk-head' },
                                    h('div', { className: 'weknora-row', style: { gap: '8px' } },
                                      h('strong', null, `#${c.index ?? idx}`),
                                      h('span', null, `${contentStr.length} ${t('wbChunkChars')} · ~${estTok} ${t('wbChunkTokens')}`),
                                    ),
                                    h('button', {
                                      type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-sm',
                                      onClick: () => handleAskInChat(chunksDoc.title || chunksDoc.fileName || chunksDoc.id, contentStr),
                                    }, h(WkIcon, { name: 'send', size: 12 }), t('wbChunkAsk')),
                                  ),
                                  renderMarkdown(contentStr, Array.isArray(c.images) ? c.images : [], t, true),
                                );
                              }),
                            ),
                          )),
                      ),
              ),
              previewMode !== 'info' && !isRichOrigin && !isXlsxOrigin && !loadingChunks && !isFaq && (chunksPage > 1 || chunksTotal > chunksPage * 30) && h('div', { className: 'weknora-wb-pager' },
                h('span', { className: 'weknora-caption' }, `${chunksPage} / ${Math.max(1, Math.ceil(chunksTotal / 30))}`),
                h('div', { className: 'weknora-row', style: { gap: '4px' } },
                  h('button', {
                    type: 'button', className: 'weknora-button weknora-button-sm', disabled: chunksPage <= 1,
                    onClick: () => handleViewChunks(chunksDoc, chunksPage - 1),
                  }, t('wbPrevPage')),
                  h('button', {
                    type: 'button', className: 'weknora-button weknora-button-sm', disabled: chunksTotal <= chunksPage * 30,
                    onClick: () => handleViewChunks(chunksDoc, chunksPage + 1),
                  }, t('wbNextPage')),
                ),
              ),
            )
            : h('div', { className: 'weknora-wb-detail-empty' },
              activeKb && h('strong', { style: { fontSize: '15px', color: 'var(--wk-text)' } }, activeKb.name),
              activeKb?.description && h('p', { style: { margin: 0, maxInlineSize: '420px', fontSize: '13px' } }, activeKb.description),
              h('p', { style: { margin: 0, fontSize: '13px' } }, t('wbSelectDocHint')),
            ),
        ),
      ),
    ),
    previewImage && h(ImageDialog, { preview: previewImage, dismiss: setPreviewImage, t }),
  ));
}
