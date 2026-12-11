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
        graphFit: 'Fit', graphHopAll: 'All', graphHop1: '1-Hop', graphHop2: '2-Hop',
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
        wikiBack: '后退', wikiForward: '前进', wikiToc: '目录大纲',
        graphFit: '适配视图', graphHopAll: '全图', graphHop1: '1跳邻域', graphHop2: '2跳邻域',
      },
    };

    const styles = `
      .weknora-button { min-block-size: 28px; min-inline-size: 28px; padding: 2px 8px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg);
        background: transparent; color: var(--dsw-alias-label-primary); font: inherit; cursor: pointer; }
      .weknora-button-sm { min-block-size: 24px; padding: 1px 8px; font-size: 12px; }
      .weknora-toggle { display: inline-flex; align-items: center; gap: 5px; transition: border-color 150ms, background-color 150ms, color 150ms; }
      .weknora-toggle svg { flex: none; }
      .weknora-toggle-dot { inline-size: 6px; block-size: 6px; border-radius: 50%; background: #22c55e; flex: none; }
      .weknora-toggle[aria-pressed="true"] { border-color: color-mix(in srgb, #22c55e 55%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, #22c55e 14%, transparent); }
      .weknora-button:hover:not(:disabled), .weknora-button[aria-pressed="true"] {
        background: var(--dsw-alias-markdown-code-block); }
      .weknora-button:disabled { opacity: .55; cursor: default; }
      .weknora-button:focus-visible, .weknora-card :is(summary, a, button):focus-visible {
        outline: 2px solid currentColor; outline-offset: 2px; }
      .weknora-card { display: grid; gap: 10px; min-inline-size: 0; padding: 12px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg);
        color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
      .weknora-tool-card { display: grid; gap: 8px; padding: 8px 10px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg);
        color: var(--dsw-alias-label-primary); font-size: 0.92em; }
      .weknora-tool-thumb { display: grid; gap: 4px; max-inline-size: 244px; }
      .weknora-tool-thumb-cap { font-size: 11px; color: var(--dsw-alias-label-caption);
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-hidden-fence { display: none !important; }
      .weknora-inline-gallery { display: flex; flex-wrap: wrap; gap: 12px; margin: 12px 0; align-items: flex-start; }
      .weknora-inline-figure { margin: 0; display: inline-grid; gap: 6px; padding: 8px;
        max-inline-size: min(620px, 100%);
        border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg);
        background: var(--dsw-alias-markdown-code-block);
        transition: border-color 150ms ease, box-shadow 150ms ease; }
      .weknora-inline-figure:hover {
        border-color: color-mix(in srgb, var(--dsw-alias-label-primary) 28%, var(--dsw-alias-border-l1));
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06); }
      .weknora-inline-figure img { display: block; max-inline-size: 100%; max-block-size: 420px;
        border-radius: 6px; object-fit: contain; cursor: zoom-in; background: rgba(255, 255, 255, 0.02); }
      .weknora-inline-figure figcaption { font-size: 12px; line-height: 1.45; color: var(--dsw-alias-label-caption);
        overflow-wrap: anywhere; }
      .weknora-header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
      .weknora-badge { display: inline-flex; align-items: center; padding: 1px 7px; font-size: 12px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px;
        color: var(--dsw-alias-label-caption); }
      .weknora-badge-ok { color: #22c55e; border-color: color-mix(in srgb, #22c55e 45%, transparent); }
      .weknora-badge-err { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent); }
      .weknora-card :is(p, pre, blockquote, h3, h4, h5, h6) { margin: 0; }
      .weknora-question, .weknora-excerpt { white-space: pre-wrap; }
      .weknora-caption { color: var(--dsw-alias-label-caption); font-size: 0.92em; }
      .weknora-error { color: var(--dsw-alias-state-error-primary); white-space: pre-wrap; }
      .weknora-body { display: grid; gap: 8px; min-inline-size: 0; line-height: 1.6; }
      .weknora-body :is(ol, ul) { margin: 0; padding-inline-start: 22px; display: grid; gap: 3px; }
      .weknora-body blockquote { border-inline-start: 2px solid var(--dsw-alias-border-l1); padding-inline-start: 10px; color: var(--dsw-alias-label-caption); }
      .weknora-body pre { background: var(--dsw-alias-markdown-code-block); overflow: auto; padding: 8px 10px; border-radius: 6px; font-size: 0.9em; }
      .weknora-body code { background: var(--dsw-alias-markdown-code-block); padding: 1px 4px; border-radius: 4px; font-size: 0.9em; }
      .weknora-body pre code { background: transparent; padding: 0; }
      .weknora-code-block { display: grid; gap: 4px; min-inline-size: 0; }
      .weknora-code-lang { font-size: 11px; color: var(--dsw-alias-label-caption); text-transform: uppercase; letter-spacing: 0.04em; }
      .weknora-body a { color: inherit; text-decoration: underline; }
      .weknora-hr { border: 0; border-top: 1px solid var(--dsw-alias-border-l1); margin: 4px 0; }
      .weknora-table-wrap { overflow-x: auto; max-inline-size: 100%; }
      .weknora-table { border-collapse: collapse; inline-size: 100%; font-size: 0.92em; }
      .weknora-table :is(th, td) { border: 1px solid var(--dsw-alias-border-l1); padding: 6px 8px; text-align: start; vertical-align: top; }
      .weknora-table th { background: var(--dsw-alias-markdown-code-block); font-weight: 600; }
      .weknora-ref-list { margin: 6px 0 0; padding-inline-start: 20px; display: grid; gap: 10px; }
      .weknora-ref-item { display: grid; gap: 4px; }
      .weknora-chunk-list { display: grid; gap: 10px; }
      .weknora-chunk { display: grid; gap: 6px; padding: 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; }
      .weknora-kv { display: grid; grid-template-columns: auto 1fr; gap: 6px 12px; font-size: 0.93em; }
      .weknora-kv dt { color: var(--dsw-alias-label-caption); }
      .weknora-kv dd { margin: 0; word-break: break-all; }
      .weknora-actions { display: inline-flex; gap: 6px; flex-wrap: wrap; }
      .weknora-gallery { display: flex; flex-wrap: wrap; gap: 8px; margin-block-start: 6px; }
      .weknora-image { display: inline-block; vertical-align: middle; padding: 2px; max-inline-size: 100%; }
      .weknora-image img { display: block; max-inline-size: min(240px, 100%); max-block-size: 180px;
        border-radius: inherit; object-fit: contain; }
      .weknora-dialog { max-inline-size: min(90vw, 1200px); max-block-size: 90dvh; padding: 12px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg);
        background: var(--dsw-alias-markdown-code-block); color: var(--dsw-alias-label-primary); }
      .weknora-dialog img { display: block; max-inline-size: 100%; max-block-size: 74dvh;
        object-fit: contain; margin-block-start: 8px; }
      .weknora-card summary { min-block-size: 24px; cursor: pointer; }
      .weknora-card footer { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
      .weknora-pending { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 8px; }
      .weknora-spinner { inline-size: 14px; block-size: 14px; flex: none;
        border: 2px solid var(--dsw-alias-border-l1); border-top-color: currentColor;
        border-radius: 50%; animation: weknora-spin 900ms linear infinite; }
      @keyframes weknora-spin { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .weknora-spinner { animation-duration: 2400ms; } }
      .weknora-elapsed { font-variant-numeric: tabular-nums; }
      .weknora-settings { display: grid; gap: 16px; max-inline-size: 740px; padding-block: 4px 20px; color: var(--dsw-alias-label-primary); }
      .weknora-set-hero { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px;
        padding-bottom: 12px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
      .weknora-set-hero-title { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 16px; font-weight: 600; }
      .weknora-set-card { display: grid; gap: 14px; padding: 16px 18px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px;
        background: color-mix(in srgb, var(--dsw-alias-markdown-code-block) 45%, transparent); }
      .weknora-set-card-head { display: grid; gap: 3px; padding-bottom: 10px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
      .weknora-set-card-title { margin: 0; font-size: 14px; font-weight: 600; color: var(--dsw-alias-label-primary); }
      .weknora-set-banner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
        padding: 10px 12px; border-radius: 8px; font-size: 13px; border: 1px solid var(--dsw-alias-border-l1); }
      .weknora-set-banner.is-ok { border-color: color-mix(in srgb, #22c55e 45%, transparent);
        background: color-mix(in srgb, #22c55e 10%, transparent); }
      .weknora-set-banner.is-err { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent);
        background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); color: var(--dsw-alias-state-error-primary); }
      .weknora-set-switches { display: grid; border-top: 1px solid var(--dsw-alias-border-l1); margin-top: 2px; }
      .weknora-set-switch-row { display: flex; align-items: center; justify-content: space-between; gap: 16px;
        padding: 12px 0; border-bottom: 1px solid var(--dsw-alias-border-l1); cursor: pointer; }
      .weknora-set-switch-row:last-child { border-bottom: 0; padding-bottom: 2px; }
      .weknora-set-switch-meta { display: grid; gap: 3px; min-inline-size: 0; }
      .weknora-set-switch-title { font-size: 13.5px; font-weight: 500; color: var(--dsw-alias-label-primary); }
      .weknora-switch { position: relative; inline-size: 38px; block-size: 22px; flex: none; display: inline-block; }
      .weknora-switch input { position: absolute; opacity: 0; width: 0; height: 0; }
      .weknora-switch-track { position: absolute; inset: 0; border-radius: 999px;
        background: var(--dsw-alias-border-l1); transition: background-color 160ms ease; }
      .weknora-switch-track::after { content: ''; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px;
        border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.28); transition: transform 160ms ease; }
      .weknora-switch input:checked + .weknora-switch-track { background: #16a34a; }
      .weknora-switch input:checked + .weknora-switch-track::after { transform: translateX(16px); }
      .weknora-switch input:focus-visible + .weknora-switch-track { outline: 2px solid #22c55e; outline-offset: 2px; }
      .weknora-set-details { border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px;
        background: color-mix(in srgb, var(--dsw-alias-markdown-code-block) 45%, transparent); overflow: hidden; }
      .weknora-set-details > summary { list-style: none; display: flex; align-items: center; justify-content: space-between;
        padding: 13px 18px; font-size: 14px; font-weight: 600; cursor: pointer; user-select: none; }
      .weknora-set-details > summary::-webkit-details-marker { display: none; }
      .weknora-set-details > summary::after { content: '▾'; font-size: 12px; color: var(--dsw-alias-label-caption); transition: transform 160ms; }
      .weknora-set-details[open] > summary::after { transform: rotate(180deg); }
      .weknora-set-details-body { display: grid; gap: 14px; padding: 14px 18px 16px; border-top: 1px solid var(--dsw-alias-border-l1); }
      .weknora-set-footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding-top: 4px; }
      .weknora-field { display: grid; gap: 6px; align-content: start; }
      .weknora-field label { font-weight: 500; font-size: 13px; color: var(--dsw-alias-label-primary); }
      .weknora-input { inline-size: 100%; box-sizing: border-box; min-block-size: 34px; padding: 6px 10px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px;
        background: var(--dsw-alias-markdown-code-block); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13.5px;
        transition: border-color 140ms, box-shadow 140ms; }
      .weknora-input:focus-visible { outline: none; border-color: #22c55e;
        box-shadow: 0 0 0 2px color-mix(in srgb, #22c55e 28%, transparent); }
      .weknora-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
      .weknora-grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; align-items: start; }
      .weknora-kb-picker { display: grid; gap: 10px; padding: 12px 14px;
        border: 1px solid color-mix(in srgb, #22c55e 35%, var(--dsw-alias-border-l1));
        border-radius: 8px; background: color-mix(in srgb, #22c55e 6%, transparent); }
      .weknora-kb-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px;
        max-block-size: 260px; overflow-y: auto; overscroll-behavior: contain; padding-inline-end: 2px; }
      .weknora-kb-option { display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer;
        padding: 7px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px;
        background: var(--dsw-alias-markdown-code-block); transition: border-color 140ms, background-color 140ms; }
      .weknora-kb-option:hover { border-color: color-mix(in srgb, #22c55e 50%, var(--dsw-alias-border-l1)); }
      .weknora-kb-option.is-selected { border-color: color-mix(in srgb, #22c55e 60%, transparent);
        background: color-mix(in srgb, #22c55e 12%, transparent); }
      .weknora-kb-option-meta { display: grid; gap: 1px; min-inline-size: 0; }
      .weknora-kb-option-meta strong { font-size: 13px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-kb-option-meta code { font-size: 11px; color: var(--dsw-alias-label-caption); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-ok { color: #22c55e; }
      .weknora-wb { display: flex; flex-direction: column; height: 100%; min-block-size: 0; overflow: hidden;
        color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-base, transparent); }
      .weknora-wb-topbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
        padding: 10px 16px; border-bottom: 1px solid var(--dsw-alias-border-l1); flex: none; }
      .weknora-wb-crumb { display: flex; align-items: center; gap: 8px; font-size: 14.5px; font-weight: 600; min-inline-size: 0; }
      .weknora-wb-crumb-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-inline-size: 200px; }
      .weknora-wb-notice { flex: 1 1 180px; max-inline-size: 540px; min-inline-size: 0;
        display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 8px;
        border: 1px solid color-mix(in srgb, #f59e0b 38%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, #f59e0b 10%, transparent);
        color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.35; }
      .weknora-wb-notice svg { flex: none; color: #d97706; }
      .weknora-wb-notice-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-wb-shell { display: flex; flex: 1; min-block-size: 0; overflow: hidden; }
      .weknora-wb-tree-pane { width: 224px; flex: none; display: flex; flex-direction: column; min-block-size: 0;
        border-inline-end: 1px solid var(--dsw-alias-border-l1);
        background: color-mix(in srgb, var(--dsw-alias-markdown-code-block) 32%, transparent); }
      .weknora-wb-tree-head { display: flex; align-items: center; gap: 6px; padding: 10px 10px 8px; flex: none;
        border-bottom: 1px solid var(--dsw-alias-border-l1); }
      .weknora-wb-tree-search { inline-size: 100%; min-inline-size: 0; flex: 1; box-sizing: border-box;
        block-size: 28px; padding: 3px 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px;
        background: var(--dsw-alias-bg-base, transparent); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12.5px; }
      .weknora-wb-tree-search:focus-visible { outline: none; border-color: #22c55e; }
      .weknora-wb-tree-scroll { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain;
        padding: 8px 6px 14px; display: flex; flex-direction: column; gap: 2px; }
      .weknora-wb-tree-group { display: flex; flex-direction: column; gap: 1px; margin-bottom: 2px; }
      .weknora-wb-tree-folder { display: flex; align-items: center; gap: 6px; width: 100%; text-align: start;
        padding: 5px 8px; border: 0; border-radius: 7px; background: transparent;
        color: var(--dsw-alias-label-caption); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
      .weknora-wb-tree-folder:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent); color: var(--dsw-alias-label-primary); }
      .weknora-wb-tree-children { padding-inline-start: 12px; display: flex; flex-direction: column; gap: 1px;
        border-inline-start: 1px solid var(--dsw-alias-border-l1); margin-inline-start: 13px; }
      .weknora-wb-tree-node { display: flex; align-items: center; gap: 6px; width: 100%; text-align: start;
        padding: 6px 8px; border: 0; border-radius: 7px; background: transparent;
        color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; cursor: pointer;
        transition: background-color 120ms, color 120ms; }
      .weknora-wb-tree-node:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent); }
      .weknora-wb-tree-node.is-active { background: color-mix(in srgb, #16a34a 12%, transparent); color: #16a34a; font-weight: 600; }
      .weknora-wb-tree-label { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-wb-tree-count { flex: none; font-size: 11px; color: var(--dsw-alias-label-caption);
        padding: 0 5px; border-radius: 999px; background: var(--dsw-alias-markdown-code-block); font-variant-numeric: tabular-nums; }
      .weknora-wb-tree-node.is-active .weknora-wb-tree-count { color: #16a34a; background: color-mix(in srgb, #16a34a 14%, transparent); }
      .weknora-wb-tree-tags { padding-inline-start: 14px; margin-inline-start: 13px; margin-block: 2px 4px;
        border-inline-start: 1px dashed var(--dsw-alias-border-l1); display: flex; flex-direction: column; gap: 1px; }
      .weknora-wb-tree-tag { display: flex; align-items: center; gap: 6px; width: 100%; text-align: start;
        padding: 4px 8px; border: 0; border-radius: 6px; background: transparent;
        color: var(--dsw-alias-label-caption); font: inherit; font-size: 12px; cursor: pointer; }
      .weknora-wb-tree-tag:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent); color: var(--dsw-alias-label-primary); }
      .weknora-wb-tree-tag.is-active { color: #16a34a; background: color-mix(in srgb, #16a34a 10%, transparent); font-weight: 500; }
      .weknora-wb-main { flex: 1; min-inline-size: 0; display: flex; min-block-size: 0; overflow: hidden; }
      .weknora-wb-list-pane { width: 316px; flex: none; display: flex; flex-direction: column; min-block-size: 0;
        border-inline-end: 1px solid var(--dsw-alias-border-l1); overflow: hidden; }
      .weknora-wb-list-head { flex: none; display: grid; gap: 8px; padding: 10px 12px;
        border-bottom: 1px solid var(--dsw-alias-border-l1); }
      .weknora-wb-list-title-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; min-inline-size: 0; }
      .weknora-wb-list-search-row { display: flex; align-items: center; gap: 6px; }
      .weknora-wb-doclist { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain;
        padding: 6px; display: flex; flex-direction: column; gap: 3px; }
      .weknora-wb-doclist.is-dragging { outline: 2px dashed #22c55e; outline-offset: -6px; background: color-mix(in srgb, #22c55e 6%, transparent); }
      .weknora-wb-docitem { display: flex; align-items: flex-start; gap: 9px; padding: 8px 9px; border-radius: 8px;
        border: 1px solid transparent; cursor: pointer; transition: background-color 120ms, border-color 120ms; }
      .weknora-wb-docitem:hover { background: color-mix(in srgb, var(--dsw-alias-markdown-code-block) 70%, transparent); }
      .weknora-wb-docitem.is-active { border-color: color-mix(in srgb, #16a34a 42%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, #16a34a 10%, transparent); }
      .weknora-wb-docitem-body { flex: 1; min-inline-size: 0; display: grid; gap: 3px; }
      .weknora-wb-docitem-title { font-size: 13px; font-weight: 500; line-height: 1.35;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-wb-docitem-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
        font-size: 11.5px; color: var(--dsw-alias-label-caption); }
      .weknora-wb-detail-pane { flex: 1; min-inline-size: 0; display: flex; flex-direction: column; min-block-size: 0; overflow: hidden; }
      .weknora-wb-detail-head { flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
        padding: 12px 18px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
      .weknora-wb-detail-title { display: flex; align-items: center; gap: 8px; min-inline-size: 0; flex: 1; }
      .weknora-wb-detail-title strong { font-size: 14.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-wb-detail-body { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain;
        padding: 16px 20px 24px; display: grid; gap: 12px; align-content: start; }
      .weknora-wb-detail-empty { flex: 1; display: grid; place-content: center; text-align: center; gap: 10px;
        padding: 36px 24px; color: var(--dsw-alias-label-caption); }
      @media (max-width: 980px) {
        .weknora-wb-tree-pane { width: 184px; }
        .weknora-wb-list-pane { width: 256px; }
      }
      @media (max-width: 760px) {
        .weknora-wb-main { flex-direction: column; }
        .weknora-wb-list-pane { width: 100%; max-block-size: 42%; border-inline-end: 0; border-bottom: 1px solid var(--dsw-alias-border-l1); }
      }
      .weknora-wb-select { padding: 5px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg);
        background: var(--dsw-alias-markdown-code-block); color: var(--dsw-alias-label-primary); font: inherit; font-weight: 500; }
      .weknora-wb-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
        padding: 12px 20px; flex: none; }
      .weknora-wb-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
      .weknora-wb-search { inline-size: 220px; max-inline-size: 100%; }
      .weknora-btn-primary { background: #16a34a; color: #fff; border-color: #16a34a; font-weight: 500; padding: 4px 12px; }
      .weknora-btn-primary:hover:not(:disabled) { background: #15803d; border-color: #15803d; }
      .weknora-btn-danger { color: var(--dsw-alias-state-error-primary); }
      .weknora-wb-content { flex: 1; min-block-size: 0; overflow: auto; padding: 0 20px 24px; }
      .weknora-wb-content.is-dragging { outline: 2px dashed #22c55e; outline-offset: -8px; background: color-mix(in srgb, #22c55e 6%, transparent); }
      .weknora-wb-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
      .weknora-wb-table th { text-align: start; font-weight: 500; color: var(--dsw-alias-label-caption);
        padding: 10px 12px; border-bottom: 1px solid var(--dsw-alias-border-l1); font-size: 12.5px; }
      .weknora-wb-table td { padding: 12px; border-bottom: 1px solid var(--dsw-alias-border-l1); vertical-align: middle; }
      .weknora-wb-table tbody tr { cursor: pointer; }
      .weknora-wb-table tbody tr:hover { background: color-mix(in srgb, var(--dsw-alias-markdown-code-block) 55%, transparent); }
      .weknora-wb-table tbody tr.is-active { background: color-mix(in srgb, #22c55e 10%, var(--dsw-alias-markdown-code-block)); }
      .weknora-wb-filecell { display: flex; align-items: center; gap: 10px; min-inline-size: 0; }
      .weknora-wb-fileicon { display: inline-flex; align-items: center; justify-content: center; flex: none;
        inline-size: 34px; block-size: 34px; border-radius: 7px; font-size: 10px; font-weight: 700; letter-spacing: 0.02em;
        background: var(--dsw-alias-markdown-code-block); border: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-caption); }
      .weknora-wb-fileicon.is-pdf { color: #ef4444; border-color: color-mix(in srgb, #ef4444 35%, transparent); }
      .weknora-wb-fileicon.is-doc { color: #3b82f6; border-color: color-mix(in srgb, #3b82f6 35%, transparent); }
      .weknora-wb-fileicon.is-xls { color: #22c55e; border-color: color-mix(in srgb, #22c55e 35%, transparent); }
      .weknora-wb-fileicon.is-url { color: #a855f7; border-color: color-mix(in srgb, #a855f7 35%, transparent); }
      .weknora-wb-fileicon.is-faq { color: #f59e0b; border-color: color-mix(in srgb, #f59e0b 35%, transparent); }
      .weknora-wb-filemeta { display: grid; gap: 2px; min-inline-size: 0; }
      .weknora-wb-filename { font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-inline-size: 460px; }
      .weknora-wb-sub { font-size: 12px; color: var(--dsw-alias-label-caption); }
      .weknora-wb-status { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; }
      .weknora-wb-dot { inline-size: 7px; block-size: 7px; border-radius: 50%; background: var(--dsw-alias-label-caption); }
      .weknora-wb-dot.is-ok { background: #22c55e; }
      .weknora-wb-dot.is-proc { background: #f59e0b; }
      .weknora-wb-dot.is-err { background: var(--dsw-alias-state-error-primary); }
      .weknora-wb-panel { margin: 0 20px 14px; padding: 14px 16px; border: 1px solid var(--dsw-alias-border-l1);
        border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-markdown-code-block); display: grid; gap: 12px; flex: none; }
      .weknora-wb-tabs { display: flex; gap: 6px; border-bottom: 1px solid var(--dsw-alias-border-l1); padding-bottom: 8px; }
      .weknora-wb-drop { border: 1.5px dashed var(--dsw-alias-border-l1); border-radius: 8px; padding: 22px 16px;
        text-align: center; cursor: pointer; display: grid; gap: 6px; }
      .weknora-wb-drop:hover { border-color: #22c55e; }
      .weknora-wb-textarea { min-block-size: 110px; resize: vertical; font-family: inherit; }
      .weknora-wb-empty { padding: 48px 20px; text-align: center; color: var(--dsw-alias-label-caption); display: grid; gap: 10px; justify-items: center; }
      .weknora-wb-drawer { margin: 0 20px 14px; padding: 14px 16px; border: 1px solid var(--dsw-alias-border-l1);
        border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-markdown-code-block); display: grid; gap: 10px;
        max-block-size: 46vh; overflow: auto; flex: none; }
      .weknora-wb-navtabs { display: inline-flex; align-items: center; gap: 4px; margin-inline-start: 8px; }
      .weknora-wb-navtab { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; font-size: 13px;
        border: 1px solid transparent; border-radius: var(--dsw-radius-lg); background: transparent;
        color: var(--dsw-alias-label-caption); cursor: pointer; font: inherit; }
      .weknora-wb-navtab:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-markdown-code-block); }
      .weknora-wb-navtab.is-active { color: #22c55e; border-color: color-mix(in srgb, #22c55e 40%, transparent);
        background: color-mix(in srgb, #22c55e 10%, transparent); font-weight: 500; }
      .weknora-wiki-layout { display: grid; grid-template-columns: 260px 1fr; flex: 1; min-block-size: 0; overflow: hidden; }
      .weknora-wiki-sidebar { border-inline-end: 1px solid var(--dsw-alias-border-l1); display: flex; flex-direction: column;
        min-block-size: 0; overflow: hidden; padding: 12px; gap: 8px; }
      .weknora-wiki-tree { flex: 1; min-block-size: 0; overflow: auto; display: grid; gap: 2px; align-content: start; }
      .weknora-wiki-item { display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 100%;
        text-align: start; padding: 6px 8px; border: 0; border-radius: 6px; background: transparent;
        color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; cursor: pointer; }
      .weknora-wiki-item:hover { background: var(--dsw-alias-markdown-code-block); }
      .weknora-wiki-item.is-active { color: #22c55e; background: color-mix(in srgb, #22c55e 12%, transparent); font-weight: 500; }
      .weknora-wiki-item-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-wiki-folder-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 100%;
        text-align: start; padding: 5px 6px; border: 0; border-radius: 6px; background: transparent;
        color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; }
      .weknora-wiki-folder-head:hover { background: var(--dsw-alias-markdown-code-block); }
      .weknora-wiki-children { padding-inline-start: 14px; display: grid; gap: 2px; }
      .weknora-wiki-reader { flex: 1; min-block-size: 0; overflow: auto; padding: 20px 28px; display: grid; gap: 14px; align-content: start; }
      .weknora-wiki-link { color: #22c55e; background: none; border: 0; padding: 0; font: inherit; cursor: pointer; text-decoration: underline; }
      .weknora-wiki-link:hover { opacity: 0.85; }
      .weknora-graph-layout { display: grid; grid-template-columns: 1fr 280px; flex: 1; min-block-size: 0; overflow: hidden; }
      .weknora-graph-layout.no-inspector { grid-template-columns: 1fr; }
      .weknora-graph-stage { position: relative; min-block-size: 0; overflow: hidden; user-select: none; cursor: grab; }
      .weknora-graph-stage:active { cursor: grabbing; }
      .weknora-graph-svg { width: 100%; height: 100%; display: block; }
      .weknora-graph-inspector { border-inline-start: 1px solid var(--dsw-alias-border-l1); padding: 14px 16px;
        overflow: auto; display: grid; gap: 12px; align-content: start; background: color-mix(in srgb, var(--dsw-alias-markdown-code-block) 45%, transparent); }
      .weknora-graph-legend { position: absolute; left: 14px; bottom: 14px; display: flex; flex-wrap: wrap; gap: 8px;
        padding: 6px 10px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l1);
        background: color-mix(in srgb, var(--dsw-alias-markdown-code-block) 90%, transparent); font-size: 12px; }
      .weknora-graph-legend-item { display: inline-flex; align-items: center; gap: 5px; }
      .weknora-graph-legend-btn { display: inline-flex; align-items: center; gap: 5px; padding: 2px 6px; border: 1px solid transparent;
        border-radius: 6px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; cursor: pointer; }
      .weknora-graph-legend-btn:hover { background: var(--dsw-alias-markdown-code-block); }
      .weknora-graph-legend-btn.is-off { opacity: 0.4; text-decoration: line-through; }
      .weknora-wiki-toc { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 8px 10px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px;
        background: color-mix(in srgb, var(--dsw-alias-markdown-code-block) 55%, transparent); }
      .weknora-wiki-toc-btn { border: 0; background: transparent; color: var(--dsw-alias-label-caption);
        font: inherit; font-size: 12px; padding: 2px 6px; border-radius: 5px; cursor: pointer; }
      .weknora-wiki-toc-btn:hover { color: #22c55e; background: color-mix(in srgb, #22c55e 10%, transparent); }
      .weknora-toggle-group { position: relative; display: inline-flex; align-items: stretch; max-inline-size: 100%; }
      .weknora-toggle-group > .weknora-toggle { border-start-end-radius: 0; border-end-end-radius: 0; min-inline-size: 0; max-inline-size: min(320px, 52vw); }
      .weknora-toggle-label { flex: none; white-space: nowrap; }
      .weknora-toggle-kb { display: inline-flex; align-items: center; gap: 3px; min-inline-size: 0; max-inline-size: 148px;
        padding: 0 6px; block-size: 18px; border-radius: 999px; font-size: 11px; font-weight: 500; line-height: 1;
        border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-markdown-code-block);
        color: var(--dsw-alias-label-caption); }
      .weknora-toggle-kb.is-active { border-color: color-mix(in srgb, #16a34a 40%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, #16a34a 14%, transparent); color: #16a34a; }
      .weknora-toggle-kb-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-toggle-kb-more { flex: none; opacity: 0.85; font-variant-numeric: tabular-nums; }
      .weknora-toggle-caret { min-inline-size: 26px; padding: 2px 6px; border-inline-start: 0; flex: none;
        border-start-start-radius: 0; border-end-start-radius: 0; display: inline-flex; align-items: center; justify-content: center;
        color: var(--dsw-alias-label-primary); transition: border-color 150ms, background-color 150ms, color 150ms; }
      .weknora-toggle-caret svg { flex: none; transition: transform 160ms ease; }
      .weknora-toggle-caret[aria-expanded="true"] svg { transform: rotate(180deg); }
      .weknora-toggle-caret.is-active { border-color: color-mix(in srgb, #22c55e 55%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, #22c55e 14%, transparent); color: #16a34a; }
      .weknora-toggle-caret:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-label-primary) 9%, transparent); }
      .weknora-toggle-caret.is-active:hover:not(:disabled) { background: color-mix(in srgb, #22c55e 22%, transparent); }
      .weknora-toggle-meta { flex: none; font-size: 11px; color: #16a34a; font-weight: 500; white-space: nowrap; }
      .weknora-popover { position: absolute; bottom: calc(100% + 8px); left: 0; z-index: 60;
        width: 340px; max-inline-size: calc(100vw - 24px); max-block-size: min(400px, calc(100dvh - 64px));
        padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; box-sizing: border-box;
        background: var(--dsw-alias-bg-elevated, var(--dsw-alias-bg-layer, var(--dsw-alias-bg-base, var(--dsw-alias-markdown-code-block))));
        color: var(--dsw-alias-label-primary);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.16), 0 2px 8px rgba(0, 0, 0, 0.08);
        display: flex; flex-direction: column; gap: 8px; overflow: hidden; }
      .weknora-popover.is-portal { position: fixed; z-index: 9999; margin: 0; }
      .weknora-popover-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px;
        color: var(--dsw-alias-label-primary); }
      .weknora-popover-kb-sec { flex: 1 1 auto; min-block-size: 0; display: flex; flex-direction: column; gap: 6px; }
      .weknora-popover-subhead { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .weknora-popover-submeta { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--dsw-alias-label-caption); }
      .weknora-popover-clear { border: 0; background: transparent; padding: 0 2px; color: #16a34a; font: inherit;
        font-size: 11.5px; cursor: pointer; }
      .weknora-popover-clear:hover:not(:disabled) { text-decoration: underline; }
      .weknora-popover-clear:disabled { opacity: 0.5; cursor: default; }
      .weknora-popover-chips { flex: none; display: flex; flex-wrap: wrap; gap: 4px; max-block-size: 56px;
        overflow-y: auto; overscroll-behavior: contain; padding: 1px 0; }
      .weknora-popover-chip { display: inline-flex; align-items: center; gap: 4px; max-inline-size: 100%;
        padding: 2px 6px 2px 8px; border-radius: 999px; font-size: 11.5px; line-height: 1.3;
        border: 1px solid color-mix(in srgb, #16a34a 42%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, #16a34a 11%, transparent); color: #16a34a; }
      .weknora-popover-chip-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-inline-size: 140px; }
      .weknora-popover-chip-x { border: 0; background: transparent; color: inherit; padding: 0 2px; margin: 0;
        font-size: 13px; line-height: 1; cursor: pointer; opacity: 0.75; flex: none; }
      .weknora-popover-chip-x:hover:not(:disabled) { opacity: 1; }
      .weknora-popover-search-wrap { flex: none; position: relative; display: flex; align-items: center; }
      .weknora-popover-search { inline-size: 100%; box-sizing: border-box; block-size: 28px; padding: 3px 26px 3px 9px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; font: inherit; font-size: 12.5px;
        background: var(--dsw-alias-markdown-code-block); color: var(--dsw-alias-label-primary);
        transition: border-color 140ms, box-shadow 140ms; }
      .weknora-popover-search:focus-visible { outline: none; border-color: #22c55e;
        box-shadow: 0 0 0 2px color-mix(in srgb, #22c55e 25%, transparent); }
      .weknora-popover-search-clear { position: absolute; right: 4px; border: 0; background: transparent;
        color: var(--dsw-alias-label-caption); cursor: pointer; font-size: 14px; line-height: 1; padding: 2px 4px; border-radius: 4px; }
      .weknora-popover-search-clear:hover { color: var(--dsw-alias-label-primary); }
      .weknora-popover-list { flex: 1 1 auto; min-block-size: 64px; overflow-y: auto; overscroll-behavior: contain;
        display: flex; flex-direction: column; gap: 2px; padding: 5px 2px 5px 0;
        border-block: 1px solid var(--dsw-alias-border-l1); }
      .weknora-popover-item { flex: none; display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer;
        padding: 5px 8px; border-radius: 7px; color: var(--dsw-alias-label-primary);
        transition: background-color 120ms, border-color 120ms; }
      .weknora-popover-item:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); }
      .weknora-popover-item.is-selected { background: color-mix(in srgb, #16a34a 10%, transparent); }
      .weknora-popover-item.is-selected:hover { background: color-mix(in srgb, #16a34a 15%, transparent); }
      .weknora-popover-item.is-default-row { border-bottom: 1px dashed var(--dsw-alias-border-l1); border-radius: 7px 7px 0 0; margin-bottom: 2px; padding-bottom: 6px; }
      .weknora-popover-item input[type="checkbox"] { accent-color: #16a34a; margin: 0; flex: none; cursor: pointer; }
      .weknora-popover-item-name { flex: 1 1 auto; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .weknora-popover-item-count { flex: none; font-size: 11px; color: var(--dsw-alias-label-caption);
        padding: 0 5px; border-radius: 999px; background: var(--dsw-alias-markdown-code-block); font-variant-numeric: tabular-nums; }
      .weknora-popover-foot { flex: none; display: grid; gap: 8px; }
      .weknora-popover-foot .weknora-field { gap: 4px; }
      .weknora-popover-foot .weknora-input { min-block-size: 30px; padding: 4px 8px; font-size: 12.5px; }
      .weknora-popover-seg { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
      .weknora-popover-seg .weknora-button:hover:not(:disabled):not(.is-active) {
        background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); }
      .weknora-popover-seg .weknora-button.is-active { border-color: color-mix(in srgb, #16a34a 55%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, #16a34a 12%, transparent); color: #16a34a; font-weight: 500; }
      .weknora-inline-save { display: grid; gap: 8px; padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1);
        border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-markdown-code-block); }
      .weknora-wb-batchbar { margin: 0 20px 10px; padding: 8px 12px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
        border: 1px solid color-mix(in srgb, #22c55e 45%, var(--dsw-alias-border-l1));
        border-radius: var(--dsw-radius-lg); background: color-mix(in srgb, #22c55e 10%, transparent); flex: none; }
      .weknora-wb-pager { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 10px 20px;
        border-top: 1px solid var(--dsw-alias-border-l1); flex: none; }
      .weknora-wb-tagrow { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 5px 8px;
        border-radius: 6px; border: 1px solid var(--dsw-alias-border-l1); }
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

    function readSessionSnapshot(session) {
      if (!session || typeof session !== 'object') return '';
      const id = session.id || session.sessionId || session.conversationId || '';
      const count = Array.isArray(session.messages)
        ? session.messages.length
        : (Array.isArray(session.nodes)
          ? session.nodes.length
          : (Array.isArray(session.turns) ? session.turns.length : -1));
      return `${id}|${count}`;
    }

    function buildEffectiveFromDraft(defaults, overrides, webSearchAvailable) {
      const base = defaults || { knowledgeBaseIds: [], chatMode: 'knowledge', agentId: '', webSearchEnabled: false };
      return {
        knowledgeBaseIds: Array.isArray(overrides?.knowledgeBaseIds)
          ? overrides.knowledgeBaseIds
          : (Array.isArray(base.knowledgeBaseIds) ? base.knowledgeBaseIds : []),
        chatMode: overrides?.chatMode ?? (base.chatMode || 'knowledge'),
        agentId: overrides?.agentId !== null && overrides?.agentId !== undefined ? overrides.agentId : (base.agentId || ''),
        webSearchEnabled: webSearchAvailable
          ? (overrides?.webSearchEnabled !== null && overrides?.webSearchEnabled !== undefined
            ? overrides.webSearchEnabled
            : Boolean(base.webSearchEnabled))
          : false,
      };
    }

    function applyDraftPatch(prev, patch) {
      const nextOverrides = { ...prev.overrides };
      let nextEnabled = prev.enabled;
      if (patch.resetOverrides === true) {
        nextOverrides.knowledgeBaseIds = null;
        nextOverrides.chatMode = null;
        nextOverrides.agentId = null;
        nextOverrides.webSearchEnabled = null;
      }
      if (typeof patch.enabled === 'boolean') nextEnabled = patch.enabled;
      if (patch.knowledgeBaseIds === null) {
        nextOverrides.knowledgeBaseIds = null;
      } else if (Array.isArray(patch.knowledgeBaseIds)) {
        nextOverrides.knowledgeBaseIds = [...new Set(patch.knowledgeBaseIds.map(s => String(s).trim()).filter(Boolean))];
      }
      if (patch.chatMode === null || patch.chatMode === '') {
        nextOverrides.chatMode = null;
      } else if (patch.chatMode === 'knowledge' || patch.chatMode === 'agent') {
        nextOverrides.chatMode = patch.chatMode;
      }
      if (patch.agentId === null) {
        nextOverrides.agentId = null;
      } else if (typeof patch.agentId === 'string') {
        nextOverrides.agentId = patch.agentId.trim();
      }
      if (patch.webSearchEnabled === null) {
        nextOverrides.webSearchEnabled = null;
      } else if (typeof patch.webSearchEnabled === 'boolean') {
        nextOverrides.webSearchEnabled = patch.webSearchEnabled;
      }
      return { dirty: true, enabled: nextEnabled, overrides: nextOverrides };
    }

    function ComposerToggle(props) {
      const { t } = props;
      const sessionSnap = typeof props?.useSession === 'function'
        ? props.useSession(readSessionSnapshot)
        : readSessionSnapshot(props?.session);
      const [rawSessionId] = String(sessionSnap || '').split('|');
      const sessionId = (rawSessionId || props?.conversationId || '').trim();
      const [enabled, setEnabled] = useState(false);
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
      const activeSessionIdRef = useRef(sessionId);
      const prevSessionIdRef = useRef(null);
      const defaultsRef = useRef({ knowledgeBaseIds: [], chatMode: 'knowledge', agentId: '', webSearchEnabled: false });
      const webSearchAvailableRef = useRef(false);
      const draftStateRef = useRef({ dirty: false, enabled: false, overrides: { ...EMPTY_MODE_OVERRIDES } });
      activeSessionIdRef.current = sessionId;

      function applyPayload(data, { metaOnly = false, targetSessionId = '' } = {}) {
        if (!data?.ok) return;
        if (targetSessionId !== activeSessionIdRef.current) return;
        if (typeof data.webSearchAvailable === 'boolean') {
          webSearchAvailableRef.current = data.webSearchAvailable;
          setWebSearchAvailable(data.webSearchAvailable);
        }
        if (data.defaults && typeof data.defaults === 'object') {
          defaultsRef.current = data.defaults;
        }
        if (Array.isArray(data.knowledgeBases)) setKbs(data.knowledgeBases);
        if (Array.isArray(data.agents)) setAgents(data.agents);
        if (!metaOnly && targetSessionId) {
          setEnabled(Boolean(data.enabled));
          if (data.overrides && typeof data.overrides === 'object') setOverrides(data.overrides);
          if (data.effective && typeof data.effective === 'object') setEffective(data.effective);
        } else if (!targetSessionId) {
          const draft = draftStateRef.current;
          setEffective(buildEffectiveFromDraft(defaultsRef.current, draft.overrides, webSearchAvailableRef.current));
        }
      }

      async function fetchState(withMeta = false, { silent = false, targetSessionId = activeSessionIdRef.current, metaOnly = false, activate = false } = {}) {
        const seq = requestSeqRef.current;
        if (withMeta && !silent) setLoadingMeta(true);
        try {
          const qs = new URLSearchParams();
          if (targetSessionId) qs.set('conversationId', targetSessionId);
          if (withMeta) qs.set('meta', '1');
          if (activate) qs.set('activate', '1');
          const query = qs.toString();
          const res = await fetch(`api/weknora-visual/mode${query ? `?${query}` : ''}`, { credentials: 'same-origin' });
          const data = await res.json();
          const isStale = seq !== requestSeqRef.current;
          applyPayload(data, { metaOnly: metaOnly || !targetSessionId || isStale, targetSessionId });
        } catch {
          // ignore network errors
        } finally {
          if (withMeta && !silent) setLoadingMeta(false);
        }
      }

      useEffect(() => {
        const prevId = prevSessionIdRef.current;
        prevSessionIdRef.current = sessionId;
        requestSeqRef.current += 1;
        if (!sessionId) {
          // Blank new conversation (not yet assigned a sessionId): reset local & backend active fallback to clean OFF state.
          draftStateRef.current = { dirty: false, enabled: false, overrides: { ...EMPTY_MODE_OVERRIDES } };
          setEnabled(false);
          setOverrides({ ...EMPTY_MODE_OVERRIDES });
          setEffective(buildEffectiveFromDraft(defaultsRef.current, EMPTY_MODE_OVERRIDES, webSearchAvailableRef.current));
          fetchState(true, { silent: true, targetSessionId: '', metaOnly: true, activate: true });
          return;
        }
        if (prevId === '' && draftStateRef.current.dirty) {
          // Transitioned from blank new conversation to a newly created sessionId: persist the user's draft to this session.
          const draft = draftStateRef.current;
          draftStateRef.current = { dirty: false, enabled: false, overrides: { ...EMPTY_MODE_OVERRIDES } };
          patchMode({
            enabled: draft.enabled,
            knowledgeBaseIds: draft.overrides.knowledgeBaseIds,
            chatMode: draft.overrides.chatMode,
            agentId: draft.overrides.agentId,
            webSearchEnabled: draft.overrides.webSearchEnabled,
          }, sessionId);
          fetchState(true, { silent: true, targetSessionId: sessionId, metaOnly: true });
          return;
        }
        // Switched to an existing conversation: reset stale UI first, then load & activate this conversation's isolated state.
        draftStateRef.current = { dirty: false, enabled: false, overrides: { ...EMPTY_MODE_OVERRIDES } };
        setEnabled(false);
        setOverrides({ ...EMPTY_MODE_OVERRIDES });
        setEffective(buildEffectiveFromDraft(defaultsRef.current, EMPTY_MODE_OVERRIDES, webSearchAvailableRef.current));
        fetchState(false, { targetSessionId: sessionId, activate: true });
        fetchState(true, { silent: true, targetSessionId: sessionId, metaOnly: true });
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
        fetchState(true, { silent: kbs.length > 0, targetSessionId: activeSessionIdRef.current, metaOnly: true });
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

      async function patchMode(patch, explicitSessionId) {
        const targetId = explicitSessionId !== undefined ? explicitSessionId : activeSessionIdRef.current;
        requestSeqRef.current += 1;
        if (!targetId) {
          // Blank new conversation: keep local draft for session binding AND sync to server default slot immediately so the first turn never races.
          const nextDraft = applyDraftPatch(draftStateRef.current, patch);
          draftStateRef.current = nextDraft;
          setEnabled(nextDraft.enabled);
          setOverrides(nextDraft.overrides);
          setEffective(buildEffectiveFromDraft(defaultsRef.current, nextDraft.overrides, webSearchAvailableRef.current));
          setSyncing(true);
          try {
            await fetch('api/weknora-visual/mode', {
              method: 'POST',
              credentials: 'same-origin',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                enabled: nextDraft.enabled,
                knowledgeBaseIds: nextDraft.overrides.knowledgeBaseIds,
                chatMode: nextDraft.overrides.chatMode,
                agentId: nextDraft.overrides.agentId,
                webSearchEnabled: nextDraft.overrides.webSearchEnabled,
              }),
            });
          } catch {
            // ignore
          } finally {
            setSyncing(false);
          }
          return;
        }
        setSyncing(true);
        try {
          const res = await fetch('api/weknora-visual/mode', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...patch, conversationId: targetId }),
          });
          const data = await res.json();
          applyPayload(data, { targetSessionId: targetId });
        } catch {
          // ignore
        } finally {
          setSyncing(false);
        }
      }

      const activeKbIds = Array.isArray(overrides.knowledgeBaseIds) ? overrides.knowledgeBaseIds : [];
      const effectiveKbIds = Array.isArray(effective.knowledgeBaseIds) ? effective.knowledgeBaseIds : [];
      const displayKbIds = activeKbIds.length > 0 ? activeKbIds : (enabled ? effectiveKbIds : []);

      async function toggle() {
        if (syncing) return;
        if (!enabled && activeKbIds.length === 0) {
          // Avoid enabling without an explicit KB choice — open the picker so user selects manually.
          setOpen(true);
          return;
        }
        const next = !enabled;
        setEnabled(next);
        await patchMode({ enabled: next });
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
          setEnabled(true);
          patchMode({ enabled: true, knowledgeBaseIds: nextList });
        } else {
          setEnabled(false);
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
        `${t('tooltip')}（${enabled ? t('tooltipOn') : t('tooltipOff')}）`,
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
          disabled: syncing,
          onClick: () => {
            setEnabled(false);
            patchMode({ enabled: false, resetOverrides: true });
          },
        }, t('popoverReset')),
      ),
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
              disabled: syncing,
              onClick: () => {
                setEnabled(false);
                patchMode({ enabled: false, knowledgeBaseIds: null });
              },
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
                disabled: syncing,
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
              disabled: syncing,
              onChange: e => {
                if (e.target.checked) {
                  setEnabled(true);
                  patchMode({ enabled: true, knowledgeBaseIds: null });
                } else {
                  setEnabled(false);
                  patchMode({ enabled: false, knowledgeBaseIds: null });
                }
              },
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
                disabled: syncing,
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
              disabled: syncing,
              onClick: () => patchMode({ chatMode: 'knowledge' }),
            }, t('modeRag')),
            h('button', {
              type: 'button',
              className: `weknora-button weknora-button-sm${effective.chatMode === 'agent' ? ' is-active' : ''}`,
              disabled: syncing,
              onClick: () => patchMode({ chatMode: 'agent' }),
            }, t('modeAgent')),
          ),
        ),
        effective.chatMode === 'agent' && agents.length > 0 && h('div', { className: 'weknora-field' },
          h('span', { className: 'weknora-caption' }, t('popoverAgent')),
          h('select', {
            className: 'weknora-input',
            value: effective.agentId || '',
            disabled: syncing,
            onChange: e => patchMode({ agentId: e.target.value || null }),
          },
          h('option', { value: '' }, 'Default'),
          agents.map(ag => h('option', { key: ag.id, value: ag.id }, ag.name || ag.id))),
        ),
        webSearchAvailable && h('label', { className: 'weknora-popover-item' },
          h('input', {
            type: 'checkbox',
            checked: Boolean(effective.webSearchEnabled),
            disabled: syncing,
            onChange: e => patchMode({ webSearchEnabled: e.target.checked }),
          }),
          h('span', { className: 'weknora-popover-item-name' }, t('popoverWebSearch')),
        ),
      ));

      return h('div', { className: 'weknora-toggle-group', ref: rootRef },
        h('button', {
          type: 'button',
          className: 'weknora-button weknora-toggle',
          disabled: syncing,
          title: tooltipLines.join('\n'),
          'aria-pressed': enabled,
          onClick: toggle,
          onMouseDown: event => { event.preventDefault(); },
        },
        h('svg', {
          width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
          strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        }, h('path', { d: 'M12 6C9.4 4 6.8 4 3 5v13c3.8-1 6.4-1 9 1 2.6-2 5.2-2 9-1V5c-3.8-1-6.4-1-9 1Zm0 0v13' })),
        h('span', { className: 'weknora-toggle-label' }, t('toggle')),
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
      const [loading, setLoading] = useState(true);
      const [saving, setSaving] = useState(false);
      const [testing, setTesting] = useState(false);
      const [baseUrl, setBaseUrl] = useState('');
      const [apiKeyInput, setApiKeyInput] = useState('');
      const [apiKeyMeta, setApiKeyMeta] = useState({ configured: false, masked: '', directKeySet: false, authSource: 'none' });
      const [apiKeyEnv, setApiKeyEnv] = useState('WEKNORA_API_KEY');
      const [tenantId, setTenantId] = useState('');
      const [kbIdsText, setKbIdsText] = useState('');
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

      function applyLoaded(s) {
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
            if (data?.ok && data.settings) applyLoaded(data.settings);
            else setStatusMsg({ ok: false, text: data?.error || t('failed') });
          })
          .catch(err => {
            if (alive) setStatusMsg({ ok: false, text: err?.message || t('failed') });
          })
          .finally(() => { if (alive) setLoading(false); });
        return () => { alive = false; };
      }, []);

      const selectedKbSet = useMemo(() => new Set(kbIdsText.split(',').map(s => s.trim()).filter(Boolean)), [kbIdsText]);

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

      return h('div', { className: 'weknora-settings' },
        h('header', { className: 'weknora-set-hero' },
          h('div', { className: 'weknora-field', style: { gap: '4px' } },
            h('div', { className: 'weknora-row' },
              h('h2', { className: 'weknora-set-hero-title' }, h(PanelIcon), t('settingsNav')),
              h('span', { className: `weknora-badge ${apiKeyMeta.configured && baseUrl.trim() ? 'weknora-badge-ok' : 'weknora-badge-err'}` },
                apiKeyMeta.configured && baseUrl.trim() ? t('fieldApiKeySaved') : t('fieldApiKeyMissing')),
            ),
            h('span', { className: 'weknora-caption' }, t('settingsDesc')),
          ),
          h('div', { className: 'weknora-row' },
            h('button', { type: 'button', className: 'weknora-button', disabled: testing, onClick: handleTest },
              testing ? t('btnTesting') : t('btnTest')),
            h('button', { type: 'button', className: 'weknora-button weknora-btn-primary', disabled: saving, onClick: () => handleSave(false) },
              saving ? t('btnSaving') : t('btnSave')),
          ),
        ),
        statusMsg && h('div', { className: `weknora-set-banner ${statusMsg.ok ? 'is-ok' : 'is-err'}`, role: 'status' },
          h('span', null, statusMsg.text)),

        h('section', { className: 'weknora-set-card' },
          h('div', { className: 'weknora-set-card-head' },
            h('h3', { className: 'weknora-set-card-title' }, t('setSecConn')),
            h('span', { className: 'weknora-caption' }, t('setSecConnDesc')),
          ),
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
              h('div', { className: 'weknora-row' },
                h('label', null, t('fieldApiKey')),
                h('span', { className: `weknora-badge ${apiKeyMeta.configured ? 'weknora-badge-ok' : 'weknora-badge-err'}` },
                  apiKeyMeta.configured ? `${t('fieldApiKeySaved')} (${apiKeyMeta.masked})` : t('fieldApiKeyMissing')),
              ),
              apiKeyMeta.directKeySet && h('button', {
                type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-danger', disabled: saving,
                onClick: () => handleSave(true),
              }, t('fieldClearKey')),
            ),
            h('input', {
              className: 'weknora-input', type: 'password', autoComplete: 'off',
              value: apiKeyInput, placeholder: t('fieldApiKeyPlaceholder'),
              onChange: e => setApiKeyInput(e.target.value),
            }),
          ),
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
          testResult && !testResult.ok && h('div', { className: 'weknora-set-banner is-err', role: 'alert' },
            h('span', null, testResult.error || t('failed'))),
          testResult?.ok && h('div', { className: 'weknora-set-banner is-ok' },
            h('strong', null, `${t('testOk')} · ${testResult.latencyMs ?? 0} ms · ${testResult.knowledgeBases?.length ?? 0} ${t('statusKbs')}`),
            testResult.capabilities && h('div', { className: 'weknora-row' },
              testResult.capabilities.version && h('span', { className: 'weknora-badge' }, `v${testResult.capabilities.version}`),
              testResult.capabilities.vlm && h('span', { className: 'weknora-badge weknora-badge-ok' }, 'VLM'),
              testResult.capabilities.agent && h('span', { className: 'weknora-badge weknora-badge-ok' }, 'Agent'),
              testResult.capabilities.webSearch && h('span', { className: 'weknora-badge weknora-badge-ok' }, 'WebSearch'),
              testResult.capabilities.faq && h('span', { className: 'weknora-badge weknora-badge-ok' }, 'FAQ'),
            )),
        ),

        h('section', { className: 'weknora-set-card' },
          h('div', { className: 'weknora-set-card-head' },
            h('h3', { className: 'weknora-set-card-title' }, t('setSecScope')),
            h('span', { className: 'weknora-caption' }, t('setSecScopeDesc')),
          ),
          h('div', { className: 'weknora-field' },
            h('label', null, t('fieldKbs')),
            h('input', {
              className: 'weknora-input', type: 'text', value: kbIdsText,
              placeholder: 'kb-id-1, kb-id-2',
              onChange: e => setKbIdsText(e.target.value),
            }),
            h('span', { className: 'weknora-caption' }, t('fieldKbsHint')),
          ),
          testResult?.ok && Array.isArray(testResult.knowledgeBases) && testResult.knowledgeBases.length > 0 && h('div', { className: 'weknora-kb-picker' },
            h('div', { className: 'weknora-row', style: { justifyContent: 'space-between' } },
              h('span', { className: 'weknora-caption' }, `${testResult.knowledgeBases.length} ${t('statusKbs')}`),
              selectedKbSet.size > 0 && h('button', {
                type: 'button', className: 'weknora-button weknora-button-sm',
                onClick: () => setKbIdsText(''),
              }, t('kbSelectAll')),
            ),
            h('div', { className: 'weknora-kb-grid' },
              testResult.knowledgeBases.map(kb => {
                const checked = selectedKbSet.has(kb.id);
                return h('label', { key: kb.id, className: `weknora-kb-option${checked ? ' is-selected' : ''}` },
                  h('input', { type: 'checkbox', checked, onChange: () => toggleKb(kb.id) }),
                  h('span', { className: 'weknora-kb-option-meta' },
                    h('strong', { title: kb.name }, kb.name),
                    h('code', { title: kb.id }, kb.id),
                  ));
              })),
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
              Array.isArray(testResult?.agents) && testResult.agents.length > 0
                ? h('select', {
                  className: 'weknora-input',
                  value: defaultAgentId,
                  onChange: e => setDefaultAgentId(e.target.value),
                },
                h('option', { value: '' }, '—'),
                ...testResult.agents.map(agent => h('option', { key: agent.id, value: agent.id }, `${agent.name} (${agent.id})`)))
                : h('input', {
                  className: 'weknora-input', type: 'text', value: defaultAgentId,
                  placeholder: 'builtin-quick-answer',
                  onChange: e => setDefaultAgentId(e.target.value),
                }),
              h('span', { className: 'weknora-caption' }, t('fieldDefaultAgentHint')),
            ),
          ),
          h('div', { className: 'weknora-set-switches' },
            h('label', { className: 'weknora-set-switch-row' },
              h('span', { className: 'weknora-set-switch-meta' },
                h('span', { className: 'weknora-set-switch-title' }, t('fieldWebSearch')),
                h('span', { className: 'weknora-caption' }, t('setWebSearchHint')),
              ),
              h(SwitchControl, { checked: webSearchEnabled, onChange: setWebSearchEnabled }),
            ),
            h('label', { className: 'weknora-set-switch-row' },
              h('span', { className: 'weknora-set-switch-meta' },
                h('span', { className: 'weknora-set-switch-title' }, t('fieldAllowWrite')),
                h('span', { className: 'weknora-caption' }, t('fieldAllowWriteHint')),
              ),
              h(SwitchControl, { checked: allowWrite, onChange: setAllowWrite }),
            ),
          ),
        ),

        h('section', { className: 'weknora-set-card' },
          h('div', { className: 'weknora-set-card-head' },
            h('h3', { className: 'weknora-set-card-title' }, t('setSecWorkbench')),
            h('span', { className: 'weknora-caption' }, t('setSecWorkbenchDesc')),
          ),
          h('div', { className: 'weknora-kb-grid' },
            [
              ['createKb', 'wbActCreateKb'],
              ['addDoc', 'wbActAddDoc'],
              ['manageTags', 'wbActManageTags'],
              ['download', 'wbActDownload'],
              ['delete', 'wbActDelete'],
            ].map(([key, labelKey]) => {
              const checked = Boolean(workbenchActions[key]);
              return h('label', { key, className: `weknora-kb-option${checked ? ' is-selected' : ''}` },
                h('input', {
                  type: 'checkbox',
                  checked,
                  onChange: e => setWorkbenchActions(prev => ({ ...prev, [key]: e.target.checked })),
                }),
                h('span', { className: 'weknora-kb-option-meta' },
                  h('strong', null, t(labelKey)),
                ),
              );
            }),
          ),
          h('div', { className: 'weknora-field' },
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

        h('details', { className: 'weknora-set-details' },
          h('summary', null, t('fieldAdvanced')),
          h('div', { className: 'weknora-set-details-body' },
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
          h('span', { className: statusMsg ? (statusMsg.ok ? 'weknora-ok' : 'weknora-error') : 'weknora-caption', role: 'status' },
            statusMsg ? statusMsg.text : ''),
          h('div', { className: 'weknora-row' },
            h('button', { type: 'button', className: 'weknora-button', disabled: testing, onClick: handleTest },
              testing ? t('btnTesting') : t('btnTest')),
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
      const pad = n => String(n).padStart(2, '0');
      return `${String(d.getFullYear()).slice(-2)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    function fileBadgeInfo(doc) {
      if (doc.type === 'faq') return { label: 'FAQ', cls: 'is-faq' };
      if (doc.type === 'url') return { label: 'URL', cls: 'is-url' };
      const raw = (doc.fileType || doc.fileName || doc.title || '').toLowerCase();
      const extMatch = /\.([a-z0-9]{2,5})$/u.exec(raw);
      const ext = extMatch ? extMatch[1] : (doc.fileType ? doc.fileType.toLowerCase() : '');
      if (ext === 'pdf') return { label: 'PDF', cls: 'is-pdf' };
      if (ext === 'doc' || ext === 'docx') return { label: ext.toUpperCase(), cls: 'is-doc' };
      if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') return { label: ext.toUpperCase(), cls: 'is-xls' };
      if (ext === 'md' || ext === 'markdown') return { label: 'MD', cls: '' };
      if (ext === 'txt') return { label: 'TXT', cls: '' };
      if (doc.type === 'manual') return { label: 'MD', cls: '' };
      return { label: (ext || doc.type || 'DOC').slice(0, 4).toUpperCase(), cls: '' };
    }

    function renderWikiInline(text, onOpenSlug) {
      if (typeof text !== 'string' || !text) return text;
      const pattern = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[([^\]]+)\]\(([^)\s]+)\)/gu;
      const out = [];
      let last = 0;
      for (const m of text.matchAll(pattern)) {
        out.push(text.slice(last, m.index));
        last = m.index + m[0].length;
        if (m[1]) {
          const slug = m[1].trim();
          const label = (m[2] || m[1]).trim();
          out.push(h('button', { key: m.index, type: 'button', className: 'weknora-wiki-link', onClick: () => onOpenSlug(slug) }, label));
        } else if (m[3] && m[4]) {
          const href = m[4].trim();
          if (/^https?:\/\//i.test(href)) {
            out.push(h('a', { key: m.index, href, target: '_blank', rel: 'noopener noreferrer' }, m[3]));
          } else {
            out.push(h('button', { key: m.index, type: 'button', className: 'weknora-wiki-link', onClick: () => onOpenSlug(href.replace(/^\/+/, '')) }, m[3]));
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

    function renderWikiMarkdown(text, onOpenSlug, images = [], t = null) {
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
          blocks.push(h(`h${Math.min(6, hMatch[1].length + 1)}`, { key: i, id: hid }, renderWikiInline(hMatch[2], onOpenSlug)));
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
          blocks.push(h('ul', { key: i }, items.map((it, idx) => h('li', { key: idx }, renderWikiInline(it, onOpenSlug)))));
          continue;
        }
        const para = [line];
        while (i < lines.length && lines[i].trim() && !/^ {0,3}(?:#{1,6}\s+|`{3,}|~{3,}|[-*+]\s+)/u.test(lines[i]) && !IMG_LINE_RE.test(lines[i].trim())) {
          para.push(lines[i++]);
        }
        blocks.push(h('p', { key: i }, para.map((ln, idx) => h(Fragment, { key: idx }, idx > 0 ? h('br') : null, renderWikiInline(ln, onOpenSlug)))));
      }
      return h('div', { className: 'weknora-body' }, blocks);
    }

    function computeGraphLayout(nodes, edges) {
      const capped = nodes.slice(0, 220);
      const idToIndex = new Map(capped.map((n, idx) => [n.id, idx]));
      const activeEdges = edges.filter(e => idToIndex.has(e.source) && idToIndex.has(e.target));
      const count = capped.length;
      if (!count) return { positions: [], edges: [] };
      const width = 920;
      const height = 560;
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.36;
      const pos = capped.map((n, idx) => {
        const angle = (2 * Math.PI * idx) / count;
        const r = n.pageType === 'index' ? 0 : radius * (0.55 + 0.45 * ((idx % 5) / 4));
        return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r, vx: 0, vy: 0 };
      });
      const iterations = count > 120 ? 35 : 65;
      const kRepel = 2600;
      const kSpring = 0.035;
      const targetLen = count > 80 ? 85 : 115;
      for (let iter = 0; iter < iterations; iter++) {
        for (let a = 0; a < count; a++) {
          for (let b = a + 1; b < count; b++) {
            const dx = pos[b].x - pos[a].x;
            const dy = pos[b].y - pos[a].y;
            const d2 = dx * dx + dy * dy + 25;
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
          pos[i].vx += (cx - pos[i].x) * 0.008;
          pos[i].vy += (cy - pos[i].y) * 0.008;
          pos[i].x += Math.max(-18, Math.min(18, pos[i].vx * 0.45));
          pos[i].y += Math.max(-18, Math.min(18, pos[i].vy * 0.45));
          pos[i].vx *= 0.6;
          pos[i].vy *= 0.6;
        }
      }
      return {
        positions: capped.map((node, idx) => ({ ...node, x: pos[idx].x, y: pos[idx].y })),
        edges: activeEdges,
        idToIndex,
      };
    }

    function graphNodeColor(pageType) {
      const t = (pageType || '').toLowerCase();
      if (t === 'index') return '#22c55e';
      if (t === 'summary') return '#3b82f6';
      if (t === 'entity') return '#14b8a6';
      if (t === 'concept') return '#a855f7';
      return '#94a3b8';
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

    function WikiView({ kbId, kbName, initialSlug, onAskCopy, t }) {
      const [pages, setPages] = useState([]);
      const [folders, setFolders] = useState([]);
      const [subTab, setSubTab] = useState('knowledge'); // 'knowledge' | 'summary'
      const [searchText, setSearchText] = useState('');
      const [expandedFolders, setExpandedFolders] = useState({});
      const [activeSlug, setActiveSlug] = useState(initialSlug || 'index');
      const [history, setHistory] = useState([initialSlug || 'index']);
      const [historyIdx, setHistoryIdx] = useState(0);
      const [activePage, setActivePage] = useState(null);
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

      const headings = useMemo(() => extractWikiHeadings(activePage?.content || ''), [activePage?.content]);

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
          const group = p.folderName || (p.folderId ? folderNameById.get(p.folderId) : '') || p.pageType || t('wikiUncategorized');
          if (!groups.has(group)) groups.set(group, []);
          groups.get(group).push(p);
        }
        return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh-Hans-CN'));
      }, [knowledgePages, folderNameById, t]);

      return h('div', { className: 'weknora-wiki-layout' },
        h('aside', { className: 'weknora-wiki-sidebar' },
          h('input', {
            className: 'weknora-input',
            type: 'search',
            value: searchText,
            placeholder: t('wikiSearch'),
            onChange: e => setSearchText(e.target.value),
            onKeyDown: e => { if (e.key === 'Enter') loadPages(e.target.value); },
          }),
          h('button', {
            type: 'button',
            className: `weknora-wiki-item${activeSlug === 'index' ? ' is-active' : ''}`,
            onClick: () => openPage('index'),
          }, h('span', { className: 'weknora-wiki-item-label' }, `📑 ${t('wikiIndex')}`)),
          h('div', { className: 'weknora-row', style: { gap: '4px' } },
            h('button', {
              type: 'button',
              className: `weknora-wb-navtab${subTab === 'knowledge' ? ' is-active' : ''}`,
              onClick: () => setSubTab('knowledge'),
            }, `${t('wikiKnowledge')} (${knowledgePages.length})`),
            h('button', {
              type: 'button',
              className: `weknora-wb-navtab${subTab === 'summary' ? ' is-active' : ''}`,
              onClick: () => setSubTab('summary'),
            }, `${t('wikiSummary')} (${summaryPages.length})`),
          ),
          h('div', { className: 'weknora-wiki-tree' },
            loadingList && h(PendingStatus, { t, labelKey: 'pendingDocs' }),
            !loadingList && subTab === 'summary' && summaryPages.map(p => h('button', {
              key: p.slug, type: 'button',
              className: `weknora-wiki-item${activeSlug === p.slug ? ' is-active' : ''}`,
              onClick: () => openPage(p.slug),
            }, h('span', { className: 'weknora-wiki-item-label', title: p.title }, p.title))),
            !loadingList && subTab === 'knowledge' && groupedKnowledge.map(([group, items]) => {
              const isOpen = expandedFolders[group] === true || searchText.trim().length > 0;
              return h('div', { key: group },
                h('button', {
                  type: 'button',
                  className: 'weknora-wiki-folder-head',
                  onClick: () => setExpandedFolders(prev => ({ ...prev, [group]: !prev[group] })),
                },
                h('span', { className: 'weknora-wiki-item-label' }, `${isOpen ? '▾' : '▸'} ${group}`),
                h('span', { className: 'weknora-caption' }, String(items.length))),
                isOpen && h('div', { className: 'weknora-wiki-children' },
                  items.map(p => h('button', {
                    key: p.slug, type: 'button',
                    className: `weknora-wiki-item${activeSlug === p.slug ? ' is-active' : ''}`,
                    onClick: () => openPage(p.slug),
                  }, h('span', { className: 'weknora-wiki-item-label', title: p.title }, p.title)))),
              );
            }),
          ),
        ),
        h('main', { className: 'weknora-wiki-reader', ref: readerRef },
          loadingPage && h(PendingStatus, { t, labelKey: 'pendingDocs' }),
          !loadingPage && errorMsg && h('p', { className: 'weknora-caption' }, errorMsg),
          !loadingPage && !errorMsg && !activePage && h('p', { className: 'weknora-caption' }, t('wikiEmpty')),
          !loadingPage && activePage && h(Fragment, null,
            h('div', { className: 'weknora-header' },
              h('div', { className: 'weknora-actions' },
                h('button', {
                  type: 'button', className: 'weknora-button weknora-button-sm',
                  disabled: historyIdx <= 0, title: t('wikiBack'),
                  onClick: () => goHistory(-1),
                }, '←'),
                h('button', {
                  type: 'button', className: 'weknora-button weknora-button-sm',
                  disabled: historyIdx >= history.length - 1, title: t('wikiForward'),
                  onClick: () => goHistory(1),
                }, '→'),
              ),
              h('h2', { style: { margin: 0, fontSize: '20px' } }, activePage.title || activePage.slug),
              activePage.pageType && h('span', { className: 'weknora-badge' }, activePage.pageType),
              activePage.updatedAt && h('span', { className: 'weknora-caption' }, formatShortTime(activePage.updatedAt)),
              onAskCopy && h('button', {
                type: 'button',
                className: 'weknora-button weknora-button-sm',
                style: { marginInlineStart: 'auto' },
                onClick: () => onAskCopy(activePage.title || activePage.slug),
              }, t('wbCopyAsk')),
            ),
            headings.length >= 2 && h('nav', { className: 'weknora-wiki-toc', 'aria-label': t('wikiToc') },
              h('span', { className: 'weknora-caption' }, `${t('wikiToc')}:`),
              headings.slice(0, 14).map(hd => h('button', {
                key: hd.id, type: 'button', className: 'weknora-wiki-toc-btn',
                onClick: () => readerRef.current?.querySelector(`#${hd.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
              }, hd.text)),
            ),
            renderWikiMarkdown(activePage.content || activePage.summary || '', openPage, activePage.images || [], t),
            activePage.outLinks?.length > 0 && h('div', { className: 'weknora-field' },
              h('span', { className: 'weknora-caption' }, t('wikiRelated')),
              h('div', { className: 'weknora-actions' }, activePage.outLinks.map(slug => h('button', {
                key: slug, type: 'button', className: 'weknora-button weknora-button-sm',
                onClick: () => openPage(slug),
              }, slug))),
            ),
            activePage.inLinks?.length > 0 && h('div', { className: 'weknora-field' },
              h('span', { className: 'weknora-caption' }, t('wikiBacklinks')),
              h('div', { className: 'weknora-actions' }, activePage.inLinks.map(slug => h('button', {
                key: slug, type: 'button', className: 'weknora-button weknora-button-sm',
                onClick: () => openPage(slug),
              }, slug))),
            ),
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
      const [selectedId, setSelectedId] = useState('');
      const [hoveredId, setHoveredId] = useState('');
      const [hiddenTypes, setHiddenTypes] = useState(() => new Set());
      const [hopLimit, setHopLimit] = useState(0); // 0 = all, 1 = 1-hop, 2 = 2-hop
      const [zoom, setZoom] = useState(1);
      const [pan, setPan] = useState({ x: 0, y: 0 });
      const dragRef = useRef(null);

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

      const filteredNodes = useMemo(() => {
        const q = queryText.trim().toLowerCase();
        let list = nodes.filter(n => {
          const typeKey = (n.pageType || '').toLowerCase();
          if (typeKey && hiddenTypes.has(typeKey)) return false;
          if (!q) return true;
          return n.title.toLowerCase().includes(q) || n.slug.toLowerCase().includes(q) || (n.group || '').toLowerCase().includes(q);
        });
        if (selectedId && hopLimit > 0) {
          const allowed = new Set([selectedId]);
          let frontier = [selectedId];
          for (let step = 0; step < hopLimit; step++) {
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
      }, [nodes, queryText, hiddenTypes, selectedId, hopLimit, fullNeighborMap]);

      const layout = useMemo(() => computeGraphLayout(filteredNodes, edges), [filteredNodes, edges]);

      function fitView() {
        if (!layout.positions.length) { setZoom(1); setPan({ x: 0, y: 0 }); return; }
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (const n of layout.positions) {
          if (n.x < minX) minX = n.x;
          if (n.x > maxX) maxX = n.x;
          if (n.y < minY) minY = n.y;
          if (n.y > maxY) maxY = n.y;
        }
        const spanX = Math.max(120, maxX - minX + 120);
        const spanY = Math.max(100, maxY - minY + 100);
        const nextZoom = Math.max(0.4, Math.min(2.2, +(Math.min(860 / spanX, 500 / spanY)).toFixed(2)));
        const midX = (minX + maxX) / 2;
        const midY = (minY + maxY) / 2;
        setZoom(nextZoom);
        setPan({ x: Math.round((460 - midX) * nextZoom), y: Math.round((280 - midY) * nextZoom) });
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

      return h('div', { style: { display: 'flex', flexDirection: 'column', flex: 1, minBlockSize: 0, overflow: 'hidden' } },
        h('div', { className: 'weknora-wb-toolbar' },
          h('div', { className: 'weknora-row' },
            h('span', { className: 'weknora-badge' }, `${layout.positions.length} ${t('graphNodes')}`),
            h('span', { className: 'weknora-badge' }, `${layout.edges.length} ${t('graphEdges')}`),
          ),
          h('div', { className: 'weknora-wb-tools' },
            h('input', {
              className: 'weknora-input weknora-wb-search',
              type: 'search',
              value: queryText,
              placeholder: t('graphFilterPlaceholder'),
              onChange: e => setQueryText(e.target.value),
              onKeyDown: e => { if (e.key === 'Enter' && queryText.trim()) runEntitySearch(); },
            }),
            h('button', { type: 'button', className: 'weknora-button', disabled: loading || !queryText.trim(), onClick: runEntitySearch }, t('graphEntitySearch')),
            h('button', { type: 'button', className: 'weknora-button', onClick: () => setZoom(z => Math.min(2.5, +(z + 0.2).toFixed(2))) }, '+'),
            h('button', { type: 'button', className: 'weknora-button', onClick: () => setZoom(z => Math.max(0.4, +(z - 0.2).toFixed(2))) }, '−'),
            h('button', { type: 'button', className: 'weknora-button', onClick: fitView }, t('graphFit')),
            h('button', { type: 'button', className: 'weknora-button', onClick: () => { setZoom(1); setPan({ x: 0, y: 0 }); setQueryText(''); setHiddenTypes(new Set()); setHopLimit(0); loadWikiGraph(); } }, t('graphReset')),
          ),
        ),
        loading
          ? h('div', { className: 'weknora-wb-empty' }, h(PendingStatus, { t, labelKey: 'pendingDocs' }))
          : layout.positions.length === 0
            ? h('div', { className: 'weknora-wb-empty' }, h('p', null, errorMsg || t('graphEmpty')))
            : h('div', { className: `weknora-graph-layout${selectedNode ? '' : ' no-inspector'}` },
              h('div', {
                className: 'weknora-graph-stage',
                onWheel: e => {
                  e.preventDefault();
                  setZoom(z => Math.max(0.35, Math.min(2.6, +(z + (e.deltaY < 0 ? 0.12 : -0.12)).toFixed(2))));
                },
                onMouseDown: e => {
                  if (e.target.closest?.('[data-node-id]')) return;
                  dragRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
                },
                onMouseMove: e => {
                  if (!dragRef.current) return;
                  setPan({ x: e.clientX - dragRef.current.x, y: e.clientY - dragRef.current.y });
                },
                onMouseUp: () => { dragRef.current = null; },
                onMouseLeave: () => { dragRef.current = null; },
              },
              h('svg', { className: 'weknora-graph-svg', viewBox: '0 0 920 560' },
                h('g', { transform: `translate(${pan.x} ${pan.y}) translate(460 280) scale(${zoom}) translate(-460 -280)` },
                  layout.edges.map((edge, idx) => {
                    const a = nodeById.get(edge.source);
                    const b = nodeById.get(edge.target);
                    if (!a || !b) return null;
                    const highlighted = focusId && (edge.source === focusId || edge.target === focusId);
                    const dimmed = focusId && !highlighted;
                    return h('line', {
                      key: idx,
                      x1: a.x, y1: a.y, x2: b.x, y2: b.y,
                      stroke: highlighted ? '#22c55e' : 'currentColor',
                      strokeOpacity: dimmed ? 0.06 : (highlighted ? 0.75 : 0.22),
                      strokeWidth: highlighted ? 1.8 : 1,
                    });
                  }),
                  layout.positions.map(node => {
                    const deg = neighborMap.get(node.id)?.size ?? node.linkCount ?? 0;
                    const r = Math.min(16, Math.max(5.5, 5.5 + Math.sqrt(deg) * 2.2));
                    const isFocused = focusId === node.id;
                    const isNeighbor = focusId && neighborMap.get(focusId)?.has(node.id);
                    const dimmed = focusId && !isFocused && !isNeighbor;
                    const showLabel = isFocused || isNeighbor || layout.positions.length <= 45 || deg >= 4;
                    return h('g', {
                      key: node.id,
                      'data-node-id': node.id,
                      transform: `translate(${node.x} ${node.y})`,
                      style: { cursor: 'pointer', opacity: dimmed ? 0.22 : 1 },
                      onMouseEnter: () => setHoveredId(node.id),
                      onMouseLeave: () => setHoveredId(''),
                      onClick: () => setSelectedId(node.id),
                    },
                    h('circle', {
                      r,
                      fill: graphNodeColor(node.pageType),
                      stroke: isFocused ? '#fff' : 'none',
                      strokeWidth: isFocused ? 2 : 0,
                    }),
                    showLabel && h('text', {
                      y: r + 12,
                      textAnchor: 'middle',
                      fill: 'currentColor',
                      fontSize: isFocused ? 12 : 10.5,
                      fontWeight: isFocused ? 600 : 400,
                    }, node.title.length > 22 ? `${node.title.slice(0, 22)}…` : node.title));
                  }),
                ),
              ),
              h('div', { className: 'weknora-graph-legend' },
                [['index', '#22c55e', t('wikiIndex')], ['summary', '#3b82f6', t('wikiSummary')], ['entity', '#14b8a6', 'Entity'], ['concept', '#a855f7', 'Concept']].map(([k, color, label]) => {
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
              )),
              selectedNode && h('aside', { className: 'weknora-graph-inspector' },
                h('div', { className: 'weknora-row', style: { justifyContent: 'space-between' } },
                  h('strong', null, selectedNode.title),
                  h('button', { type: 'button', className: 'weknora-button weknora-button-sm', onClick: () => setSelectedId('') }, t('close')),
                ),
                h('div', { className: 'weknora-row' },
                  selectedNode.pageType && h('span', { className: 'weknora-badge' }, selectedNode.pageType),
                  selectedNode.group && h('span', { className: 'weknora-badge' }, selectedNode.group),
                ),
                selectedNode.slug && h('button', {
                  type: 'button', className: 'weknora-button weknora-btn-primary',
                  onClick: () => onOpenWikiSlug(selectedNode.slug),
                }, t('graphOpenWiki')),
                onAskCopy && h('button', {
                  type: 'button', className: 'weknora-button',
                  onClick: () => onAskCopy(selectedNode.title || selectedNode.slug),
                }, t('wbCopyAsk')),
                h('div', { className: 'weknora-actions' },
                  [[0, t('graphHopAll')], [1, t('graphHop1')], [2, t('graphHop2')]].map(([hop, label]) => h('button', {
                    key: hop, type: 'button',
                    className: 'weknora-button weknora-button-sm',
                    'aria-pressed': hopLimit === hop,
                    onClick: () => setHopLimit(hop),
                  }, label))),
                selectedNeighbors.length > 0 && h('div', { className: 'weknora-field' },
                  h('span', { className: 'weknora-caption' }, `${t('graphNeighbors')} (${selectedNeighbors.length})`),
                  h('div', { className: 'weknora-wiki-tree' },
                    selectedNeighbors.map(nb => h('button', {
                      key: nb.id, type: 'button', className: 'weknora-wiki-item',
                      onClick: () => setSelectedId(nb.id),
                    }, h('span', { className: 'weknora-wiki-item-label' }, nb.title)))),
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
      const [treeOpen, setTreeOpen] = useState(true);
      const [kbTreeQuery, setKbTreeQuery] = useState('');
      const [groupByPrefix, setGroupByPrefix] = useState(true);
      const [collapsedGroups, setCollapsedGroups] = useState(() => new Set());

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
      const [previewMode, setPreviewMode] = useState('full'); // 'full' | 'chunks'
      const [loadingChunks, setLoadingChunks] = useState(false);
      const [previewImage, setPreviewImage] = useState(null);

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

      const filteredTreeKbs = useMemo(() => {
        const q = kbTreeQuery.trim().toLowerCase();
        if (!q) return kbs;
        return kbs.filter(kb => (kb.name || '').toLowerCase().includes(q) || (kb.id || '').toLowerCase().includes(q));
      }, [kbs, kbTreeQuery]);

      const kbTreeStructure = useMemo(() => {
        if (!groupByPrefix || kbTreeQuery.trim()) {
          return { groups: [], standalone: filteredTreeKbs };
        }
        const byPrefix = new Map();
        const order = [];
        for (const kb of filteredTreeKbs) {
          const name = kb.name || kb.id || '';
          const match = /^([A-Za-z0-9\u4e00-\u9fa5]{2,12})[-_/](.+)$/u.exec(name);
          const prefixKey = match ? match[1] : '';
          if (prefixKey) {
            if (!byPrefix.has(prefixKey)) {
              byPrefix.set(prefixKey, []);
              order.push(prefixKey);
            }
            byPrefix.get(prefixKey).push(kb);
          } else {
            if (!byPrefix.has('__solo__')) byPrefix.set('__solo__', []);
            byPrefix.get('__solo__').push(kb);
          }
        }
        const groups = [];
        const standalone = [];
        for (const key of order) {
          const items = byPrefix.get(key) || [];
          if (items.length >= 2) groups.push({ key, items });
          else standalone.push(...items);
        }
        standalone.push(...(byPrefix.get('__solo__') || []));
        return { groups, standalone };
      }, [filteredTreeKbs, groupByPrefix, kbTreeQuery]);

      function selectTreeKb(kbId) {
        if (kbId !== selectedKbId) {
          setSelectedTagId('');
          setSelectedKbId(kbId);
        } else if (selectedTagId) {
          setSelectedTagId('');
        }
      }

      function toggleTreeGroup(groupKey) {
        setCollapsedGroups(prev => {
          const next = new Set(prev);
          if (next.has(groupKey)) next.delete(groupKey);
          else next.add(groupKey);
          return next;
        });
      }

      function renderKbTreeNode(kb) {
        const isCurrent = activeKb?.id === kb.id;
        const showTagBranch = isCurrent && wbTab === 'docs' && !isFaq && tags.length > 0;
        return h('div', { key: kb.id, className: 'weknora-wb-tree-group' },
          h('button', {
            type: 'button',
            className: `weknora-wb-tree-node${isCurrent ? ' is-active' : ''}`,
            title: kb.name || kb.id,
            onClick: () => selectTreeKb(kb.id),
          },
          h('svg', {
            width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
            strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', style: { flex: 'none', opacity: isCurrent ? 1 : 0.72 },
          }, h('path', { d: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z' })),
          h('span', { className: 'weknora-wb-tree-label' }, kb.name || kb.id),
          kb.type === 'faq' && h('span', { className: 'weknora-badge', style: { fontSize: '10px', padding: '0 4px' } }, 'FAQ'),
          kb.knowledgeCount !== undefined && h('span', { className: 'weknora-wb-tree-count' }, kb.knowledgeCount)),
          showTagBranch && h('div', { className: 'weknora-wb-tree-tags' },
            h('button', {
              type: 'button',
              className: `weknora-wb-tree-tag${selectedTagId === '' ? ' is-active' : ''}`,
              onClick: () => setSelectedTagId(''),
            }, h('span', { className: 'weknora-wb-tree-label' }, t('wbTreeAllDocs'))),
            tags.map(tag => h('button', {
              key: tag.id,
              type: 'button',
              className: `weknora-wb-tree-tag${selectedTagId === tag.id ? ' is-active' : ''}`,
              title: tag.name,
              onClick: () => setSelectedTagId(tag.id),
            }, h('span', { className: 'weknora-wb-tree-label' }, `# ${tag.name}`))),
          ),
        );
      }

      const showBatchCol = !isFaq && (wbActions.delete || (wbActions.manageTags && tags.length > 0));
      const activeTagLabel = selectedTagId ? (tagMap.get(selectedTagId) || selectedTagId) : '';

      return h(ImageViewer.Provider, { value: setPreviewImage }, h('div', { className: 'weknora-wb' },
        h('header', { className: 'weknora-wb-topbar' },
          h('div', { className: 'weknora-wb-crumb' },
            h('button', {
              type: 'button',
              className: 'weknora-button weknora-button-sm',
              title: t('wbTreeToggle'),
              'aria-label': t('wbTreeToggle'),
              'aria-pressed': treeOpen,
              onClick: () => setTreeOpen(v => !v),
              style: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '2px 6px' },
            }, h('svg', {
              width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
              strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
            }, h('rect', { x: 3, y: 4, width: 18, height: 16, rx: 2 }), h('path', { d: 'M9 4v16' }))),
            h(PanelIcon),
            h('span', null, t('wbBreadcrumb')),
            activeKb && h(Fragment, null,
              h('span', { className: 'weknora-caption' }, '›'),
              h('span', { className: 'weknora-wb-crumb-name', title: activeKb.name }, activeKb.name),
              activeTagLabel && h(Fragment, null,
                h('span', { className: 'weknora-caption' }, '›'),
                h('span', { className: 'weknora-badge' }, `# ${activeTagLabel}`),
              ),
              h('div', { className: 'weknora-wb-navtabs', role: 'tablist' },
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
          ),
          wbNotice && h('div', { className: 'weknora-wb-notice', role: 'status', title: wbNotice },
            h('svg', {
              width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
              strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
            }, h('path', { d: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9' }), h('path', { d: 'M13.73 21a2 2 0 0 1-3.46 0' })),
            h('span', { className: 'weknora-wb-notice-text' }, wbNotice),
          ),
          h('div', { className: 'weknora-row' },
            hasProcessingDocs && wbTab === 'docs' && h('span', { className: 'weknora-badge weknora-badge-ok' }, t('wbAutoPolling')),
            toastMsg && h('span', { className: 'weknora-ok', role: 'status', style: { fontSize: '12.5px' } }, toastMsg),
            wbActions.createKb && h('button', {
              type: 'button', className: 'weknora-button weknora-button-sm',
              onClick: () => { setShowNewKb(v => !v); setShowAddDoc(false); setShowTagMgr(false); setWbTab('docs'); },
            }, t('wbNewKb')),
            h('button', {
              type: 'button', className: 'weknora-button weknora-button-sm', disabled: loadingKbs || loadingDocs,
              onClick: () => { loadKbs(selectedKbId); if (selectedKbId && wbTab === 'docs') loadDocs(selectedKbId, keyword, selectedTagId, docsPage); },
            }, t('wbRefresh')),
          ),
        ),
        h('div', { className: 'weknora-wb-shell' },
          treeOpen && h('aside', { className: 'weknora-wb-tree-pane', 'aria-label': t('wbBreadcrumb') },
            h('div', { className: 'weknora-wb-tree-head' },
              h('input', {
                type: 'search',
                className: 'weknora-wb-tree-search',
                value: kbTreeQuery,
                placeholder: t('wbTreeSearch'),
                onChange: e => setKbTreeQuery(e.target.value),
              }),
              kbs.length > 2 && h('button', {
                type: 'button',
                className: 'weknora-button weknora-button-sm',
                'aria-pressed': groupByPrefix,
                onClick: () => setGroupByPrefix(v => !v),
                style: { flex: 'none', padding: '1px 6px', fontSize: '11px' },
              }, groupByPrefix ? t('wbTreeGroupOn') : t('wbTreeGroupOff')),
            ),
            h('div', { className: 'weknora-wb-tree-scroll' },
              loadingKbs && kbs.length === 0 && h('span', { className: 'weknora-caption', style: { padding: '8px' } }, t('pendingKbs')),
              !loadingKbs && kbs.length === 0 && h('span', { className: 'weknora-caption', style: { padding: '8px' } }, t('wbNotConfigured')),
              !loadingKbs && kbs.length > 0 && filteredTreeKbs.length === 0 && h('span', { className: 'weknora-caption', style: { padding: '8px' } }, t('wbTreeEmpty')),
              kbTreeStructure.groups.map(group => {
                const collapsed = collapsedGroups.has(group.key);
                const totalCount = group.items.reduce((acc, item) => acc + (typeof item.knowledgeCount === 'number' ? item.knowledgeCount : 0), 0);
                return h('div', { key: group.key, className: 'weknora-wb-tree-group' },
                  h('button', {
                    type: 'button',
                    className: 'weknora-wb-tree-folder',
                    'aria-expanded': !collapsed,
                    onClick: () => toggleTreeGroup(group.key),
                  },
                  h('svg', {
                    width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
                    strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round',
                    style: { flex: 'none', transform: collapsed ? 'rotate(-90deg)' : 'rotate(0deg)', transition: 'transform 140ms' },
                  }, h('path', { d: 'M6 9l6 6 6-6' })),
                  h('span', { className: 'weknora-wb-tree-label' }, group.key),
                  h('span', { className: 'weknora-wb-tree-count' }, `${group.items.length}`),
                  totalCount > 0 && h('span', { className: 'weknora-wb-tree-count', title: `${totalCount} ${t('wbDocsCount')}` }, totalCount)),
                  !collapsed && h('div', { className: 'weknora-wb-tree-children' },
                    group.items.map(kb => renderKbTreeNode(kb)),
                  ),
                );
              }),
              kbTreeStructure.standalone.map(kb => renderKbTreeNode(kb)),
            ),
          ),
          wbTab === 'wiki' && activeKb && h('div', { className: 'weknora-wb-main' },
            h(WikiView, { kbId: activeKb.id, kbName: activeKb.name, initialSlug: wikiTargetSlug, onAskCopy: handleCopyAskPrompt, t }),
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
            h('section', { className: 'weknora-wb-list-pane' },
              activeKb && h('div', { className: 'weknora-wb-list-head' },
                h('div', { className: 'weknora-wb-list-title-row' },
                  h('div', { className: 'weknora-row', style: { gap: '6px', minInlineSize: 0 } },
                    h('strong', { style: { fontSize: '13.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, activeKb.name),
                    h('span', { className: 'weknora-caption', style: { fontSize: '12px' } }, `${total} ${t('wbDocsCount')}`),
                    isFaq && h('span', { className: 'weknora-badge' }, 'FAQ'),
                  ),
                  h('div', { className: 'weknora-row', style: { gap: '4px', flexWrap: 'nowrap' } },
                    !isFaq && wbActions.manageTags && h('button', {
                      type: 'button', className: 'weknora-button weknora-button-sm',
                      onClick: () => { setShowTagMgr(v => !v); setShowAddDoc(false); setShowNewKb(false); },
                    }, t('wbManageTags')),
                    wbActions.addDoc && (isFaq
                      ? h('button', {
                        type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-primary',
                        onClick: () => {
                          setEditingFaqId('');
                          setFaqQuestion('');
                          setFaqAnswer('');
                          setFaqSimilar('');
                          setShowFaqForm(v => !v);
                          setShowNewKb(false);
                        },
                      }, t('wbAddFaq'))
                      : h('button', {
                        type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-primary',
                        onClick: () => { setShowAddDoc(v => !v); setShowNewKb(false); setShowTagMgr(false); },
                      }, t('wbAddDoc'))),
                  ),
                ),
                h('div', { className: 'weknora-wb-list-search-row' },
                  showBatchCol && docs.length > 0 && h('input', {
                    type: 'checkbox',
                    title: t('wbSelectedCount'),
                    checked: docs.length > 0 && docs.every(d => selectedDocIds.has(d.id)),
                    onChange: e => {
                      if (e.target.checked) setSelectedDocIds(new Set(docs.map(d => d.id).filter(Boolean)));
                      else setSelectedDocIds(new Set());
                    },
                  }),
                  h('input', {
                    className: 'weknora-wb-tree-search',
                    type: 'search',
                    value: keyword,
                    placeholder: t('wbSearchPlaceholder'),
                    onChange: e => setKeyword(e.target.value),
                    onKeyDown: e => { if (e.key === 'Enter') { setDocsPage(1); loadDocs(selectedKbId, e.target.value, selectedTagId, 1); } },
                  }),
                ),
              ),
              showBatchCol && selectedDocIds.size > 0 && h('div', {
                className: 'weknora-wb-batchbar',
                style: { margin: '6px 8px 2px', padding: '6px 8px', gap: '6px' },
              },
                h('strong', { style: { fontSize: '12px' } }, `${selectedDocIds.size} ${t('wbSelectedCount')}`),
                wbActions.manageTags && tags.length > 0 && h(Fragment, null,
                  h('select', {
                    className: 'weknora-wb-select',
                    style: { padding: '2px 6px', fontSize: '12px', maxInlineSize: '110px' },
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
                wbActions.delete && h('button', {
                  type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-danger', disabled: submitting,
                  onClick: handleBatchDeleteDocs,
                }, t('wbBatchDelete')),
                h('button', {
                  type: 'button', className: 'weknora-button weknora-button-sm',
                  style: { marginInlineStart: 'auto' },
                  onClick: () => setSelectedDocIds(new Set()),
                }, t('wbClearSelection')),
              ),
              h('div', {
                className: `weknora-wb-doclist${dragging ? ' is-dragging' : ''}`,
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
                  : docs.length === 0
                    ? h('div', { className: 'weknora-wb-empty', style: { padding: '28px 14px' } },
                      h('p', { style: { fontSize: '12.5px' } }, t('wbEmptyState')),
                      wbActions.addDoc && h('button', { type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-primary', onClick: () => setShowAddDoc(true) }, t('wbAddDoc')))
                    : docs.map((doc, idx) => {
                      const badge = fileBadgeInfo(doc);
                      const sizeStr = formatFileSize(doc.fileSize);
                      const timeStr = formatShortTime(doc.createdAt || doc.updatedAt);
                      const tagLabel = doc.tagId ? (tagMap.get(doc.tagId) || doc.tagId) : '';
                      const isChecked = selectedDocIds.has(doc.id);
                      const isActive = chunksDoc?.id === doc.id;
                      return h('div', {
                        key: doc.id || idx,
                        className: `weknora-wb-docitem${isActive ? ' is-active' : ''}`,
                        onClick: () => handleViewChunks(doc, 1),
                      },
                        showBatchCol && h('input', {
                          type: 'checkbox',
                          style: { marginTop: '6px', flex: 'none' },
                          checked: isChecked,
                          onClick: e => e.stopPropagation(),
                          onChange: () => setSelectedDocIds(prev => {
                            const next = new Set(prev);
                            if (next.has(doc.id)) next.delete(doc.id);
                            else next.add(doc.id);
                            return next;
                          }),
                        }),
                        h('span', { className: `weknora-wb-fileicon ${badge.cls}`, style: { inlineSize: '28px', blockSize: '28px', fontSize: '9px' } }, badge.label),
                        h('div', { className: 'weknora-wb-docitem-body' },
                          h('span', { className: 'weknora-wb-docitem-title', title: doc.title || doc.fileName }, doc.title || doc.fileName || t('source')),
                          h('div', { className: 'weknora-wb-docitem-meta' },
                            renderStatus(doc.parseStatus),
                            sizeStr && h('span', null, sizeStr),
                            timeStr && h('span', null, timeStr),
                            tagLabel && h('span', { className: 'weknora-badge', style: { fontSize: '10.5px', padding: '0 5px' } }, tagLabel),
                          ),
                        ),
                      );
                    }),
              ),
              activeKb && (docsPage > 1 || total > docsPage * DOCS_PAGE_SIZE) && h('div', {
                className: 'weknora-wb-pager',
                style: { padding: '8px 10px', justifyContent: 'space-between' },
              },
                h('span', { className: 'weknora-caption', style: { fontSize: '12px' } }, `${docsPage} / ${Math.max(1, Math.ceil(total / DOCS_PAGE_SIZE))} (${total})`),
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
            h('section', { className: 'weknora-wb-detail-pane' },
              errorMsg && h('div', { style: { padding: '10px 18px 0' } },
                h('p', { className: 'weknora-error', role: 'alert', style: { margin: 0 } }, errorMsg)),
              wbActions.manageTags && showTagMgr && activeKb && !isFaq && h('section', { className: 'weknora-wb-panel', style: { margin: '12px 16px 0' } },
                h('div', { className: 'weknora-row', style: { justifyContent: 'space-between' } },
                  h('strong', null, t('wbManageTags')),
                  h('button', { type: 'button', className: 'weknora-button weknora-button-sm', onClick: () => setShowTagMgr(false) }, t('close')),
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
                    h('span', null, tag.name),
                    h('div', { className: 'weknora-actions' },
                      h('button', { type: 'button', className: 'weknora-button weknora-button-sm', onClick: () => handleRenameTag(tag) }, t('wbTagRename')),
                      wbActions.delete && h('button', { type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-danger', onClick: () => handleDeleteTag(tag) }, t('wbDelete')),
                    ),
                  ))),
              ),
              wbActions.addDoc && showFaqForm && activeKb && isFaq && h('section', { className: 'weknora-wb-panel', style: { margin: '12px 16px 0' } },
                h('strong', null, editingFaqId ? t('wbEditFaq') : t('wbAddFaq')),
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
              wbActions.createKb && showNewKb && h('section', { className: 'weknora-wb-panel', style: { margin: '12px 16px 0' } },
                h('strong', null, t('wbNewKb')),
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
              wbActions.addDoc && showAddDoc && activeKb && h('section', { className: 'weknora-wb-panel', style: { margin: '12px 16px 0' } },
                h('div', { className: 'weknora-wb-tabs' },
                  h('button', { type: 'button', className: 'weknora-button weknora-button-sm', 'aria-pressed': addTab === 'upload', onClick: () => setAddTab('upload') }, t('wbTabUpload')),
                  h('button', { type: 'button', className: 'weknora-button weknora-button-sm', 'aria-pressed': addTab === 'url', onClick: () => setAddTab('url') }, t('wbTabUrl')),
                  h('button', { type: 'button', className: 'weknora-button weknora-button-sm', 'aria-pressed': addTab === 'note', onClick: () => setAddTab('note') }, t('wbTabNote')),
                  tags.length > 0 && h('select', {
                    className: 'weknora-wb-select', style: { marginInlineStart: 'auto', padding: '2px 8px', fontSize: '12px' },
                    value: uploadTagId, onChange: e => setUploadTagId(e.target.value),
                  },
                  h('option', { value: '' }, t('wbAllTags')),
                  ...tags.map(tag => h('option', { key: tag.id, value: tag.id }, tag.name))),
                  h('button', { type: 'button', className: 'weknora-button weknora-button-sm', style: tags.length > 0 ? undefined : { marginInlineStart: 'auto' }, onClick: () => setShowAddDoc(false) }, t('close')),
                ),
                addTab === 'upload' && h('div', {
                  className: 'weknora-wb-drop',
                  onClick: () => fileInputRef.current?.click(),
                },
                h('input', {
                  ref: fileInputRef, type: 'file', multiple: true, style: { display: 'none' },
                  onChange: e => handleUploadFiles(e.target.files),
                }),
                h('strong', null, submitting ? t('wbUploading') : t('wbDropHint'))),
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
                  h('div', { className: 'weknora-wb-detail-head' },
                    h('div', { className: 'weknora-wb-detail-title' },
                      h('strong', { title: chunksDoc.title || chunksDoc.fileName || chunksDoc.id }, chunksDoc.title || chunksDoc.fileName || chunksDoc.id),
                      chunksTotal > 0 && h('span', { className: 'weknora-badge' }, `${chunksTotal} ${t('docChunks')}`),
                    ),
                    h('div', { className: 'weknora-row', style: { gap: '6px' } },
                      !isFaq && h('button', {
                        type: 'button', className: 'weknora-button weknora-button-sm',
                        'aria-pressed': previewMode === 'full',
                        onClick: () => setPreviewMode('full'),
                      }, t('wbPreviewFull')),
                      !isFaq && h('button', {
                        type: 'button', className: 'weknora-button weknora-button-sm',
                        'aria-pressed': previewMode === 'chunks',
                        onClick: () => setPreviewMode('chunks'),
                      }, t('wbPreviewChunks')),
                      !isFaq && wbActions.download && chunksDoc.type !== 'url' && h('a', {
                        className: 'weknora-button weknora-button-sm',
                        style: { textDecoration: 'none', display: 'inline-flex', alignItems: 'center' },
                        href: `api/weknora-visual/workbench?action=download&knowledgeId=${encodeURIComponent(chunksDoc.id)}`,
                        download: chunksDoc.fileName || chunksDoc.title || 'document',
                      }, t('wbDownload')),
                      h('button', {
                        type: 'button', className: 'weknora-button weknora-button-sm',
                        onClick: () => handleCopyAskPrompt(chunksDoc.title || chunksDoc.fileName || chunksDoc.id),
                      }, t('wbCopyAsk')),
                      isFaq && wbActions.addDoc && h('button', {
                        type: 'button', className: 'weknora-button weknora-button-sm',
                        onClick: () => {
                          setEditingFaqId(chunksDoc.id);
                          setFaqQuestion(chunksDoc.title || '');
                          setFaqAnswer(chunksDoc.answerPreview || '');
                          setFaqSimilar('');
                          setShowFaqForm(true);
                        },
                      }, t('wbEditFaq')),
                      wbActions.delete && (isFaq
                        ? h('button', {
                          type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-danger',
                          onClick: () => handleDeleteFaq(chunksDoc),
                        }, t('wbDelete'))
                        : h('button', {
                          type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-danger',
                          onClick: () => handleDeleteDoc(chunksDoc),
                        }, t('wbDelete'))),
                    ),
                  ),
                  h('div', { className: 'weknora-wb-detail-body' },
                    loadingChunks && h(PendingStatus, { t, labelKey: 'pendingDocs' }),
                    !loadingChunks && chunks.length === 0 && h('p', { className: 'weknora-caption' }, t('wbChunksEmpty')),
                    !loadingChunks && chunks.length > 0 && (previewMode === 'full'
                      ? renderMarkdown(mergedPreviewText, mergedPreviewImages, t, true)
                      : h('div', { className: 'weknora-chunk-list' },
                        chunks.map((c, idx) => h('div', { key: c.id || idx, className: 'weknora-chunk' },
                          h('span', { className: 'weknora-caption' }, `#${c.index ?? idx}`),
                          renderMarkdown(c.content || '', Array.isArray(c.images) ? c.images : [], t, true),
                        )))),
                  ),
                  !loadingChunks && !isFaq && (chunksPage > 1 || chunksTotal > chunksPage * 30) && h('div', { className: 'weknora-wb-pager' },
                    h('button', {
                      type: 'button', className: 'weknora-button weknora-button-sm', disabled: chunksPage <= 1,
                      onClick: () => handleViewChunks(chunksDoc, chunksPage - 1),
                    }, t('wbPrevPage')),
                    h('span', { className: 'weknora-caption' }, `${chunksPage}`),
                    h('button', {
                      type: 'button', className: 'weknora-button weknora-button-sm', disabled: chunksTotal <= chunksPage * 30,
                      onClick: () => handleViewChunks(chunksDoc, chunksPage + 1),
                    }, t('wbNextPage')),
                  ),
                )
                : h('div', { className: 'weknora-wb-detail-empty' },
                  activeKb && h('strong', { style: { fontSize: '15px', color: 'var(--dsw-alias-label-primary)' } }, activeKb.name),
                  activeKb?.description && h('p', { style: { margin: 0, maxInlineSize: '420px' } }, activeKb.description),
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
