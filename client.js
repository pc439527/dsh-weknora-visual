window.__ModuleLoader__.load({
  id: '@local/dsh-weknora-visual',
  factory(require) {
    const { createElement: h, createContext, Fragment, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } = require('react');
    let createPortal = null;
    try { createPortal = require('react-dom')?.createPortal ?? null; } catch { /* fallback to inline popover */ }
    const DEFAULT_WORKBENCH_ACTIONS = {
      createKb: false,
      addDoc: true,
      manageTags: true,
      download: false,
      delete: false,
    };
    const EMPTY_MODE_OVERRIDES = {
      knowledgeBaseIds: null,
      chatMode: null,
      agentId: null,
      webSearchEnabled: null,
    };
    const pendingModeSaves = new Map();
    const ImageViewer = createContext(null);
    const locale = 'weknora-visual';
    const prefix = '/weknora';
    const dictionaries = {
      en: {
        toggle: 'WeKnora', tooltip: 'Ask WeKnora knowledge bases',
        pending: 'Searching WeKnora…', pendingHint: 'Waiting for WeKnora to retrieve and answer. Use /weknora-search for instant chunk retrieval.',
        pendingSearch: 'Searching chunks in WeKnora…', pendingKbs: 'Loading WeKnora knowledge bases…', pendingStatus: 'Checking WeKnora connection…',
        pendingDocs: 'Loading WeKnora documents…', pendingSave: 'Saving to WeKnora knowledge base…',
        failed: 'WeKnora could not answer.', retry: 'Restore for WeKnora retry', regular: 'Restore for ordinary chat',
        invalid: 'This WeKnora result could not be displayed.', noMatch: 'No matching knowledge was found.',
        truncated: 'Some result content was omitted.', references: 'References', source: 'Source',
        restore: 'Restore question', followUp: 'Continue follow-up', newSession: 'New session',
        modeRag: 'RAG', modeAgent: 'Agent', webSearchBadge: 'Web Search',
        draftInUse: 'The composer already contains a draft.',
        restored: 'Draft inserted into the composer.', image: 'WeKnora image',
        unavailable: 'Image unavailable', enlarge: 'Enlarge image', close: 'Close image',
        searchTitle: 'WeKnora Search', searchEmpty: 'No matching chunks found.', hits: 'hits', score: 'Score',
        kbsTitle: 'WeKnora Knowledge Bases', kbsEmpty: 'No accessible knowledge bases.',
        kbName: 'Name', kbId: 'ID', kbType: 'Type', kbScope: 'Status', kbActive: 'Active', kbFiltered: 'Excluded',
        kbAskAction: 'Ask', kbSearchAction: 'Search', kbDocsAction: 'Docs',
        kbHint: 'Tip: use /weknora --kb <ID or name> <question> to target a specific base.',
        docsTitle: 'WeKnora Documents', docsFaqTitle: 'WeKnora FAQ Entries', docsEmpty: 'No documents found.',
        docTitle: 'Title', docType: 'Type', docStatus: 'Status', docChunks: 'Chunks', docSearchAction: 'Search',
        saveTitle: 'Saved to WeKnora', saveTypeManual: 'Markdown Note', saveTypeUrl: 'Webpage URL',
        saveId: 'Document ID', saveStatus: 'Parse Status', saveKb: 'Knowledge Base', saveSearchAction: 'Search to verify',
        statusTitle: 'WeKnora Status', statusOk: 'Connected', statusErr: 'Not Ready',
        statusUrl: 'Server URL', statusAuth: 'Auth Source', statusLatency: 'Latency', statusKbs: 'Accessible Bases',
        statusAgents: 'Agents', statusVersion: 'Server Version', statusCapabilities: 'Capabilities',
        statusMode: 'Default Mode', statusWrite: 'Write Access', statusWriteOn: 'Enabled', statusWriteOff: 'Read-only',
        authConfig: 'Plugin Settings (API Key)', authNone: 'Not configured',
        statusSetupHint: 'Open DSH Settings → WeKnora Knowledge Base to configure Server URL and API Key.',
        settingsNav: 'WeKnora Knowledge Base',
        settingsDesc: 'Configure your WeKnora server URL and API key. Changes take effect immediately without restarting DSH.',
        settingsLoading: 'Loading WeKnora settings…',
        fieldBaseUrl: 'Server URL', fieldBaseUrlHint: 'Example: https://weknora.example.com (with or without /api/v1)',
        fieldApiKey: 'API Key', fieldApiKeyPlaceholder: 'Enter new API key (leave empty to keep current)',
        fieldApiKeySaved: 'Configured', fieldApiKeyMissing: 'Not set', fieldClearKey: 'Clear saved key',
        fieldApiKeyEnv: 'Fallback Credential Name', fieldApiKeyEnvHint: 'Used when direct API Key is empty (default: WEKNORA_API_KEY)',
        fieldTenantId: 'Tenant ID (Optional)', fieldTenantIdPlaceholder: 'Optional numeric X-Tenant-ID',
        fieldKbs: 'Default Knowledge Bases (Optional)', fieldKbsHint: 'Comma-separated IDs, or click "Test Connection" to pick from accessible bases. Leave empty for all.',
        fieldChatMode: 'Default Chat Mode', fieldChatModeRag: 'Standard RAG (knowledge)', fieldChatModeAgent: 'Agent Chat (agent)',
        fieldDefaultAgent: 'Default Agent ID (Optional)', fieldDefaultAgentHint: 'Click "Test Connection" to load available agents, or enter an agent ID manually.',
        fieldWebSearch: 'Enable Web Search by default (requires server support)',
        fieldAllowWrite: 'Allow writing to knowledge base (Read-only protection)',
        fieldAllowWriteHint: 'Disabled by default to prevent accidental writes. Enable to unlock /weknora-save, weknora_save_note, and weknora_import_url.',
        fieldAdvanced: 'Advanced & Timeout Settings',
        fieldSearchCount: 'Default /weknora-search results',
        fieldReqTimeout: 'Request timeout (ms)', fieldChatTimeout: 'Chat total timeout (ms)', fieldIdleTimeout: 'Stream idle timeout (ms)',
        fieldStorageOrigins: 'Allowed external image HTTPS origins (comma-separated)',
        btnSave: 'Save Settings', btnSaving: 'Saving…', btnTest: 'Test Connection & Load Bases', btnTesting: 'Testing…',
        saveOk: 'Settings saved and applied.', testOk: 'Connected', kbSelectAll: 'Use all bases',
        sidebarTitle: 'WeKnora KB',
        wbBreadcrumb: 'Knowledge Base', wbNewKb: '+ New Base', wbRefresh: 'Refresh', wbAddDoc: '+ Add Document',
        wbDocsCount: 'documents', wbSearchPlaceholder: 'Search document name…', wbAllTags: 'All Tags', wbNewTag: '+ Tag',
        wbColName: 'File Name', wbColTag: 'Tag', wbColStatus: 'Status', wbColActions: 'Actions',
        wbStatusDone: 'Completed', wbStatusProc: 'Processing', wbStatusFail: 'Failed',
        wbViewChunks: 'Preview', wbPreviewFull: 'Full Preview', wbPreviewChunks: 'Chunks', wbDownload: 'Download',
        wbPrevPage: 'Prev', wbNextPage: 'Next',
        wbDelete: 'Delete', wbDeleteConfirm: 'Delete this document from WeKnora?',
        wbTabUpload: 'Upload Files', wbTabUrl: 'Import URL', wbTabNote: 'Markdown Note',
        wbDropHint: 'Click to select or drag & drop files here (PDF, DOCX, XLSX, MD, TXT, etc.)',
        wbUploading: 'Uploading…', wbUploadDone: 'Upload completed',
        wbKbName: 'Knowledge Base Name', wbKbDesc: 'Description (Optional)', wbKbTypeDoc: 'Document Base', wbKbTypeFaq: 'FAQ Base',
        wbCreate: 'Create', wbCancel: 'Cancel', wbSubmit: 'Submit',
        wbNoteTitle: 'Note Title', wbNoteContent: 'Markdown Content', wbUrlLabel: 'Webpage URL',
        wbChunksTitle: 'Document Chunks', wbChunksEmpty: 'No parsed chunks yet.',
        wbEmptyState: 'No documents in this knowledge base yet. Click "+ Add Document" or drag files here to upload.',
        wbNotConfigured: 'WeKnora is not configured yet. Please open Settings → WeKnora Knowledge Base first.',
        wbTabDocs: 'Documents', wbTabWiki: 'Wiki', wbTabGraph: 'Graph',
        wbTreeSearch: 'Filter bases…', wbTreeAllDocs: 'All Documents', wbTreeGroupOn: 'Grouped', wbTreeGroupOff: 'Flat',
        wbTreeToggle: 'Toggle knowledge base tree', wbSelectDocHint: 'Select a document from the list to preview its full content and chunks here.',
        wbTreeEmpty: 'No matching knowledge bases.',
        wikiSearch: 'Search Wiki pages…', wikiIndex: 'Index', wikiKnowledge: 'Knowledge', wikiSummary: 'Summaries',
        wikiEmpty: 'Wiki is not enabled or has no generated pages for this knowledge base yet.',
        wikiRelated: 'Linked Pages', wikiBacklinks: 'Backlinks', wikiUncategorized: 'General',
        graphNodes: 'nodes', graphEdges: 'edges', graphFilterPlaceholder: 'Filter nodes or search entities…',
        graphEntitySearch: 'Entity Search', graphReset: 'Reset', graphOpenWiki: 'Open Wiki Page',
        graphNeighbors: 'Connected Nodes', graphEmpty: 'No graph data available for this knowledge base yet.',
        popoverTitle: 'WeKnora Quick Scope', popoverKbs: 'Target Knowledge Bases', popoverAllKbs: 'Use Settings Default',
        popoverMode: 'Chat Mode', popoverAgent: 'Agent', popoverWebSearch: 'Web Search',
        popoverReset: 'Reset Overrides', popoverLoading: 'Loading bases…', popoverEmptyKbs: 'No bases available (check Settings).',
        popoverToggleAria: 'WeKnora quick options', popoverKbUnit: 'KBs',
        popoverSearchPlaceholder: 'Search knowledge bases…', popoverSearchEmpty: 'No matching knowledge bases.',
        popoverSelectedCount: 'selected', popoverTotalCount: 'total', popoverClearSelection: 'Clear',
        popoverAllLabel: 'All KBs', popoverNoKb: 'Unselected', popoverPickHint: 'Select knowledge base(s) manually',
        tooltipOn: 'Enabled, click to disable', tooltipOff: 'Disabled, click to enable',
        modeLoading: 'Checking WeKnora mode…', modeLoadError: 'Could not read WeKnora mode. Click to retry.',
        modeSaveError: 'Could not confirm the WeKnora change. Click to reload the session state.',
        modeRetry: 'Retry',
        tooltipKbs: 'Knowledge Bases', tooltipMode: 'Mode',
        setSecWorkbench: 'Workbench Button Controls',
        setSecWorkbenchDesc: 'Only checked buttons will be displayed in the WeKnora Knowledge Base workbench.',
        wbActCreateKb: 'Create Knowledge Base (+ New Base)',
        wbActAddDoc: 'Add Documents / FAQ (incl. drag & drop upload)',
        wbActManageTags: 'Tag Management & Batch Tagging',
        wbActDownload: 'Download Original File',
        wbActDelete: 'Delete Operations (Docs / FAQ / Tags / Batch Delete)',
        wbNoticeField: 'Workbench Top Notice (Optional)',
        wbNoticePlaceholder: 'e.g. Please do not upload confidential files. Leave empty to hide.',
        saveToKb: 'Save to KB', savingToKb: 'Saving…', savedToKb: 'Saved to', saveKbSelect: 'Target Base', saveTitleLabel: 'Note Title', saveConfirm: 'Save Note',
        chunksToolTitle: 'WeKnora Document Chunks', wikiToolTitle: 'WeKnora Wiki', graphToolTitle: 'WeKnora Knowledge Graph',
        chunksCount: 'chunks', outLinksLabel: 'Links', inLinksLabel: 'Backlinks',
        pendingChunks: 'Reading WeKnora document chunks…', pendingWiki: 'Reading WeKnora Wiki page…', pendingGraph: 'Querying WeKnora knowledge graph…',
        wbAutoPolling: 'Auto-syncing parse status…', wbSelectedCount: 'selected', wbBatchDelete: 'Batch Delete',
        wbBatchDeleteConfirm: 'Delete selected documents from WeKnora?', wbBatchTag: 'Set Tag', wbClearTag: 'Clear Tag', wbClearSelection: 'Clear',
        wbManageTags: 'Tags', wbTagNamePlaceholder: 'New tag name…', wbTagRename: 'Rename', wbTagDeleteConfirm: 'Delete this tag?', wbTagEmpty: 'No tags yet.',
        wbAddFaq: '+ Add FAQ', wbEditFaq: 'Edit', wbFaqQuestion: 'Standard Question', wbFaqAnswer: 'Answer', wbFaqSimilar: 'Similar Questions (one per line, optional)',
        wbFaqDeleteConfirm: 'Delete this FAQ entry?', wbCopyAsk: 'Copy /weknora', wbAskCopied: 'Copied /weknora prompt to clipboard',
        wbJumpHint: 'Locate in WeKnora Workbench',
        setSecConn: 'Connection & Authentication', setSecConnDesc: 'Configure your WeKnora endpoint and API key.',
        setSecScope: 'Knowledge Scope & Behavior', setSecScopeDesc: 'Default retrieval bases, chat mode, and safety switches.',
        setWebSearchHint: 'Automatically augment RAG/Agent answers with web results when supported by the server.',
        wikiBack: 'Back', wikiForward: 'Forward', wikiToc: 'Outline',
        graphFit: 'Fit', graphHopAll: 'All', graphHop1: '1-Hop', graphHop2: '2-Hop', graphHop3: '3-Hop',
        // Redesign additions
        wbKbSwitch: 'Switch knowledge base', wbKbSearch: 'Search knowledge bases…',
        wbFocusMode: 'Focus reading mode', wbExitFocus: 'Exit focus mode',
        wbSidebarToggle: 'Toggle sidebar', wbFilter: 'Filter', wbBatchSelect: 'Batch select',
        wbFilterAll: 'All', wbFilterProc: 'Processing', wbFilterErr: 'Error',
        wbPreviewOrigin: 'Original', wbPreviewInfo: 'Info', wbPreviewLoading: 'Loading original file…',
        wbPreviewFallback: 'Showing extracted text preview', wbMoreActions: 'More actions',
        wbInfoTitle: 'Title', wbInfoFileName: 'File Name', wbInfoType: 'Type', wbInfoStatus: 'Parse Status',
        wbInfoSize: 'File Size', wbInfoChunks: 'Chunks', wbInfoTag: 'Tag', wbInfoCreated: 'Created', wbInfoUpdated: 'Updated', wbInfoId: 'Document ID',
        wikiConcept: 'Concept', wikiEntity: 'Entity', wikiUpdatedAt: 'Updated', wikiSources: 'Source Documents',
        graphModeGlobal: 'Global Graph', graphModeLocal: 'Local Graph', graphModeCluster: 'Cluster Graph',
        graphSearchPlaceholder: 'Search nodes…', graphLayout: 'Fit', graphFilter: 'Filter', graphExpandLocal: 'Explore Local Graph',
        graphLocalHint: 'Select a node to explore its 1–3 hop neighborhood', graphClusterOther: 'Other',
        setTabConn: 'Connection', setTabKb: 'Knowledge Base', setTabWorkbench: 'Workbench', setTabAdvanced: 'Advanced',
        setFallbackGroup: 'Fallback Credential & Tenant Settings',
        setAllowWriteSimple: 'Allow writing to knowledge base',
        setBtnTestSimple: 'Test Connection', setResetChanges: 'Cancel', setShowKey: 'Show key', setHideKey: 'Hide key',
        setKbSearchPlaceholder: 'Search knowledge bases…', setKbAllSelected: 'All accessible bases (default)',
      },
      zh: {
        toggle: 'WeKnora', tooltip: '向 WeKnora 知识库提问',
        pending: '正在检索知识并生成回答…', pendingHint: '正在等待 WeKnora 服务端返回；如需秒级查原文/表格/配图，可使用 /weknora-search。',
        pendingSearch: '正在检索 WeKnora 知识库切片…', pendingKbs: '正在获取 WeKnora 知识库列表…', pendingStatus: '正在检测 WeKnora 连接状态…',
        pendingDocs: '正在获取 WeKnora 文档清单…', pendingSave: '正在写入 WeKnora 知识库…',
        failed: 'WeKnora 未能回答。', retry: '恢复问题以重试 WeKnora', regular: '恢复为普通对话草稿',
        invalid: '无法显示此 WeKnora 结果。', noMatch: '没有找到匹配的知识。',
        truncated: '部分结果内容已省略。', references: '参考资料', source: '来源',
        restore: '恢复问题', followUp: '继续追问', newSession: '新开会话',
        modeRag: 'RAG', modeAgent: 'Agent', webSearchBadge: '联网',
        draftInUse: '输入框中已有草稿。',
        restored: '已写入输入框。', image: 'WeKnora 图片',
        unavailable: '图片无法显示', enlarge: '放大图片', close: '关闭图片',
        searchTitle: 'WeKnora 知识检索', searchEmpty: '未检索到匹配的知识切片。', hits: '条命中', score: '相关度',
        kbsTitle: 'WeKnora 知识库列表', kbsEmpty: '当前 API Key 下没有可见的知识库。',
        kbName: '名称', kbId: 'ID', kbType: '类型', kbScope: '状态', kbActive: '默认启用', kbFiltered: '未纳入默认',
        kbAskAction: '提问', kbSearchAction: '检索', kbDocsAction: '文档',
        kbHint: '提示：可用 /weknora --kb <ID或名称> <问题> 或 /weknora-docs --kb <ID或名称> 浏览文档。',
        docsTitle: 'WeKnora 文档清单', docsFaqTitle: 'WeKnora FAQ 条目', docsEmpty: '该知识库下暂无匹配文档。',
        docTitle: '标题', docType: '类型', docStatus: '状态', docChunks: '分块', docSearchAction: '检索',
        saveTitle: '已沉淀至 WeKnora', saveTypeManual: 'Markdown 笔记', saveTypeUrl: '网页抓取',
        saveId: '文档 ID', saveStatus: '解析状态', saveKb: '目标知识库', saveSearchAction: '检索验证',
        statusTitle: 'WeKnora 状态诊断', statusOk: '连接正常', statusErr: '未就绪',
        statusUrl: '服务地址', statusAuth: '鉴权方式', statusLatency: '响应耗时', statusKbs: '可见知识库',
        statusAgents: '智能体', statusVersion: '服务端版本', statusCapabilities: '服务端能力',
        statusMode: '默认模式', statusWrite: '写入权限', statusWriteOn: '已开启', statusWriteOff: '只读保护',
        authConfig: '设置页（直接填写 API Key）', authNone: '未配置',
        statusSetupHint: '请打开 DSH「设置 → WeKnora 知识库」填写服务地址和 API Key（保存后立即生效）。',
        settingsNav: 'WeKnora 知识库',
        settingsDesc: '配置 WeKnora 服务地址与 API Key，保存后立即生效，无需重启 DSH。',
        settingsLoading: '正在加载 WeKnora 设置…',
        fieldBaseUrl: 'WeKnora 服务地址', fieldBaseUrlHint: '例如 https://weknora.example.com（末尾可带或不带 /api/v1）',
        fieldApiKey: 'WeKnora API Key', fieldApiKeyPlaceholder: '输入新的 API Key（留空则保持当前已保存密钥）',
        fieldApiKeySaved: '已配置', fieldApiKeyMissing: '未配置', fieldClearKey: '清除已保存密钥',
        fieldApiKeyEnv: '备用凭证 / 环境变量名', fieldApiKeyEnvHint: '上方 API Key 留空时自动读取（默认 WEKNORA_API_KEY）',
        fieldTenantId: '租户 ID（可选）', fieldTenantIdPlaceholder: '可选，数字格式的 X-Tenant-ID',
        fieldKbs: '默认检索知识库（可选）', fieldKbsHint: '逗号分隔的知识库 ID，或点击下方「测试连接」后直接勾选；留空表示检索全部可见知识库。',
        fieldChatMode: '默认对话模式', fieldChatModeRag: '标准 RAG 问答（knowledge）', fieldChatModeAgent: '智能体对话（agent）',
        fieldDefaultAgent: '默认智能体 ID（可选）', fieldDefaultAgentHint: '点击「测试连接」可自动拉取可用智能体，也可手动填写 ID。',
        fieldWebSearch: '默认开启联网搜索（需 WeKnora 服务端支持）',
        fieldAllowWrite: '允许写入知识库（只读保护开关）',
        fieldAllowWriteHint: '默认关闭以防误写知识库；开启后才允许使用 /weknora-save 以及 weknora_save_note / weknora_import_url 工具。',
        fieldAdvanced: '高级与超时设置',
        fieldSearchCount: '/weknora-search 默认返回条数',
        fieldReqTimeout: '普通请求超时（毫秒）', fieldChatTimeout: '问答总超时（毫秒）', fieldIdleTimeout: '流空闲超时（毫秒）',
        fieldStorageOrigins: '外部公开图片 HTTPS 源（逗号分隔，可选）',
        btnSave: '保存设置', btnSaving: '保存中…', btnTest: '测试连接并拉取知识库', btnTesting: '测试中…',
        saveOk: '设置已保存并立即生效。', testOk: '连接成功', kbSelectAll: '恢复默认（全部知识库）',
        sidebarTitle: 'WeKnora 知识库',
        wbBreadcrumb: '知识库', wbNewKb: '+ 新建知识库', wbRefresh: '刷新', wbAddDoc: '+ 添加文档',
        wbDocsCount: '个文档', wbSearchPlaceholder: '搜索文档名称…', wbAllTags: '全部标签', wbNewTag: '+ 标签',
        wbColName: '文件名', wbColTag: '标签', wbColStatus: '状态', wbColActions: '操作',
        wbStatusDone: '已完成', wbStatusProc: '解析中', wbStatusFail: '失败',
        wbViewChunks: '预览', wbPreviewFull: '全文预览', wbPreviewChunks: '分块视图', wbDownload: '下载原文件',
        wbPrevPage: '上一页', wbNextPage: '下一页',
        wbDelete: '删除', wbDeleteConfirm: '确认从 WeKnora 删除该文档吗？此操作不可恢复。',
        wbTabUpload: '上传文件', wbTabUrl: '网页导入', wbTabNote: '新建笔记',
        wbDropHint: '点击选择或拖拽文件到此处上传（支持 PDF、DOCX、XLSX、MD、TXT 等）',
        wbUploading: '上传中…', wbUploadDone: '上传完成',
        wbKbName: '知识库名称', wbKbDesc: '描述（可选）', wbKbTypeDoc: '文档知识库', wbKbTypeFaq: 'FAQ 问答库',
        wbCreate: '创建', wbCancel: '取消', wbSubmit: '提交入库',
        wbNoteTitle: '笔记标题', wbNoteContent: 'Markdown 正文内容', wbUrlLabel: '网页链接 URL',
        wbChunksTitle: '文档分块预览', wbChunksEmpty: '暂无已解析分块。',
        wbEmptyState: '当前知识库暂无文档，点击右上角「+ 添加文档」或直接拖拽文件到此处上传。',
        wbNotConfigured: '尚未配置 WeKnora 服务地址或 API Key，请先前往「设置 → WeKnora 知识库」完成配置。',
        wbTabDocs: '文档', wbTabWiki: 'Wiki', wbTabGraph: '图谱',
        wbTreeSearch: '筛选知识库…', wbTreeAllDocs: '全部文档', wbTreeGroupOn: '分组', wbTreeGroupOff: '平铺',
        wbTreeToggle: '展开/收起知识库树', wbSelectDocHint: '点击中间列表中的任意文档，即可在此查看全文预览、配图与分块内容。',
        wbTreeEmpty: '未找到匹配的知识库。',
        wikiSearch: '搜索 Wiki 页面…', wikiIndex: '索引', wikiKnowledge: '知识', wikiSummary: '摘要',
        wikiEmpty: '当前知识库尚未开启 Wiki 或暂无已生成的 Wiki 页面。',
        wikiRelated: '关联页面', wikiBacklinks: '反向链接', wikiUncategorized: '未分类',
        graphNodes: '个节点', graphEdges: '条关系', graphFilterPlaceholder: '筛选节点或输入实体名检索…',
        graphEntitySearch: '实体图谱检索', graphReset: '重置视图', graphOpenWiki: '打开 Wiki 页面',
        graphNeighbors: '相邻节点', graphEmpty: '当前知识库暂无图谱数据（需在 WeKnora 中开启 Wiki 或图谱提取）。',
        popoverTitle: 'WeKnora 快捷作用域', popoverKbs: '当前检索知识库', popoverAllKbs: '沿用设置页默认',
        popoverMode: '问答模式', popoverAgent: '智能体', popoverWebSearch: '开启联网搜索',
        popoverReset: '恢复默认', popoverLoading: '正在加载知识库…', popoverEmptyKbs: '暂无可用知识库（请先在设置页配置）。',
        popoverToggleAria: 'WeKnora 快捷选项', popoverKbUnit: '库',
        popoverSearchPlaceholder: '搜索知识库名称…', popoverSearchEmpty: '未找到匹配的知识库。',
        popoverSelectedCount: '已选', popoverTotalCount: '共', popoverClearSelection: '清空',
        popoverAllLabel: '全部库', popoverNoKb: '未选库', popoverPickHint: '请手动勾选要检索的知识库',
        tooltipOn: '已开启，点击关闭', tooltipOff: '当前关闭，点击开启',
        modeLoading: '正在读取当前会话的 WeKnora 状态…', modeLoadError: '无法读取 WeKnora 状态，点击重试。',
        modeSaveError: '无法确认 WeKnora 设置已保存，点击重新读取当前会话状态。',
        modeRetry: '重试',
        tooltipKbs: '当前知识库', tooltipMode: '问答模式',
        setSecWorkbench: '工作台按钮显示控制',
        setSecWorkbenchDesc: '仅勾选的操作按钮会在「WeKnora 知识库」工作台前端显示，未勾选的按钮将被隐藏。',
        wbActCreateKb: '新建知识库（+ 新建知识库）',
        wbActAddDoc: '添加文档 / 新增 FAQ（含拖拽上传与编辑）',
        wbActManageTags: '标签管理（含批量打标）',
        wbActDownload: '下载原文件',
        wbActDelete: '删除操作（删除文档 / FAQ / 标签 / 批量删除）',
        wbNoticeField: '工作台顶部文字通知（可选）',
        wbNoticePlaceholder: '例如：请勿上传涉密文档，每周五晚例行维护；留空则不显示',
        saveToKb: '存入知识库', savingToKb: '正在存入…', savedToKb: '已存入', saveKbSelect: '目标知识库', saveTitleLabel: '笔记标题', saveConfirm: '确认入库',
        chunksToolTitle: 'WeKnora 文档分块', wikiToolTitle: 'WeKnora Wiki 页面', graphToolTitle: 'WeKnora 知识图谱',
        chunksCount: '个分块', outLinksLabel: '关联页面', inLinksLabel: '反向链接',
        pendingChunks: '正在读取 WeKnora 文档分块…', pendingWiki: '正在读取 WeKnora Wiki 页面…', pendingGraph: '正在检索 WeKnora 知识图谱…',
        wbAutoPolling: '解析中，自动同步进度…', wbSelectedCount: '项已选', wbBatchDelete: '批量删除',
        wbBatchDeleteConfirm: '确认批量删除已选文档吗？此操作不可恢复。', wbBatchTag: '批量打标', wbClearTag: '清除标签', wbClearSelection: '取消选择',
        wbManageTags: '标签管理', wbTagNamePlaceholder: '输入新标签名称…', wbTagRename: '重命名', wbTagDeleteConfirm: '确认删除该标签吗？', wbTagEmpty: '当前知识库暂无标签。',
        wbAddFaq: '+ 新增 FAQ', wbEditFaq: '编辑', wbFaqQuestion: '标准问题', wbFaqAnswer: '标准答案', wbFaqSimilar: '相似问法（每行一条，可选）',
        wbFaqDeleteConfirm: '确认删除该 FAQ 条目吗？', wbCopyAsk: '复制提问命令', wbAskCopied: '已复制 /weknora 提问命令到剪贴板',
        wbJumpHint: '在工作台定位此文档',
        setSecConn: '服务连接与鉴权', setSecConnDesc: '配置 WeKnora 服务地址与访问凭证，支持直接填写密钥或引用 DSH 凭证。',
        setSecScope: '知识库范围与默认行为', setSecScopeDesc: '设置默认检索的知识库、问答模式以及写入安全保护。',
        setWebSearchHint: '开启后将在支持联网的 WeKnora 服务端默认附带网页检索结果。',
        wikiBack: '后退', wikiForward: '前进', wikiToc: '本页目录',
        graphFit: '适配视图', graphHopAll: '全图', graphHop1: '1层', graphHop2: '2层', graphHop3: '3层',
        // Redesign additions
        wbKbSwitch: '切换知识库', wbKbSearch: '搜索知识库…',
        wbFocusMode: '专注阅读模式', wbExitFocus: '退出专注模式',
        wbSidebarToggle: '展开/收起侧栏', wbFilter: '筛选', wbBatchSelect: '批量选择',
        wbFilterAll: '全部', wbFilterProc: '处理中', wbFilterErr: '异常',
        wbPreviewOrigin: '原文预览', wbPreviewInfo: '文档信息', wbPreviewLoading: '正在加载原文件预览…',
        wbPreviewFallback: '原文件无法直接渲染，已回退为解析全文', wbMoreActions: '更多操作',
        wbInfoTitle: '文档标题', wbInfoFileName: '原始文件名', wbInfoType: '文件类型', wbInfoStatus: '解析状态',
        wbInfoSize: '文件大小', wbInfoChunks: '分块数量', wbInfoTag: '所属标签', wbInfoCreated: '创建时间', wbInfoUpdated: '更新时间', wbInfoId: '文档 ID',
        wikiConcept: '概念', wikiEntity: '实体', wikiUpdatedAt: '更新于', wikiSources: '来源文档',
        graphModeGlobal: '全局图谱', graphModeLocal: '局部图谱', graphModeCluster: '聚类图谱',
        graphSearchPlaceholder: '搜索节点…', graphLayout: '适配视图', graphFilter: '筛选', graphExpandLocal: '展开局部图谱',
        graphLocalHint: '点击任意节点以展开 1～3 层关联关系', graphClusterOther: '其他领域',
        setTabConn: '服务连接', setTabKb: '知识库', setTabWorkbench: '工作台', setTabAdvanced: '高级设置',
        setFallbackGroup: '备用凭证与租户设置',
        setAllowWriteSimple: '允许写入知识库',
        setBtnTestSimple: '测试连接', setResetChanges: '取消', setShowKey: '显示密钥', setHideKey: '隐藏密钥',
        setKbSearchPlaceholder: '搜索知识库名称…', setKbAllSelected: '全部可见知识库（默认）',
      },
    };

    const styles = `
      .weknora-wb, .weknora-settings, .weknora-popover, .weknora-card, .weknora-tool-card {
        --wk-bg: var(--dsw-alias-bg-base, #161618);
        --wk-sidebar: color-mix(in srgb, var(--dsw-alias-markdown-code-block, #1C1C1F) 55%, var(--dsw-alias-bg-base, #161618));
        --wk-surface: var(--dsw-alias-bg-elevated, var(--dsw-alias-markdown-code-block, #252528));
        --wk-hover: color-mix(in srgb, var(--dsw-alias-label-primary, #F2F2F3) 5%, transparent);
        --wk-border: var(--dsw-alias-border-l1, rgba(255, 255, 255, 0.08));
        --wk-text: var(--dsw-alias-label-primary, #F2F2F3);
        --wk-text-2: var(--dsw-alias-label-secondary, #A1A1AA);
        --wk-text-3: var(--dsw-alias-label-caption, #8B8B95);
        --wk-accent: #22C55E;
        --wk-accent-strong: #16A34A;
        --wk-accent-bg: rgba(34, 197, 94, 0.08);
        --wk-accent-bg-hover: rgba(34, 197, 94, 0.14);
        --wk-danger: var(--dsw-alias-state-error-primary, #F87171);
        --wk-radius-sm: 6px;
        --wk-radius-md: 8px;
        --wk-radius-lg: 10px;
        --wk-ease: 150ms ease-out;
      }
      .weknora-button { min-block-size: 30px; min-inline-size: 30px; padding: 0 10px;
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        border: 1px solid var(--dsw-alias-border-l1, rgba(255,255,255,0.08)); border-radius: 6px;
        background: transparent; color: var(--dsw-alias-label-primary, #F2F2F3); font: inherit; font-size: 13px;
        cursor: pointer; transition: background-color 150ms ease-out, border-color 150ms ease-out, color 150ms ease-out; }
      .weknora-button-sm { min-block-size: 26px; min-inline-size: 26px; padding: 0 8px; font-size: 12px; }
      .weknora-button-ghost { border-color: transparent; background: transparent; color: var(--wk-text-2, var(--dsw-alias-label-caption)); }
      .weknora-button-ghost:hover:not(:disabled) { background: var(--wk-hover, rgba(255,255,255,0.05)); color: var(--wk-text, var(--dsw-alias-label-primary)); }
      .weknora-button-icon { min-inline-size: 30px; inline-size: 30px; padding: 0; }
      .weknora-button-icon.weknora-button-sm { min-inline-size: 26px; inline-size: 26px; }
      .weknora-toggle { display: inline-flex; align-items: center; gap: 5px; transition: border-color 150ms ease-out, background-color 150ms ease-out, color 150ms ease-out; }
      .weknora-toggle svg { flex: none; }
      .weknora-toggle-dot { inline-size: 6px; block-size: 6px; border-radius: 50%; background: #22c55e; flex: none; }
      .weknora-toggle[aria-pressed="true"] { border-color: color-mix(in srgb, #22c55e 55%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, #22c55e 14%, transparent); }
      .weknora-button:hover:not(:disabled), .weknora-button[aria-pressed="true"] {
        background: var(--wk-hover, var(--dsw-alias-markdown-code-block)); }
      .weknora-button:disabled { opacity: .45; cursor: default; }
      .weknora-button:focus-visible, .weknora-card :is(summary, a, button):focus-visible {
        outline: 2px solid #22c55e; outline-offset: 2px; }
      .weknora-btn-primary { background: #22c55e; color: #052e16; border-color: #22c55e; font-weight: 600; padding: 0 12px; }
      .weknora-btn-primary:hover:not(:disabled) { background: #16a34a; border-color: #16a34a; color: #fff; }
      .weknora-btn-danger { color: var(--wk-danger, #f87171); }
      .weknora-btn-danger:hover:not(:disabled) { background: rgba(248, 113, 113, 0.1); border-color: rgba(248, 113, 113, 0.35); color: #f87171; }

      /* Chat cards & Markdown */
      .weknora-card { display: grid; gap: 10px; min-inline-size: 0; padding: 12px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px;
        color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
      .weknora-tool-card { display: grid; gap: 8px; padding: 8px 10px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px;
        color: var(--dsw-alias-label-primary); font-size: 0.92em; }
      .weknora-tool-thumb { display: grid; gap: 4px; max-inline-size: 244px; }
      .weknora-tool-thumb-cap { font-size: 11px; color: var(--dsw-alias-label-caption);
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-hidden-fence { display: none !important; }
      .weknora-inline-gallery { display: flex; flex-wrap: wrap; gap: 12px; margin: 12px 0; align-items: flex-start; }
      .weknora-inline-figure { margin: 0; display: inline-grid; gap: 6px; padding: 8px;
        max-inline-size: min(620px, 100%);
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px;
        background: var(--dsw-alias-markdown-code-block);
        transition: border-color 150ms ease-out, box-shadow 150ms ease-out; }
      .weknora-inline-figure:hover {
        border-color: color-mix(in srgb, var(--dsw-alias-label-primary) 28%, var(--dsw-alias-border-l1));
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06); }
      .weknora-inline-figure img { display: block; max-inline-size: 100%; max-block-size: 420px;
        border-radius: 6px; object-fit: contain; cursor: zoom-in; background: rgba(255, 255, 255, 0.02); }
      .weknora-inline-figure figcaption { font-size: 12px; line-height: 1.45; color: var(--dsw-alias-label-caption);
        overflow-wrap: anywhere; }
      .weknora-header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
      .weknora-badge { display: inline-flex; align-items: center; gap: 4px; padding: 1px 7px; font-size: 11.5px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px;
        color: var(--dsw-alias-label-caption); line-height: 1.5; }
      .weknora-badge-ok { color: #22c55e; border-color: color-mix(in srgb, #22c55e 40%, transparent); background: rgba(34, 197, 94, 0.08); }
      .weknora-badge-err { color: var(--dsw-alias-state-error-primary, #f87171); border-color: color-mix(in srgb, #f87171 40%, transparent); background: rgba(248, 113, 113, 0.08); }
      .weknora-card :is(p, pre, blockquote, h3, h4, h5, h6) { margin: 0; }
      .weknora-question, .weknora-excerpt { white-space: pre-wrap; }
      .weknora-caption { color: var(--wk-text-3, var(--dsw-alias-label-caption)); font-size: 12px; }
      .weknora-error { color: var(--wk-danger, var(--dsw-alias-state-error-primary)); white-space: pre-wrap; font-size: 13px; }
      .weknora-ok { color: #22c55e; }

      /* Fixed Markdown typography (compact, Notion/Obsidian reading rhythm) */
      .weknora-body { display: grid; gap: 12px; min-inline-size: 0; font-size: 15px; line-height: 1.75; color: var(--wk-text, var(--dsw-alias-label-primary)); }
      .weknora-card .weknora-body { font-size: 14px; line-height: 1.6; gap: 8px; }
      .weknora-body :is(p, pre, blockquote, h1, h2, h3, h4, h5, h6, ul, ol, hr) { margin: 0; }
      .weknora-body h1 { font-size: 26px; font-weight: 600; line-height: 1.3; margin-top: 8px; letter-spacing: -0.015em; }
      .weknora-body h2 { font-size: 20px; font-weight: 600; line-height: 1.35; margin-top: 12px; padding-bottom: 4px; border-bottom: 1px solid var(--wk-border); scroll-margin-top: 16px; }
      .weknora-body h3 { font-size: 17px; font-weight: 600; line-height: 1.4; margin-top: 8px; scroll-margin-top: 16px; }
      .weknora-body h4, .weknora-body h5, .weknora-body h6 { font-size: 15px; font-weight: 600; line-height: 1.45; margin-top: 6px; scroll-margin-top: 16px; }
      .weknora-body :is(ol, ul) { padding-inline-start: 22px; display: grid; gap: 4px; }
      .weknora-body li { line-height: 1.7; }
      .weknora-body blockquote { border-inline-start: 2px solid #22c55e; padding: 2px 12px; color: var(--wk-text-2, var(--dsw-alias-label-caption)); background: var(--wk-hover); border-radius: 0 6px 6px 0; }
      .weknora-body pre { background: var(--dsw-alias-markdown-code-block); overflow: auto; padding: 10px 12px; border-radius: 8px; font-size: 13px; line-height: 1.55; border: 1px solid var(--wk-border); }
      .weknora-body code { background: var(--dsw-alias-markdown-code-block); padding: 1px 5px; border-radius: 4px; font-size: 0.88em; }
      .weknora-body pre code { background: transparent; padding: 0; }
      .weknora-code-block { display: grid; gap: 4px; min-inline-size: 0; }
      .weknora-code-lang { font-size: 11px; color: var(--wk-text-3); text-transform: uppercase; letter-spacing: 0.04em; }
      .weknora-body a { color: #4ade80; text-decoration: none; border-bottom: 1px solid rgba(74, 222, 128, 0.35); }
      .weknora-body a:hover { border-bottom-color: #4ade80; }
      .weknora-hr { border: 0; border-top: 1px solid var(--wk-border); margin: 4px 0; }
      .weknora-table-wrap { overflow-x: auto; max-inline-size: 100%; border-radius: 8px; border: 1px solid var(--wk-border); }
      .weknora-table { border-collapse: collapse; inline-size: 100%; font-size: 13.5px; }
      .weknora-table :is(th, td) { border-bottom: 1px solid var(--wk-border); padding: 7px 10px; text-align: start; vertical-align: top; }
      .weknora-table th { background: var(--dsw-alias-markdown-code-block); font-weight: 600; color: var(--wk-text-2); font-size: 12.5px; }
      .weknora-table tr:last-child td { border-bottom: 0; }

      .weknora-ref-list { margin: 6px 0 0; padding-inline-start: 20px; display: grid; gap: 10px; }
      .weknora-ref-item { display: grid; gap: 4px; }
      .weknora-chunk-list { display: grid; gap: 10px; max-inline-size: 800px; }
      .weknora-chunk { display: grid; gap: 8px; padding: 12px 14px; border: 1px solid var(--wk-border); border-radius: 10px; background: color-mix(in srgb, var(--wk-surface) 45%, transparent); }
      .weknora-chunk-head { display: flex; align-items: center; justify-content: space-between; font-size: 11.5px; color: var(--wk-text-3); }
      .weknora-kv { display: grid; grid-template-columns: 120px 1fr; gap: 8px 16px; font-size: 13.5px; }
      .weknora-kv dt { color: var(--wk-text-3); }
      .weknora-kv dd { margin: 0; word-break: break-all; color: var(--wk-text); }
      .weknora-actions { display: inline-flex; gap: 6px; flex-wrap: wrap; align-items: center; }
      .weknora-gallery { display: flex; flex-wrap: wrap; gap: 8px; margin-block-start: 4px; }
      .weknora-image { display: inline-block; vertical-align: middle; padding: 2px; max-inline-size: 100%; }
      .weknora-image img { display: block; max-inline-size: min(240px, 100%); max-block-size: 180px; border-radius: inherit; object-fit: contain; }
      .weknora-dialog { max-inline-size: min(90vw, 1200px); max-block-size: 90dvh; padding: 14px;
        border: 1px solid var(--wk-border); border-radius: 10px;
        background: var(--wk-surface, #252528); color: var(--wk-text, #F2F2F3); }
      .weknora-dialog img { display: block; max-inline-size: 100%; max-block-size: 74dvh; object-fit: contain; margin-block-start: 8px; }
      .weknora-card summary { min-block-size: 24px; cursor: pointer; }
      .weknora-card footer { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
      .weknora-pending { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 8px; color: var(--wk-text-2); font-size: 13px; }
      .weknora-spinner { inline-size: 14px; block-size: 14px; flex: none;
        border: 2px solid var(--wk-border); border-top-color: #22c55e;
        border-radius: 50%; animation: weknora-spin 850ms linear infinite; }
      @keyframes weknora-spin { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .weknora-spinner { animation-duration: 2400ms; } }
      .weknora-elapsed { font-variant-numeric: tabular-nums; }
      .weknora-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
      .weknora-grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; align-items: start; }
      .weknora-field { display: grid; gap: 6px; align-content: start; }
      .weknora-field label { font-weight: 500; font-size: 13px; color: var(--wk-text); }
      .weknora-input { inline-size: 100%; box-sizing: border-box; block-size: 34px; padding: 0 10px;
        border: 1px solid var(--wk-border); border-radius: 6px;
        background: var(--dsw-alias-markdown-code-block, #1C1C1F); color: var(--wk-text); font: inherit; font-size: 13px;
        transition: border-color 150ms ease-out, box-shadow 150ms ease-out; }
      textarea.weknora-input { block-size: auto; padding: 8px 10px; }
      .weknora-input:focus-visible { outline: none; border-color: #22c55e;
        box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.22); }
      .weknora-input-wrap { position: relative; display: flex; align-items: center; }
      .weknora-input-wrap .weknora-input { padding-inline-end: 34px; }
      .weknora-input-icon-left { position: relative; display: flex; align-items: center; flex: 1; min-inline-size: 0; }
      .weknora-input-icon-left > svg { position: absolute; left: 9px; color: var(--wk-text-3); pointer-events: none; flex: none; }
      .weknora-input-icon-left > input { padding-inline-start: 30px; }
      .weknora-input-action { position: absolute; right: 4px; border: 0; background: transparent; color: var(--wk-text-3);
        inline-size: 26px; block-size: 26px; border-radius: 5px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
      .weknora-input-action:hover { color: var(--wk-text); background: var(--wk-hover); }

      /* Dropdown / Menu */
      .weknora-menu-anchor { position: relative; display: inline-flex; }
      .weknora-dropdown { position: absolute; top: calc(100% + 6px); left: 0; z-index: 80; min-inline-size: 220px;
        max-inline-size: min(320px, 90vw); padding: 6px; border-radius: 10px;
        border: 1px solid var(--wk-border); background: var(--wk-surface);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.36), 0 2px 8px rgba(0, 0, 0, 0.18);
        display: flex; flex-direction: column; gap: 4px; }
      .weknora-dropdown.is-right { left: auto; right: 0; }
      .weknora-dropdown-list { max-block-size: 260px; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 2px; }
      .weknora-dropdown-item { display: flex; align-items: center; justify-content: space-between; gap: 8px;
        width: 100%; min-block-size: 32px; padding: 0 8px; border: 0; border-radius: 6px; background: transparent;
        color: var(--wk-text); font: inherit; font-size: 13px; text-align: start; cursor: pointer;
        transition: background-color 150ms ease-out; }
      .weknora-dropdown-item:hover { background: var(--wk-hover); }
      .weknora-dropdown-item.is-active { background: var(--wk-accent-bg); color: #22c55e; font-weight: 500; }
      .weknora-dropdown-item.is-danger { color: var(--wk-danger); }
      .weknora-dropdown-item.is-danger:hover { background: rgba(248, 113, 113, 0.1); }
      .weknora-dropdown-sep { height: 1px; background: var(--wk-border); margin: 3px 4px; }
      .weknora-dropdown-label { font-size: 11px; font-weight: 600; color: var(--wk-text-3); padding: 4px 8px 2px; text-transform: uppercase; letter-spacing: 0.04em; }

      /* Switch */
      .weknora-switch { position: relative; inline-size: 36px; block-size: 20px; flex: none; display: inline-block; }
      .weknora-switch input { position: absolute; opacity: 0; width: 0; height: 0; }
      .weknora-switch-track { position: absolute; inset: 0; border-radius: 999px;
        background: color-mix(in srgb, var(--wk-text-3) 35%, transparent); transition: background-color 150ms ease-out; }
      .weknora-switch-track::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px;
        border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.3); transition: transform 150ms ease-out; }
      .weknora-switch input:checked + .weknora-switch-track { background: #22c55e; }
      .weknora-switch input:checked + .weknora-switch-track::after { transform: translateX(16px); }
      .weknora-switch input:focus-visible + .weknora-switch-track { outline: 2px solid #22c55e; outline-offset: 2px; }

      /* Settings (macOS grouped tabs + sticky footer) */
      .weknora-settings { display: flex; flex-direction: column; min-block-size: 0; max-inline-size: 720px; color: var(--wk-text); }
      .weknora-set-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 12px; }
      .weknora-set-title { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 16px; font-weight: 600; }
      .weknora-set-status-pill { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; padding: 2px 9px; border-radius: 999px;
        border: 1px solid var(--wk-border); color: var(--wk-text-2); }
      .weknora-set-status-pill.is-ok { color: #4ade80; border-color: rgba(34, 197, 94, 0.35); background: rgba(34, 197, 94, 0.08); }
      .weknora-set-tabs { display: flex; align-items: center; gap: 4px; border-bottom: 1px solid var(--wk-border); margin-bottom: 18px; }
      .weknora-set-tab { position: relative; padding: 8px 12px; border: 0; background: transparent; color: var(--wk-text-2);
        font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; transition: color 150ms ease-out; }
      .weknora-set-tab:hover { color: var(--wk-text); }
      .weknora-set-tab.is-active { color: var(--wk-text); }
      .weknora-set-tab.is-active::after { content: ''; position: absolute; left: 8px; right: 8px; bottom: -1px; height: 2px; border-radius: 2px; background: #22c55e; }
      .weknora-set-body { display: grid; gap: 16px; padding-bottom: 20px; }
      .weknora-set-section { display: grid; gap: 14px; padding: 16px; border: 1px solid var(--wk-border); border-radius: 10px;
        background: color-mix(in srgb, var(--wk-surface) 38%, transparent); }
      .weknora-set-banner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 12px; border-radius: 8px; font-size: 12.5px; border: 1px solid var(--wk-border); }
      .weknora-set-banner.is-ok { border-color: rgba(34, 197, 94, 0.35); background: rgba(34, 197, 94, 0.08); color: #4ade80; }
      .weknora-set-banner.is-err { border-color: rgba(248, 113, 113, 0.35); background: rgba(248, 113, 113, 0.08); color: #f87171; }
      .weknora-set-switches { display: grid; }
      .weknora-set-switch-row { display: flex; align-items: center; justify-content: space-between; gap: 16px;
        padding: 11px 0; border-bottom: 1px solid var(--wk-border); cursor: pointer; }
      .weknora-set-switch-row:first-child { padding-top: 2px; }
      .weknora-set-switch-row:last-child { border-bottom: 0; padding-bottom: 2px; }
      .weknora-set-switch-meta { display: grid; gap: 2px; min-inline-size: 0; }
      .weknora-set-switch-title { font-size: 13.5px; font-weight: 500; color: var(--wk-text); }
      .weknora-set-details { border: 1px solid var(--wk-border); border-radius: 8px; overflow: hidden; }
      .weknora-set-details > summary { list-style: none; display: flex; align-items: center; gap: 6px;
        padding: 10px 12px; font-size: 13px; font-weight: 500; color: var(--wk-text-2); cursor: pointer; user-select: none; }
      .weknora-set-details > summary::-webkit-details-marker { display: none; }
      .weknora-set-details > summary::before { content: '▸'; font-size: 11px; color: var(--wk-text-3); transition: transform 150ms ease-out; }
      .weknora-set-details[open] > summary::before { transform: rotate(90deg); }
      .weknora-set-details > summary:hover { color: var(--wk-text); background: var(--wk-hover); }
      .weknora-set-details-body { display: grid; gap: 12px; padding: 12px; border-top: 1px solid var(--wk-border); }
      .weknora-set-footer { position: sticky; bottom: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 12px 0 4px; margin-top: 8px; border-top: 1px solid var(--wk-border);
        background: var(--wk-bg); }
      .weknora-set-kb-trigger { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%;
        min-block-size: 34px; padding: 4px 10px; border: 1px solid var(--wk-border); border-radius: 6px;
        background: var(--dsw-alias-markdown-code-block, #1C1C1F); color: var(--wk-text); font: inherit; font-size: 13px; cursor: pointer; text-align: start; }
      .weknora-set-kb-trigger:hover { border-color: color-mix(in srgb, var(--wk-text-3) 55%, var(--wk-border)); }

      /* Workbench shell & 48px Topbar */
      .weknora-wb { display: flex; flex-direction: column; height: 100%; min-block-size: 0; overflow: hidden;
        color: var(--wk-text); background: var(--wk-bg); }
      .weknora-wb-topbar { display: flex; align-items: center; justify-content: space-between; gap: 10px;
        block-size: 48px; padding: 0 14px; border-bottom: 1px solid var(--wk-border); flex: none;
        background: var(--wk-bg); }
      .weknora-wb-top-left { display: flex; align-items: center; gap: 8px; min-inline-size: 0; }
      .weknora-wb-top-right { display: flex; align-items: center; gap: 6px; flex: none; }
      .weknora-kb-switcher { display: inline-flex; align-items: center; gap: 7px; block-size: 30px; padding: 0 10px;
        border: 1px solid transparent; border-radius: 6px; background: transparent; color: var(--wk-text);
        font: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer; max-inline-size: 220px;
        transition: background-color 150ms ease-out, border-color 150ms ease-out; }
      .weknora-kb-switcher:hover, .weknora-kb-switcher[aria-expanded="true"] { background: var(--wk-hover); border-color: var(--wk-border); }
      .weknora-kb-switcher-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-wb-navtabs { display: inline-flex; align-items: center; gap: 2px; padding: 2px;
        border-radius: 7px; background: color-mix(in srgb, var(--wk-surface) 60%, transparent); border: 1px solid var(--wk-border); }
      .weknora-wb-navtab { display: inline-flex; align-items: center; gap: 5px; block-size: 26px; padding: 0 10px; font-size: 12.5px;
        border: 0; border-radius: 5px; background: transparent; color: var(--wk-text-2); cursor: pointer; font: inherit; font-weight: 500;
        transition: background-color 150ms ease-out, color 150ms ease-out; }
      .weknora-wb-navtab:hover { color: var(--wk-text); }
      .weknora-wb-navtab.is-active { color: #22c55e; background: var(--wk-accent-bg); }
      .weknora-wb-notice { flex: 0 1 380px; min-inline-size: 0; display: inline-flex; align-items: center; gap: 6px;
        padding: 3px 10px; border-radius: 6px; border: 1px solid rgba(245, 158, 11, 0.28);
        background: rgba(245, 158, 11, 0.08); color: var(--wk-text-2); font-size: 12px; }
      .weknora-wb-notice svg { flex: none; color: #f59e0b; }
      .weknora-wb-notice-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-wb-shell { display: flex; flex: 1; min-block-size: 0; overflow: hidden; position: relative; }
      .weknora-wb-main { flex: 1; min-inline-size: 0; display: flex; min-block-size: 0; overflow: hidden; }

      /* Resizer handle */
      .weknora-resizer { width: 5px; margin-inline: -2px; flex: none; cursor: col-resize; position: relative; z-index: 5; }
      .weknora-resizer::after { content: ''; position: absolute; inset-block: 0; left: 2px; width: 1px; background: var(--wk-border); transition: background-color 150ms ease-out, width 150ms ease-out; }
      .weknora-resizer:hover::after, .weknora-resizer.is-dragging::after { background: #22c55e; width: 2px; left: 1.5px; }

      /* Document List Pane */
      .weknora-wb-list-pane { flex: none; display: flex; flex-direction: column; min-block-size: 0; overflow: hidden;
        background: var(--wk-sidebar); }
      .weknora-wb-list-head { flex: none; display: grid; gap: 8px; padding: 12px 12px 10px; border-bottom: 1px solid var(--wk-border); }
      .weknora-wb-list-title-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .weknora-wb-list-title { display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 600; color: var(--wk-text); }
      .weknora-wb-count-pill { font-size: 11.5px; font-weight: 500; color: var(--wk-text-3); padding: 0 6px; border-radius: 999px;
        background: var(--wk-hover); font-variant-numeric: tabular-nums; }
      .weknora-wb-list-search-row { display: flex; align-items: center; gap: 6px; }
      .weknora-wb-search-input { inline-size: 100%; min-inline-size: 0; block-size: 30px; padding: 0 8px 0 30px; box-sizing: border-box;
        border: 1px solid var(--wk-border); border-radius: 6px; background: var(--wk-bg); color: var(--wk-text);
        font: inherit; font-size: 12.5px; transition: border-color 150ms ease-out; }
      .weknora-wb-search-input:focus-visible { outline: none; border-color: #22c55e; }
      .weknora-wb-status-bar { display: flex; align-items: center; gap: 4px; }
      .weknora-wb-status-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border: 0; border-radius: 5px;
        background: transparent; color: var(--wk-text-3); font: inherit; font-size: 11.5px; cursor: pointer;
        transition: background-color 150ms ease-out, color 150ms ease-out; font-variant-numeric: tabular-nums; }
      .weknora-wb-status-pill:hover { background: var(--wk-hover); color: var(--wk-text); }
      .weknora-wb-status-pill.is-active { background: var(--wk-accent-bg); color: #22c55e; font-weight: 500; }
      .weknora-wb-doclist { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain;
        padding: 6px 8px; display: flex; flex-direction: column; gap: 2px; }
      .weknora-wb-doclist.is-dragging { outline: 2px dashed #22c55e; outline-offset: -6px; background: var(--wk-accent-bg); }
      .weknora-wb-docitem { position: relative; display: flex; align-items: flex-start; gap: 10px; padding: 9px 10px; min-block-size: 56px;
        box-sizing: border-box; border-radius: 8px; border: 0; cursor: pointer;
        transition: background-color 150ms ease-out; }
      .weknora-wb-docitem:hover { background: var(--wk-hover); }
      .weknora-wb-docitem.is-active { background: var(--wk-accent-bg); }
      .weknora-wb-docitem.is-active:hover { background: var(--wk-accent-bg-hover); }
      .weknora-wb-doccheck { inline-size: 15px; block-size: 15px; margin: 6px 0 0; flex: none; accent-color: #22c55e; cursor: pointer;
        opacity: 0; transition: opacity 150ms ease-out; }
      .weknora-wb-docitem:hover .weknora-wb-doccheck,
      .weknora-wb-doccheck:checked,
      .weknora-wb-doclist.is-batch .weknora-wb-doccheck { opacity: 1; }
      .weknora-wb-doccheck-slot { width: 0; overflow: hidden; flex: none; transition: width 150ms ease-out, margin 150ms ease-out; }
      .weknora-wb-docitem:hover .weknora-wb-doccheck-slot,
      .weknora-wb-docitem.is-checked .weknora-wb-doccheck-slot,
      .weknora-wb-doclist.is-batch .weknora-wb-doccheck-slot { width: 16px; }
      .weknora-wb-docitem-body { flex: 1; min-inline-size: 0; display: grid; gap: 4px; }
      .weknora-wb-docitem-title { font-size: 13px; font-weight: 500; line-height: 1.38; color: var(--wk-text);
        display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; word-break: break-word; }
      .weknora-wb-docitem.is-active .weknora-wb-docitem-title { color: #f2f2f3; }
      .weknora-wb-docitem-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 5px;
        font-size: 11px; color: var(--wk-text-3); line-height: 1.2; }
      .weknora-wb-dot { inline-size: 6px; block-size: 6px; border-radius: 50%; background: var(--wk-text-3); flex: none; }
      .weknora-wb-dot.is-ok { background: #22c55e; opacity: 0.78; }
      .weknora-wb-dot.is-proc { background: #f59e0b; }
      .weknora-wb-dot.is-err { background: #f87171; }
      .weknora-wb-status { display: inline-flex; align-items: center; gap: 4px; }

      /* Unified SVG File Type Icon */
      .weknora-filetype-icon { inline-size: 28px; block-size: 28px; border-radius: 6px; flex: none; margin-top: 1px;
        display: inline-flex; align-items: center; justify-content: center; }

      /* Document Detail / Preview Pane */
      .weknora-wb-detail-pane { flex: 1; min-inline-size: 0; display: flex; flex-direction: column; min-block-size: 0; overflow: hidden; background: var(--wk-bg); }
      .weknora-wb-detail-top { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 12px;
        block-size: 46px; padding: 0 20px; border-bottom: 1px solid var(--wk-border); }
      .weknora-wb-detail-title { display: flex; align-items: center; gap: 8px; min-inline-size: 0; flex: 1; }
      .weknora-wb-detail-title strong { font-size: 14px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--wk-text); }
      .weknora-wb-detail-subbar { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 0 20px; block-size: 38px; border-bottom: 1px solid var(--wk-border); }
      .weknora-wb-subtabs { display: flex; align-items: center; gap: 4px; height: 100%; }
      .weknora-wb-subtab { position: relative; display: inline-flex; align-items: center; gap: 5px; height: 100%; padding: 0 10px;
        border: 0; background: transparent; color: var(--wk-text-2); font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer;
        transition: color 150ms ease-out; }
      .weknora-wb-subtab:hover { color: var(--wk-text); }
      .weknora-wb-subtab.is-active { color: #22c55e; }
      .weknora-wb-subtab.is-active::after { content: ''; position: absolute; left: 6px; right: 6px; bottom: 0; height: 2px; border-radius: 2px; background: #22c55e; }
      .weknora-wb-detail-body { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain;
        padding: 24px 36px 36px; display: flex; flex-direction: column; align-items: stretch; }
      .weknora-wb-detail-body.is-frame { padding: 0; overflow: hidden; }
      .weknora-wb-reader-wrap { inline-size: 100%; max-inline-size: 800px; margin-inline: auto; display: grid; gap: 14px; }
      .weknora-wb-origin-frame { width: 100%; height: 100%; border: 0; background: #fff; flex: 1; }
      .weknora-wb-detail-empty { flex: 1; display: grid; place-content: center; text-align: center; gap: 8px;
        padding: 36px 24px; color: var(--wk-text-3); }
      .weknora-wb-panel { margin: 12px 20px 0; padding: 14px 16px; border: 1px solid var(--wk-border);
        border-radius: 10px; background: var(--wk-surface); display: grid; gap: 12px; flex: none; }
      .weknora-wb-tabs { display: flex; align-items: center; gap: 6px; border-bottom: 1px solid var(--wk-border); padding-bottom: 8px; }
      .weknora-wb-drop { border: 1.5px dashed var(--wk-border); border-radius: 8px; padding: 22px 16px;
        text-align: center; cursor: pointer; display: grid; gap: 6px; transition: border-color 150ms ease-out; }
      .weknora-wb-drop:hover { border-color: #22c55e; }
      .weknora-wb-textarea { min-block-size: 110px; resize: vertical; font-family: inherit; }
      .weknora-wb-empty { padding: 44px 20px; text-align: center; color: var(--wk-text-3); display: grid; gap: 10px; justify-items: center; }
      .weknora-wb-batchbar { margin: 6px 8px 2px; padding: 6px 8px; display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
        border: 1px solid rgba(34, 197, 94, 0.35); border-radius: 8px; background: var(--wk-accent-bg); flex: none; }
      .weknora-wb-pager { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px;
        border-top: 1px solid var(--wk-border); flex: none; }
      .weknora-wb-tagrow { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 10px;
        border-radius: 6px; border: 1px solid var(--wk-border); }
      .weknora-wb-select { block-size: 28px; padding: 0 8px; border: 1px solid var(--wk-border); border-radius: 6px;
        background: var(--wk-bg); color: var(--wk-text); font: inherit; font-size: 12px; }

      /* Wiki 3-column Notion/Obsidian layout */
      .weknora-wiki-layout { display: flex; flex: 1; min-block-size: 0; overflow: hidden; }
      .weknora-wiki-sidebar { flex: none; display: flex; flex-direction: column; min-block-size: 0; overflow: hidden;
        padding: 10px; gap: 8px; background: var(--wk-sidebar); }
      .weknora-wiki-seg { display: grid; grid-template-columns: 1fr 1fr; gap: 3px; padding: 2px; border-radius: 7px;
        background: var(--wk-bg); border: 1px solid var(--wk-border); }
      .weknora-wiki-seg-btn { block-size: 26px; border: 0; border-radius: 5px; background: transparent; color: var(--wk-text-2);
        font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px;
        transition: background-color 150ms ease-out, color 150ms ease-out; }
      .weknora-wiki-seg-btn:hover { color: var(--wk-text); }
      .weknora-wiki-seg-btn.is-active { background: var(--wk-accent-bg); color: #22c55e; }
      .weknora-wiki-tree { flex: 1; min-block-size: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain;
        display: flex; flex-direction: column; gap: 2px; }
      .weknora-wiki-item { display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 100%; min-inline-size: 0;
        block-size: 30px; text-align: start; padding: 0 8px; border: 0; border-radius: 6px; background: transparent;
        color: var(--wk-text-2); font: inherit; font-size: 13px; cursor: pointer; box-sizing: border-box;
        transition: background-color 150ms ease-out, color 150ms ease-out; }
      .weknora-wiki-item:hover { background: var(--wk-hover); color: var(--wk-text); }
      .weknora-wiki-item.is-active { color: #22c55e; background: var(--wk-accent-bg); font-weight: 500; }
      .weknora-wiki-item-label { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-wiki-folder-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 100%; min-inline-size: 0;
        block-size: 30px; text-align: start; padding: 0 6px; border: 0; border-radius: 6px; background: transparent;
        color: var(--wk-text); font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; box-sizing: border-box; }
      .weknora-wiki-folder-head:hover { background: var(--wk-hover); }
      .weknora-wiki-children { padding-inline-start: 12px; margin-inline-start: 8px; border-inline-start: 1px solid var(--wk-border);
        display: flex; flex-direction: column; gap: 1px; min-inline-size: 0; }
      .weknora-wiki-main { flex: 1; min-inline-size: 0; display: flex; min-block-size: 0; overflow: hidden; position: relative; }
      .weknora-wiki-reader { flex: 1; min-inline-size: 0; overflow-y: auto; overscroll-behavior: contain; padding: 24px 40px 48px; }
      .weknora-wiki-article { max-inline-size: 800px; margin-inline: auto; display: grid; gap: 14px; }
      .weknora-wiki-navrow { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-block-size: 28px; }
      .weknora-wiki-crumb { display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--wk-text-3); min-inline-size: 0; }
      .weknora-wiki-h1 { margin: 4px 0 0; font-size: 26px; font-weight: 600; line-height: 1.3; letter-spacing: -0.015em; color: var(--wk-text); }
      .weknora-wiki-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12.5px; color: var(--wk-text-3); padding-bottom: 12px; border-bottom: 1px solid var(--wk-border); }
      .weknora-wiki-link { color: #4ade80; background: none; border: 0; padding: 0; font: inherit; cursor: pointer;
        border-bottom: 1px solid rgba(74, 222, 128, 0.35); transition: border-color 150ms ease-out; }
      .weknora-wiki-link:hover { border-bottom-color: #4ade80; }
      .weknora-wiki-aside { width: 212px; flex: none; border-inline-start: 1px solid var(--wk-border); padding: 20px 14px;
        overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 20px; }
      .weknora-wiki-aside-sec { display: grid; gap: 6px; }
      .weknora-wiki-aside-title { font-size: 11.5px; font-weight: 600; color: var(--wk-text-3); text-transform: uppercase; letter-spacing: 0.04em; padding-inline: 6px; }
      .weknora-wiki-toc-list { display: grid; gap: 2px; }
      .weknora-wiki-toc-btn { display: flex; align-items: center; gap: 6px; width: 100%; border: 0; background: transparent;
        color: var(--wk-text-3); font: inherit; font-size: 12px; line-height: 1.4; padding: 4px 6px; border-radius: 5px;
        cursor: pointer; text-align: start; transition: color 150ms ease-out, background-color 150ms ease-out; }
      .weknora-wiki-toc-btn span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-wiki-toc-btn:hover { color: var(--wk-text); background: var(--wk-hover); }
      .weknora-wiki-toc-btn.is-active { color: #22c55e; font-weight: 500; background: var(--wk-accent-bg); }
      .weknora-wiki-rel-btn { display: flex; align-items: center; gap: 6px; width: 100%; border: 0; background: transparent;
        color: var(--wk-text-2); font: inherit; font-size: 12.5px; padding: 4px 6px; border-radius: 5px; cursor: pointer; text-align: start; }
      .weknora-wiki-rel-btn:hover { color: #4ade80; background: var(--wk-hover); }
      .weknora-wiki-rel-btn span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-wiki-hovercard { position: fixed; z-index: 95; width: 280px; padding: 10px 12px; border-radius: 10px;
        border: 1px solid var(--wk-border); background: var(--wk-surface); pointer-events: none;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.42); display: grid; gap: 5px; }
      @media (max-width: 1080px) { .weknora-wiki-aside { display: none; } }
      @media (max-width: 760px) { .weknora-wiki-reader { padding: 18px 20px 36px; } }

      /* Knowledge Graph (Obsidian style) */
      .weknora-graph-wrap { display: flex; flex-direction: column; flex: 1; min-block-size: 0; overflow: hidden; position: relative; background: var(--wk-bg); }
      .weknora-graph-layout { display: flex; flex: 1; min-block-size: 0; overflow: hidden; position: relative; }
      .weknora-graph-stage { position: relative; flex: 1; min-block-size: 0; overflow: hidden; user-select: none; cursor: grab; }
      .weknora-graph-stage:active { cursor: grabbing; }
      .weknora-graph-svg { width: 100%; height: 100%; display: block; }
      .weknora-graph-topbar { position: absolute; top: 12px; left: 14px; right: 14px; z-index: 20;
        display: flex; align-items: center; justify-content: space-between; gap: 8px; pointer-events: none; }
      .weknora-graph-bar-group { display: inline-flex; align-items: center; gap: 6px; padding: 4px; border-radius: 9px;
        border: 1px solid var(--wk-border); background: color-mix(in srgb, var(--wk-surface) 92%, transparent);
        backdrop-filter: blur(10px); pointer-events: auto; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.24); }
      .weknora-graph-zoom { position: absolute; right: 14px; bottom: 56px; z-index: 20;
        display: flex; flex-direction: column; gap: 2px; padding: 3px; border-radius: 8px;
        border: 1px solid var(--wk-border); background: color-mix(in srgb, var(--wk-surface) 92%, transparent);
        backdrop-filter: blur(10px); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.24); }
      .weknora-graph-bottom { position: absolute; left: 14px; right: 14px; bottom: 12px; z-index: 20;
        display: flex; align-items: center; justify-content: space-between; gap: 10px; pointer-events: none; }
      .weknora-graph-legend { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 4px 8px;
        border-radius: 8px; border: 1px solid var(--wk-border);
        background: color-mix(in srgb, var(--wk-surface) 92%, transparent); backdrop-filter: blur(10px);
        font-size: 12px; pointer-events: auto; }
      .weknora-graph-legend-btn { display: inline-flex; align-items: center; gap: 5px; padding: 3px 7px; border: 0;
        border-radius: 5px; background: transparent; color: var(--wk-text-2); font: inherit; font-size: 12px; cursor: pointer;
        transition: background-color 150ms ease-out, opacity 150ms ease-out; }
      .weknora-graph-legend-btn:hover { background: var(--wk-hover); color: var(--wk-text); }
      .weknora-graph-legend-btn.is-off { opacity: 0.35; text-decoration: line-through; }
      .weknora-graph-stats { padding: 5px 10px; border-radius: 8px; border: 1px solid var(--wk-border);
        background: color-mix(in srgb, var(--wk-surface) 92%, transparent); backdrop-filter: blur(10px);
        font-size: 12px; color: var(--wk-text-3); font-variant-numeric: tabular-nums; pointer-events: auto; }
      .weknora-graph-inspector { width: 296px; flex: none; border-inline-start: 1px solid var(--wk-border); padding: 16px;
        overflow-y: auto; display: flex; flex-direction: column; gap: 14px; background: var(--wk-sidebar); }
      .weknora-graph-label { paint-order: stroke; stroke: var(--wk-bg, #161618); stroke-width: 3.5px; stroke-linejoin: round; pointer-events: none; }

      /* Composer toggle & popover (preserved) */
      .weknora-toggle-group { position: relative; display: inline-flex; align-items: stretch; max-inline-size: 100%; }
      .weknora-toggle-group > .weknora-toggle { border-start-end-radius: 0; border-end-end-radius: 0; min-inline-size: 0; max-inline-size: min(320px, 52vw); }
      .weknora-toggle-label { flex: none; white-space: nowrap; }
      .weknora-toggle-kb { display: inline-flex; align-items: center; gap: 3px; min-inline-size: 0; max-inline-size: 148px;
        padding: 0 6px; block-size: 18px; border-radius: 999px; font-size: 11px; font-weight: 500; line-height: 1;
        border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-markdown-code-block);
        color: var(--dsw-alias-label-caption); }
      .weknora-toggle-kb.is-active { border-color: color-mix(in srgb, #16a34a 40%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, #16a34a 14%, transparent); color: #22c55e; }
      .weknora-toggle-kb-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-toggle-kb-more { flex: none; opacity: 0.85; font-variant-numeric: tabular-nums; }
      .weknora-toggle-caret { min-inline-size: 26px; padding: 2px 6px; border-inline-start: 0; flex: none;
        border-start-start-radius: 0; border-end-start-radius: 0; display: inline-flex; align-items: center; justify-content: center;
        color: var(--dsw-alias-label-primary); transition: border-color 150ms, background-color 150ms, color 150ms; }
      .weknora-toggle-caret svg { flex: none; transition: transform 160ms ease; }
      .weknora-toggle-caret[aria-expanded="true"] svg { transform: rotate(180deg); }
      .weknora-toggle-caret.is-active { border-color: color-mix(in srgb, #22c55e 55%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, #22c55e 14%, transparent); color: #22c55e; }
      .weknora-toggle-caret:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-label-primary) 9%, transparent); }
      .weknora-toggle-caret.is-active:hover:not(:disabled) { background: color-mix(in srgb, #22c55e 22%, transparent); }
      .weknora-toggle-meta { flex: none; font-size: 11px; color: #22c55e; font-weight: 500; white-space: nowrap; }
      .weknora-toggle-error { color: var(--dsw-alias-state-error-primary); }
      .weknora-popover { position: absolute; bottom: calc(100% + 8px); left: 0; z-index: 60;
        width: 340px; max-inline-size: calc(100vw - 24px); max-block-size: min(400px, calc(100dvh - 64px));
        padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; box-sizing: border-box;
        background: var(--dsw-alias-bg-elevated, var(--dsw-alias-bg-layer, var(--dsw-alias-bg-base, var(--dsw-alias-markdown-code-block))));
        color: var(--dsw-alias-label-primary);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.22), 0 2px 8px rgba(0, 0, 0, 0.1);
        display: flex; flex-direction: column; gap: 8px; overflow: hidden; }
      .weknora-popover.is-portal { position: fixed; z-index: 9999; margin: 0; }
      .weknora-popover-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .weknora-popover-kb-sec { flex: 1 1 auto; min-block-size: 0; display: flex; flex-direction: column; gap: 6px; }
      .weknora-popover-subhead { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .weknora-popover-submeta { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--dsw-alias-label-caption); }
      .weknora-popover-clear { border: 0; background: transparent; padding: 0 2px; color: #22c55e; font: inherit; font-size: 11.5px; cursor: pointer; }
      .weknora-popover-clear:hover:not(:disabled) { text-decoration: underline; }
      .weknora-popover-clear:disabled { opacity: 0.5; cursor: default; }
      .weknora-popover-chips { flex: none; display: flex; flex-wrap: wrap; gap: 4px; max-block-size: 56px; overflow-y: auto; overscroll-behavior: contain; padding: 1px 0; }
      .weknora-popover-chip { display: inline-flex; align-items: center; gap: 4px; max-inline-size: 100%;
        padding: 2px 6px 2px 8px; border-radius: 999px; font-size: 11.5px; line-height: 1.3;
        border: 1px solid rgba(34, 197, 94, 0.35); background: rgba(34, 197, 94, 0.1); color: #4ade80; }
      .weknora-popover-chip-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-inline-size: 140px; }
      .weknora-popover-chip-x { border: 0; background: transparent; color: inherit; padding: 0 2px; margin: 0; font-size: 13px; line-height: 1; cursor: pointer; opacity: 0.75; flex: none; }
      .weknora-popover-chip-x:hover:not(:disabled) { opacity: 1; }
      .weknora-popover-search-wrap { flex: none; position: relative; display: flex; align-items: center; }
      .weknora-popover-search { inline-size: 100%; box-sizing: border-box; block-size: 28px; padding: 3px 26px 3px 9px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; font: inherit; font-size: 12.5px;
        background: var(--dsw-alias-markdown-code-block); color: var(--dsw-alias-label-primary); }
      .weknora-popover-search:focus-visible { outline: none; border-color: #22c55e; }
      .weknora-popover-search-clear { position: absolute; right: 4px; border: 0; background: transparent; color: var(--dsw-alias-label-caption); cursor: pointer; font-size: 14px; line-height: 1; padding: 2px 4px; border-radius: 4px; }
      .weknora-popover-list { flex: 1 1 auto; min-block-size: 64px; overflow-y: auto; overscroll-behavior: contain;
        display: flex; flex-direction: column; gap: 2px; padding: 5px 2px 5px 0; border-block: 1px solid var(--dsw-alias-border-l1); }
      .weknora-popover-item { flex: none; display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer;
        padding: 5px 8px; border-radius: 6px; color: var(--dsw-alias-label-primary); transition: background-color 150ms ease-out; }
      .weknora-popover-item:hover { background: var(--wk-hover); }
      .weknora-popover-item.is-selected { background: var(--wk-accent-bg); }
      .weknora-popover-item.is-default-row { border-bottom: 1px dashed var(--dsw-alias-border-l1); border-radius: 6px 6px 0 0; margin-bottom: 2px; padding-bottom: 6px; }
      .weknora-popover-item input[type="checkbox"] { accent-color: #22c55e; margin: 0; flex: none; cursor: pointer; }
      .weknora-popover-item-name { flex: 1 1 auto; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-popover-item-count { flex: none; font-size: 11px; color: var(--dsw-alias-label-caption);
        padding: 0 5px; border-radius: 999px; background: var(--dsw-alias-markdown-code-block); font-variant-numeric: tabular-nums; }
      .weknora-popover-foot { flex: none; display: grid; gap: 8px; }
      .weknora-popover-foot .weknora-field { gap: 4px; }
      .weknora-popover-foot .weknora-input { block-size: 30px; padding: 0 8px; font-size: 12.5px; }
      .weknora-popover-seg { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
      .weknora-popover-seg .weknora-button.is-active { border-color: rgba(34, 197, 94, 0.45); background: var(--wk-accent-bg); color: #22c55e; font-weight: 500; }
      .weknora-inline-save { display: grid; gap: 8px; padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 10px; background: var(--dsw-alias-markdown-code-block); }
      .weknora-ref-link { cursor: pointer; }
      .weknora-ref-link:hover { border-color: #22c55e; color: #22c55e; }
    `;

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

    function ComposerToggle({ sessionId, t }) {
      return sessionId ? h(SessionModeToggle, { key: sessionId, sessionId, t }) : null;
    }

    function SessionModeToggle({ sessionId, t }) {
      const [confirmedEnabled, setConfirmedEnabled] = useState(false);
      const [modeReady, setModeReady] = useState(false);
      const [modeError, setModeError] = useState('');
      const [webSearchAvailable, setWebSearchAvailable] = useState(false);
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
        window.addEventListener('focus', refresh);
        return () => window.removeEventListener('focus', refresh);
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
          !loadingMeta && kbs.length === 0 && h('span', { className: 'weknora-caption', style: { padding: '6px 8px' } }, t('popoverEmptyKbs')),
          !loadingMeta && kbs.length > 0 && !isSearching && h('label', {
            className: `weknora-popover-item is-default-row${enabled && activeKbIds.length === 0 ? ' is-selected' : ''}`,
          },
            h('input', {
              type: 'checkbox',
              checked: enabled && activeKbIds.length === 0,
              disabled: controlsDisabled,
              onChange: e => patchMode({ enabled: e.target.checked, knowledgeBaseIds: null }),
            }),
            h('span', { className: 'weknora-popover-item-name' }, t('popoverAllKbs')),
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

    // These paths are issued by the Host and resolved under the Web document's deployment path.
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

    function isTableSeparator(line) {
      return typeof line === 'string' && /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/u.test(line);
    }

    function splitTableCells(line) {
      const trimmed = line.trim().replace(/^\|/u, '').replace(/\|$/u, '');
      return trimmed.split(/(?<!\\)\|/u).map(cell => cell.replace(/\\\|/gu, '|').trim());
    }

    function renderParagraphLines(lines, inline) {
      const nodes = [];
      lines.forEach((line, idx) => {
        if (idx > 0) nodes.push(h('br', { key: `br-${idx}` }));
        nodes.push(h(Fragment, { key: `ln-${idx}` }, inline(line)));
      });
      return nodes;
    }

    function renderMarkdown(text, records, t, showUnusedGallery = true) {
      const images = new Map((records ?? []).map(image => [image.source, image]));
      const used = new Set();
      const blocks = [];
      const lines = (text || '').replace(/\r\n?/gu, '\n').split('\n');
      const listPattern = /^ {0,6}([-+*]|\d{1,9}[.)])\s+(.*)$/u;
      const fencePattern = /^ {0,3}(`{3,}|~{3,})([^\s`~]*)/u;
      const headingPattern = /^ {0,3}(#{1,6})[ \t]+(.+)$/u;
      const quotePattern = /^ {0,3}> ?/u;
      const hrPattern = /^ {0,3}(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/u;
      const inline = value => renderInline(value, images, used, t);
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
          blocks.push(h('div', { key, className: 'weknora-code-block' },
            lang && h('span', { className: 'weknora-code-lang' }, lang),
            h('pre', null, h('code', null, lines.slice(start, index).join('\n'))),
          ));
          index++;
        } else if (hrPattern.test(line)) {
          blocks.push(h('hr', { key, className: 'weknora-hr' }));
        } else if (heading) {
          blocks.push(h(`h${Math.min(6, heading[1].length + 2)}`, { key }, inline(heading[2])));
        } else if (line.includes('|') && index < lines.length && isTableSeparator(lines[index])) {
          const headers = splitTableCells(line);
          index++; // consume separator
          const rows = [];
          while (index < lines.length && lines[index].trim() && lines[index].includes('|')) {
            rows.push(splitTableCells(lines[index++]));
          }
          blocks.push(h('div', { key, className: 'weknora-table-wrap' },
            h('table', { className: 'weknora-table' },
              h('thead', null, h('tr', null, headers.map((cell, ci) => h('th', { key: ci }, inline(cell))))),
              rows.length > 0 && h('tbody', null, rows.map((row, ri) => h('tr', { key: ri },
                headers.map((_, ci) => h('td', { key: ci }, inline(row[ci] ?? '')))))),
            ),
          ));
        } else if (item) {
          const ordered = /^\d/u.test(item[1]);
          const items = [h('li', { key }, inline(item[2]))];
          while (index < lines.length) {
            const next = listPattern.exec(lines[index]);
            if (!next || /^\d/u.test(next[1]) !== ordered) break;
            items.push(h('li', { key: index++ }, inline(next[2])));
          }
          const props = ordered ? { key, start: Number.parseInt(item[1], 10) } : { key };
          blocks.push(h(ordered ? 'ol' : 'ul', props, items));
        } else if (quotePattern.test(line)) {
          const quote = [line.replace(quotePattern, '')];
          while (index < lines.length && quotePattern.test(lines[index])) {
            quote.push(lines[index++].replace(quotePattern, ''));
          }
          blocks.push(h('blockquote', { key }, renderParagraphLines(quote, inline)));
        } else {
          const paragraph = [line];
          while (index < lines.length && lines[index].trim()
            && !fencePattern.test(lines[index]) && !hrPattern.test(lines[index])
            && !headingPattern.test(lines[index]) && !listPattern.test(lines[index])
            && !quotePattern.test(lines[index])
            && !(lines[index].includes('|') && index + 1 < lines.length && isTableSeparator(lines[index + 1]))) {
            paragraph.push(lines[index++]);
          }
          blocks.push(h('p', { key }, renderParagraphLines(paragraph, inline)));
        }
      }
      return h('div', { className: 'weknora-body' }, blocks,
        showUnusedGallery ? renderGallery([...images.values()].filter(image => !used.has(image.source)), t) : null);
    }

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
      const draftExists = useInput(input => input.draft !== '');
      const draftIsQuestion = useInput(input => input.draft === restoredDraft);
      const emptyDraftRevision = useInput(input => input.draft === '' && inputReady(input, false) ? input.draftRev : null);
      const busy = useSession(sessionBusy);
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
      const canRestore = !busy && emptyDraftRevision !== null;
      function insertDraft(text) {
        if (canRestore && text) {
          setRestored(inputActions.insertText(text, { start: 0, end: 0, draftRev: emptyDraftRevision }));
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
      const busy = useSession(sessionBusy);
      const emptyDraftRevision = useInput(input => input.draft === '' && inputReady(input, false) ? input.draftRev : null);
      const draftExists = useInput(input => input.draft !== '');
      const [inserted, setInserted] = useState(false);
      const data = useMemo(() => {
        if (outcome?.kind !== 'success') return null;
        const parsed = parseJsonOutcome(outcome.text);
        if (parsed?.version !== 1 || parsed?.kind !== 'kbs' || !Array.isArray(parsed.knowledgeBases)) return null;
        return parsed;
      }, [outcome?.kind, outcome?.text]);

      const canInsert = !busy && emptyDraftRevision !== null;
      function insertCommand(cmd) {
        if (!canInsert) return;
        setInserted(inputActions.insertText(cmd, { start: 0, end: 0, draftRev: emptyDraftRevision }));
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
      const busy = useSession(sessionBusy);
      const emptyDraftRevision = useInput(input => input.draft === '' && inputReady(input, false) ? input.draftRev : null);
      const [inserted, setInserted] = useState(false);
      const data = useMemo(() => {
        if (outcome?.kind !== 'success') return null;
        const parsed = parseJsonOutcome(outcome.text);
        if (parsed?.version !== 1 || parsed?.kind !== 'docs' || !Array.isArray(parsed.documents)) return null;
        return parsed;
      }, [outcome?.kind, outcome?.text]);

      const canInsert = !busy && emptyDraftRevision !== null;
      function insertCommand(cmd) {
        if (!canInsert) return;
        setInserted(inputActions.insertText(cmd, { start: 0, end: 0, draftRev: emptyDraftRevision }));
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
      const busy = useSession(sessionBusy);
      const emptyDraftRevision = useInput(input => input.draft === '' && inputReady(input, false) ? input.draftRev : null);
      const [inserted, setInserted] = useState(false);
      const data = useMemo(() => {
        if (outcome?.kind !== 'success') return null;
        const parsed = parseJsonOutcome(outcome.text);
        if (parsed?.version !== 1 || parsed?.kind !== 'save') return null;
        return parsed;
      }, [outcome?.kind, outcome?.text]);

      const canInsert = !busy && emptyDraftRevision !== null;
      function insertVerify() {
        if (!canInsert || !data) return;
        const kbId = data.knowledgeBase?.id ? `--kb ${data.knowledgeBase.id} ` : '';
        setInserted(inputActions.insertText(`/weknora-search ${kbId}${data.title || ''}`, { start: 0, end: 0, draftRev: emptyDraftRevision }));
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
      const [testResult, setTestResult] = useState(null);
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
          .then(res => res.json())
          .then(data => {
            if (!alive) return;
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

      if (loading) {
        return h('div', { className: 'weknora-settings' },
          h('p', { className: 'weknora-caption' }, t('settingsLoading')));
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
              h('label', null, t('fieldKbs')),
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
                      }, h('span', { style: { color: '#22c55e' } }, t('kbSelectAll'))),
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
            statusMsg ? statusMsg.text : ''),
          h('div', { className: 'weknora-row' },
            savedSnapshot && h('button', {
              type: 'button', className: 'weknora-button', disabled: saving,
              onClick: () => { applyLoaded(savedSnapshot); setApiKeyInput(''); setStatusMsg(null); },
            }, t('setResetChanges')),
            h('button', { type: 'button', className: 'weknora-button weknora-btn-primary', disabled: saving, onClick: () => handleSave(false) },
              saving ? t('btnSaving') : t('btnSave')),
          ),
        ),
      );
    }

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

    function formatFileSize(bytes) {
      if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) return '';
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }

    function formatShortTime(value) {
      if (!value || typeof value !== 'string') return '';
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return value.slice(0, 16);
      const now = new Date();
      const pad = n => String(n).padStart(2, '0');
      const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const startTarget = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const diffDays = Math.round((startToday - startTarget) / 86400000);
      if (diffDays === 0) return `今天 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      if (diffDays === 1) return '昨天';
      if (d.getFullYear() === now.getFullYear()) return `${d.getMonth() + 1}月${d.getDate()}日`;
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }

    function translateWikiType(rawType, t) {
      const k = (rawType || '').toLowerCase();
      if (k === 'concept') return t('wikiConcept');
      if (k === 'entity') return t('wikiEntity');
      if (k === 'index') return t('wikiIndex');
      if (k === 'summary') return t('wikiSummary');
      return rawType || '';
    }

    function getDocExt(doc) {
      if (!doc) return '';
      if (doc.type === 'faq') return 'faq';
      if (doc.type === 'url') return 'url';
      const raw = (doc.fileName || doc.title || doc.fileType || '').toLowerCase();
      const extMatch = /\.([a-z0-9]{2,5})$/u.exec(raw);
      return extMatch ? extMatch[1] : (doc.fileType ? doc.fileType.toLowerCase() : (doc.type === 'manual' ? 'md' : ''));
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

    function inferNodeCluster(node, fallbackLabel) {
      if (node.group && String(node.group).trim()) return String(node.group).trim();
      const title = (node.title || node.slug || '').toUpperCase();
      if (/\b(HANA|DB|MYSQL|REDIS|MONGO|SQL)\b/.test(title)) return '数据库 / HANA';
      if (/\b(SAP|S4HANA|ECC|ABAP|FICO|DART|FTWP|SS4|DS4|QS4|PS4)\b/.test(title)) return 'SAP / ERP';
      if (/\b(OA|ECOLOGY|泛微|IAM|AUTHENTIK|SSO|LDAP)\b/.test(title)) return 'OA / 认证';
      if (/(监控|运维|告警|部署|备份|日志|PROMETHEUS|NGINX|DOCKER|K8S)/.test(title)) return '运维监控';
      return fallbackLabel;
    }

    function computeGraphLayout(nodes, edges, mode = 'global', otherClusterLabel = 'Other') {
      const capped = nodes.slice(0, 260);
      const idToIndex = new Map(capped.map((n, idx) => [n.id, idx]));
      const activeEdges = edges.filter(e => idToIndex.has(e.source) && idToIndex.has(e.target));
      const count = capped.length;
      if (!count) return { positions: [], edges: [], clusters: [], idToIndex };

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
        const clusters = [];
        const orbitR = clusterCount <= 1 ? 0 : Math.min(width, height) * 0.34;
        entries.forEach(([label, members], gi) => {
          const angle = clusterCount <= 1 ? 0 : (2 * Math.PI * gi) / clusterCount - Math.PI / 2;
          const gcx = cx + Math.cos(angle) * orbitR;
          const gcy = cy + Math.sin(angle) * orbitR;
          members.sort((a, b) => b.deg - a.deg);
          const localR = Math.min(135, Math.max(46, 26 + Math.sqrt(members.length) * 18));
          clusters.push({ label, x: gcx, y: gcy, r: localR + 22, count: members.length });
          members.forEach((m, mi) => {
            if (mi === 0 && members.length > 2) {
              pos[m.idx] = { x: gcx, y: gcy };
            } else {
              const a = (2 * Math.PI * mi) / Math.max(1, members.length) + gi * 0.4;
              const ring = localR * (0.35 + 0.65 * Math.sqrt((mi + 1) / members.length));
              pos[m.idx] = { x: gcx + Math.cos(a) * ring, y: gcy + Math.sin(a) * ring };
            }
          });
        });
        return {
          positions: capped.map((node, idx) => ({ ...node, x: pos[idx].x, y: pos[idx].y, deg: degArr[idx] })),
          edges: activeEdges,
          clusters,
          idToIndex,
        };
      }

      const radius = Math.min(width, height) * 0.42;
      const pos = capped.map((n, idx) => {
        const angle = (2 * Math.PI * idx) / count;
        const r = n.pageType === 'index' ? 0 : radius * (0.35 + 0.65 * Math.sqrt(((idx % 11) + 1) / 11));
        return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r, vx: 0, vy: 0 };
      });
      const iterations = count > 140 ? 48 : 75;
      const kRepel = count > 120 ? 4800 : 3400;
      const kSpring = 0.028;
      const targetLen = count > 100 ? 110 : 135;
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
      // Collision separation pass so circles never overlap
      for (let pass = 0; pass < 3; pass++) {
        for (let a = 0; a < count; a++) {
          const ra = Math.min(16, Math.max(4, 4 + Math.sqrt(degArr[a]) * 2.1));
          for (let b = a + 1; b < count; b++) {
            const rb = Math.min(16, Math.max(4, 4 + Math.sqrt(degArr[b]) * 2.1));
            const minDist = ra + rb + 10;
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
      };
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

    function WikiView({ kbId, kbName, initialSlug, sidebarVisible = true, focusMode = false, onAskCopy, onJumpDoc, t }) {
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
        return Array.isArray(raw) ? raw.filter(Boolean) : [];
      }, [activePage]);

      const showRightAside = !focusMode && activePage && (headings.length > 0 || (activePage.outLinks?.length > 0) || (activePage.inLinks?.length > 0) || sourceDocs.length > 0);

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
            h('button', {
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
                  onAskCopy && h('button', {
                    type: 'button',
                    className: 'weknora-button weknora-button-ghost weknora-button-sm',
                    onClick: () => onAskCopy(activePage.title || activePage.slug),
                  }, h(WkIcon, { name: 'copy', size: 13 }), t('wbCopyAsk')),
                ),
                h('h1', { className: 'weknora-wiki-h1' }, activePage.title || activePage.slug),
                h('div', { className: 'weknora-wiki-meta' },
                  activePage.pageType && h('span', { className: 'weknora-badge' }, translateWikiType(activePage.pageType, t)),
                  activePage.updatedAt && h('span', null, `${t('wikiUpdatedAt')} ${formatShortTime(activePage.updatedAt)}`),
                ),
                renderWikiMarkdown(cleanedContent, openPage, activePage.images || [], t, handleHoverSlug),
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

    function GraphView({ kbId, onOpenWikiSlug, onAskCopy, t }) {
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

      function fitView() {
        if (!layout.positions.length) { setZoom(1); setPan({ x: 0, y: 0 }); return; }
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (const n of layout.positions) {
          if (n.x < minX) minX = n.x;
          if (n.x > maxX) maxX = n.x;
          if (n.y < minY) minY = n.y;
          if (n.y > maxY) maxY = n.y;
        }
        const spanX = Math.max(160, maxX - minX + 140);
        const spanY = Math.max(120, maxY - minY + 120);
        const nextZoom = Math.max(0.35, Math.min(2.2, +(Math.min(960 / spanX, 560 / spanY)).toFixed(2)));
        const midX = (minX + maxX) / 2;
        const midY = (minY + maxY) / 2;
        setZoom(nextZoom);
        setPan({ x: Math.round((520 - midX) * nextZoom), y: Math.round((320 - midY) * nextZoom) });
      }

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
        return [...(neighborMap.get(selectedId) ?? [])].map(id => nodeById.get(id)).filter(Boolean);
      }, [selectedId, neighborMap, nodeById]);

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
                      style: localHops === hop ? { color: '#22c55e', background: 'var(--wk-accent-bg)', borderColor: 'transparent' } : undefined,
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
                      fill: 'rgba(148, 163, 184, 0.05)',
                      stroke: 'rgba(148, 163, 184, 0.16)',
                      strokeDasharray: '4 4',
                    }),
                    h('text', {
                      x: cl.x, y: cl.y - cl.r - 8,
                      textAnchor: 'middle', fill: '#A1A1AA', fontSize: 12 / Math.max(0.7, Math.sqrt(zoom)), fontWeight: 600,
                      className: 'weknora-graph-label',
                    }, `${cl.label} (${cl.count})`),
                  )),
                  /* Edges */
                  layout.edges.map((edge, idx) => {
                    const a = nodeById.get(edge.source);
                    const b = nodeById.get(edge.target);
                    if (!a || !b) return null;
                    const highlighted = focusId && (edge.source === focusId || edge.target === focusId);
                    const dimmed = focusId && !highlighted;
                    return h('line', {
                      key: idx,
                      x1: a.x, y1: a.y, x2: b.x, y2: b.y,
                      stroke: highlighted ? '#4ADE80' : '#94A3B8',
                      strokeOpacity: dimmed ? 0.04 : (highlighted ? 0.72 : 0.12),
                      strokeWidth: highlighted ? 1.6 / Math.sqrt(zoom) : 0.9 / Math.sqrt(zoom),
                    });
                  }),
                  /* Nodes */
                  layout.positions.map(node => {
                    const deg = node.deg ?? neighborMap.get(node.id)?.size ?? 0;
                    const r = Math.min(16, Math.max(4, 4 + Math.sqrt(deg) * 2.1));
                    const isFocused = focusId === node.id;
                    const isNeighbor = Boolean(focusId && neighborMap.get(focusId)?.has(node.id));
                    const dimmed = Boolean(focusId && !isFocused && !isNeighbor);
                    const showLabel = visibleLabelIds.has(node.id);
                    const displayTitle = isFocused ? node.title : (node.title.length > 20 ? `${node.title.slice(0, 20)}…` : node.title);
                    return h('g', {
                      key: node.id,
                      'data-node-id': node.id,
                      transform: `translate(${node.x} ${node.y})`,
                      style: { cursor: 'pointer', opacity: dimmed ? 0.15 : 1, transition: 'opacity 150ms ease-out' },
                      onMouseEnter: () => setHoveredId(node.id),
                      onMouseLeave: () => setHoveredId(''),
                      onClick: () => setSelectedId(node.id),
                    },
                    h('circle', {
                      r,
                      fill: graphNodeColor(node.pageType),
                      stroke: isFocused ? '#F2F2F3' : 'rgba(22,22,24,0.65)',
                      strokeWidth: isFocused ? 2.2 / Math.sqrt(zoom) : 1 / Math.sqrt(zoom),
                    }),
                    showLabel && h('text', {
                      y: r + 11 / Math.sqrt(zoom),
                      textAnchor: 'middle',
                      fill: isFocused ? '#F2F2F3' : '#D4D4D8',
                      fontSize: (isFocused ? 12 : 10.5) / Math.max(0.65, Math.sqrt(zoom)),
                      fontWeight: isFocused ? 600 : 400,
                      className: 'weknora-graph-label',
                    }, displayTitle));
                  }),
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
                  h('button', {
                    type: 'button', className: 'weknora-button',
                    onClick: () => { setGraphMode('local'); setLocalHops(2); },
                  }, t('graphExpandLocal')),
                  onAskCopy && h('button', {
                    type: 'button', className: 'weknora-button',
                    onClick: () => onAskCopy(selectedNode.title || selectedNode.slug),
                  }, h(WkIcon, { name: 'copy', size: 13 }), t('wbCopyAsk')),
                ),
                selectedNeighbors.length > 0 && h('div', { className: 'weknora-field', style: { flex: 1, minBlockSize: 0, display: 'flex', flexDirection: 'column' } },
                  h('span', { className: 'weknora-caption' }, `${t('graphNeighbors')} (${selectedNeighbors.length})`),
                  h('div', { className: 'weknora-wiki-tree' },
                    selectedNeighbors.map(nb => h('button', {
                      key: nb.id, type: 'button', className: 'weknora-wiki-item', title: nb.title,
                      onClick: () => setSelectedId(nb.id),
                    },
                    h('span', { className: 'weknora-wb-dot', style: { background: graphNodeColor(nb.pageType) } }),
                    h('span', { className: 'weknora-wiki-item-label' }, nb.title)))),
                ),
              ),
            ),
      );
    }

    function KnowledgeWorkbench({ t }) {
      const [wbTab, setWbTab] = useState('docs'); // 'docs' | 'wiki' | 'graph'
      const [wikiTargetSlug, setWikiTargetSlug] = useState('index');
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
      const [selectedDocIds, setSelectedDocIds] = useState(() => new Set());
      const [batchTagId, setBatchTagId] = useState('');
      const [loadingKbs, setLoadingKbs] = useState(true);
      const [loadingDocs, setLoadingDocs] = useState(false);
      const [errorMsg, setErrorMsg] = useState('');
      const [toastMsg, setToastMsg] = useState('');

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
      const [originPreview, setOriginPreview] = useState({ docId: '', kind: 'markdown', html: '', blobUrl: '', loading: false, fallback: false });
      const [previewImage, setPreviewImage] = useState(null);

      // Load rich original preview for HTML / PDF documents
      useEffect(() => {
        let alive = true;
        let objectUrl = '';
        if (!chunksDoc || isFaq || chunksDoc.type === 'faq' || chunksDoc.type === 'url') {
          setOriginPreview({ docId: chunksDoc?.id || '', kind: 'markdown', html: '', blobUrl: '', loading: false, fallback: false });
          return () => {};
        }
        const ext = getDocExt(chunksDoc);
        if (ext !== 'html' && ext !== 'htm' && ext !== 'pdf') {
          setOriginPreview({ docId: chunksDoc.id, kind: 'markdown', html: '', blobUrl: '', loading: false, fallback: false });
          return () => {};
        }
        setOriginPreview({ docId: chunksDoc.id, kind: ext === 'pdf' ? 'pdf' : 'html', html: '', blobUrl: '', loading: true, fallback: false });
        fetch(`api/weknora-visual/workbench?action=download&knowledgeId=${encodeURIComponent(chunksDoc.id)}`, { credentials: 'same-origin' })
          .then(async res => {
            if (!res.ok) throw new Error('download failed');
            if (ext === 'pdf') {
              const buf = await res.arrayBuffer();
              if (!alive) return;
              objectUrl = URL.createObjectURL(new Blob([buf], { type: 'application/pdf' }));
              setOriginPreview({ docId: chunksDoc.id, kind: 'pdf', html: '', blobUrl: objectUrl, loading: false, fallback: false });
            } else {
              const html = await res.text();
              if (!alive) return;
              setOriginPreview({ docId: chunksDoc.id, kind: 'html', html, blobUrl: '', loading: false, fallback: false });
            }
          })
          .catch(() => {
            if (alive) setOriginPreview({ docId: chunksDoc.id, kind: 'markdown', html: '', blobUrl: '', loading: false, fallback: true });
          });
        return () => {
          alive = false;
          if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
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

      async function handleCopyAskPrompt(topicTitle) {
        const kbLabel = activeKb?.name || activeKb?.id || '';
        const kbPart = kbLabel ? `--kb "${kbLabel.replace(/"/g, '\\"')}" ` : '';
        const prompt = `/weknora ${kbPart}关于《${topicTitle}》，请帮我总结关键内容：`;
        await copyTextToClipboard(prompt);
        setToastMsg(t('wbAskCopied'));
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

      const mergedPreviewText = useMemo(() => chunks.map(c => c.content || '').filter(Boolean).join('\n\n'), [chunks]);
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

      const visibleDocs = useMemo(() => {
        if (statusFilter === 'all') return docs;
        return docs.filter(d => {
          const st = d.parseStatus;
          if (statusFilter === 'failed') return st === 'failed' || st === 'error';
          return Boolean(st && st !== 'completed' && st !== 'enabled' && st !== 'failed' && st !== 'error' && st !== 'disabled');
        });
      }, [docs, statusFilter]);

      const showBatchCol = !isFaq && (wbActions.delete || (wbActions.manageTags && tags.length > 0));
      const activeTagLabel = selectedTagId ? (tagMap.get(selectedTagId) || selectedTagId) : '';
      const isRichOrigin = previewMode === 'origin' && !originPreview.loading && (originPreview.kind === 'html' || originPreview.kind === 'pdf') && !originPreview.fallback;

      return h(ImageViewer.Provider, { value: setPreviewImage }, h('div', { className: 'weknora-wb' },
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
              onAskCopy: handleCopyAskPrompt,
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
              onOpenWikiSlug: slug => { setWikiTargetSlug(slug || 'index'); setWbTab('wiki'); },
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
                        className: `weknora-button weknora-button-sm${selectedTagId || batchMode ? '' : ' weknora-button-ghost'}`,
                        style: selectedTagId ? { color: '#22c55e', borderColor: 'rgba(34,197,94,0.35)' } : undefined,
                        'aria-expanded': filterMenuOpen,
                        onClick: () => setFilterMenuOpen(v => !v),
                      }, h(WkIcon, { name: 'filter', size: 13 }), activeTagLabel || t('wbFilter')),
                      filterMenuOpen && h('div', { className: 'weknora-dropdown is-right', role: 'menu' },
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
                      h('button', {
                        type: 'button',
                        className: 'weknora-button weknora-button-ghost weknora-button-icon weknora-button-sm',
                        title: focusMode ? t('wbExitFocus') : t('wbFocusMode'),
                        onClick: () => setFocusMode(v => !v),
                      }, h(WkIcon, { name: focusMode ? 'minimize' : 'maximize', size: 15 })),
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
                    h('button', {
                      type: 'button', className: 'weknora-button weknora-button-ghost weknora-button-sm',
                      onClick: () => handleCopyAskPrompt(chunksDoc.title || chunksDoc.fileName || chunksDoc.id),
                    }, h(WkIcon, { name: 'copy', size: 13 }), t('wbCopyAsk')),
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
                          chunksDoc.tagId && h(Fragment, null, h('dt', null, t('wbInfoTag')), h('dd', null, tagMap.get(chunksDoc.tagId) || chunksDoc.tagId)),
                          chunksDoc.createdAt && h(Fragment, null, h('dt', null, t('wbInfoCreated')), h('dd', null, formatShortTime(chunksDoc.createdAt))),
                          chunksDoc.updatedAt && h(Fragment, null, h('dt', null, t('wbInfoUpdated')), h('dd', null, formatShortTime(chunksDoc.updatedAt))),
                          h('dt', null, t('wbInfoId')), h('dd', null, h('code', null, chunksDoc.id)),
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
                            src: originPreview.blobUrl,
                          }))
                        : h('div', { className: 'weknora-wb-reader-wrap' },
                          previewMode === 'origin' && originPreview.loading && h(PendingStatus, { t, labelKey: 'wbPreviewLoading' }),
                          previewMode === 'origin' && originPreview.fallback && h('span', { className: 'weknora-caption' }, t('wbPreviewFallback')),
                          loadingChunks && h(PendingStatus, { t, labelKey: 'pendingDocs' }),
                          !loadingChunks && chunks.length === 0 && h('p', { className: 'weknora-caption' }, t('wbChunksEmpty')),
                          !loadingChunks && chunks.length > 0 && (previewMode === 'origin'
                            ? renderMarkdown(mergedPreviewText, mergedPreviewImages, t, true)
                            : h('div', { className: 'weknora-chunk-list' },
                              chunks.map((c, idx) => h('div', { key: c.id || idx, className: 'weknora-chunk' },
                                h('div', { className: 'weknora-chunk-head' }, h('span', null, `#${c.index ?? idx}`)),
                                renderMarkdown(c.content || '', Array.isArray(c.images) ? c.images : [], t, true),
                              )))),
                        ),
                  ),
                  previewMode !== 'info' && !isRichOrigin && !loadingChunks && !isFaq && (chunksPage > 1 || chunksTotal > chunksPage * 30) && h('div', { className: 'weknora-wb-pager' },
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
  },
});
