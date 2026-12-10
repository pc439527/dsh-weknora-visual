window.__ModuleLoader__.load({
  id: '@local/dsh-weknora-visual',
  factory(require) {
    const { createElement: h, createContext, Fragment, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } = require('react');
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
        wikiSearch: 'Search Wiki pages…', wikiIndex: 'Index', wikiKnowledge: 'Knowledge', wikiSummary: 'Summaries',
        wikiEmpty: 'Wiki is not enabled or has no generated pages for this knowledge base yet.',
        wikiRelated: 'Linked Pages', wikiBacklinks: 'Backlinks', wikiUncategorized: 'General',
        graphNodes: 'nodes', graphEdges: 'edges', graphFilterPlaceholder: 'Filter nodes or search entities…',
        graphEntitySearch: 'Entity Search', graphReset: 'Reset', graphOpenWiki: 'Open Wiki Page',
        graphNeighbors: 'Connected Nodes', graphEmpty: 'No graph data available for this knowledge base yet.',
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
        wikiSearch: '搜索 Wiki 页面…', wikiIndex: '索引', wikiKnowledge: '知识', wikiSummary: '摘要',
        wikiEmpty: '当前知识库尚未开启 Wiki 或暂无已生成的 Wiki 页面。',
        wikiRelated: '关联页面', wikiBacklinks: '反向链接', wikiUncategorized: '未分类',
        graphNodes: '个节点', graphEdges: '条关系', graphFilterPlaceholder: '筛选节点或输入实体名检索…',
        graphEntitySearch: '实体图谱检索', graphReset: '重置视图', graphOpenWiki: '打开 Wiki 页面',
        graphNeighbors: '相邻节点', graphEmpty: '当前知识库暂无图谱数据（需在 WeKnora 中开启 Wiki 或图谱提取）。',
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
      .weknora-inline-gallery { display: flex; flex-wrap: wrap; gap: 10px; margin: 10px 0; }
      .weknora-inline-figure { margin: 0; display: inline-grid; gap: 6px; padding: 8px;
        max-inline-size: min(560px, 100%);
        border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg);
        background: var(--dsw-alias-markdown-code-block); }
      .weknora-inline-figure img { display: block; max-inline-size: 100%; max-block-size: 380px;
        border-radius: 6px; object-fit: contain; cursor: zoom-in; }
      .weknora-inline-figure figcaption { font-size: 12px; color: var(--dsw-alias-label-caption);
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
      .weknora-settings { display: grid; gap: 14px; max-inline-size: 680px; color: var(--dsw-alias-label-primary); }
      .weknora-field { display: grid; gap: 6px; }
      .weknora-field label { font-weight: 500; font-size: 0.94em; }
      .weknora-input { inline-size: 100%; box-sizing: border-box; padding: 7px 10px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg);
        background: var(--dsw-alias-markdown-code-block); color: var(--dsw-alias-label-primary); font: inherit; }
      .weknora-input:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
      .weknora-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
      .weknora-grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
      .weknora-kb-picker { display: grid; gap: 6px; padding: 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; }
      .weknora-kb-option { display: flex; align-items: center; gap: 8px; font-size: 0.93em; cursor: pointer; }
      .weknora-ok { color: #22c55e; }
      .weknora-wb { display: flex; flex-direction: column; height: 100%; min-block-size: 0; overflow: hidden;
        color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-base, transparent); }
      .weknora-wb-topbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
        padding: 14px 20px; border-bottom: 1px solid var(--dsw-alias-border-l1); flex: none; }
      .weknora-wb-crumb { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; }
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

    function ComposerToggle({ t }) {
      const [enabled, setEnabled] = useState(false);
      const [syncing, setSyncing] = useState(false);

      useEffect(() => {
        let alive = true;
        fetch('api/weknora-visual/mode', { credentials: 'same-origin' })
          .then(res => res.json())
          .then(data => { if (alive && data?.ok) setEnabled(Boolean(data.enabled)); })
          .catch(() => {});
        return () => { alive = false; };
      }, []);

      async function toggle() {
        if (syncing) return;
        const next = !enabled;
        setEnabled(next);
        setSyncing(true);
        try {
          const res = await fetch('api/weknora-visual/mode', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ enabled: next }),
          });
          const data = await res.json();
          if (data?.ok) setEnabled(Boolean(data.enabled));
        } catch {
          setEnabled(!next);
        } finally {
          setSyncing(false);
        }
      }

      return h('button', {
        type: 'button',
        className: 'weknora-button weknora-toggle',
        disabled: syncing,
        title: enabled ? `${t('tooltip')}（已开启，点击关闭）` : `${t('tooltip')}（当前关闭，点击开启）`,
        'aria-pressed': enabled,
        onClick: toggle,
        onMouseDown: event => { event.preventDefault(); },
      },
      h('svg', {
        width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M12 6C9.4 4 6.8 4 3 5v13c3.8-1 6.4-1 9 1 2.6-2 5.2-2 9-1V5c-3.8-1-6.4-1-9 1Zm0 0v13' })),
      t('toggle'),
      enabled && h('span', { className: 'weknora-toggle-dot', 'aria-hidden': true }));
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
              ),
              reference.excerpt && renderMarkdown(reference.excerpt, reference.images, t, true),
            ))),
          ),
          result.truncated && h('p', { className: 'weknora-caption' }, t('truncated')),
        ),
        outcome && h('footer', null,
          result && h('button', { type: 'button', className: 'weknora-button', disabled: !canRestore,
            onClick: () => insertDraft(`${prefix} `) }, t('followUp')),
          result && h('button', { type: 'button', className: 'weknora-button', disabled: !canRestore,
            onClick: () => insertDraft(`${prefix} --new `) }, t('newSession')),
          question.trim() && h('button', { type: 'button', className: 'weknora-button', disabled: !canRestore,
            onClick: restore }, t(restoreLabel)),
          h('span', { className: 'weknora-caption', role: 'status' },
            restored && (draftIsQuestion || draftExists) ? t('restored') : draftExists ? t('draftInUse') : null),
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

      return h('div', { className: 'weknora-settings' },
        h('p', { className: 'weknora-caption' }, t('settingsDesc')),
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
          h('div', { className: 'weknora-row' },
            h('label', null, t('fieldApiKey')),
            h('span', { className: `weknora-badge ${apiKeyMeta.configured ? 'weknora-badge-ok' : 'weknora-badge-err'}` },
              apiKeyMeta.configured ? `${t('fieldApiKeySaved')} (${apiKeyMeta.masked})` : t('fieldApiKeyMissing')),
            apiKeyMeta.directKeySet && h('button', {
              type: 'button', className: 'weknora-button weknora-button-sm', disabled: saving,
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
          h('div', { className: 'weknora-row' },
            h('strong', null, `${t('testOk')} · ${testResult.latencyMs ?? 0} ms · ${testResult.knowledgeBases.length} ${t('statusKbs')}`),
            selectedKbSet.size > 0 && h('button', {
              type: 'button', className: 'weknora-button weknora-button-sm',
              onClick: () => setKbIdsText(''),
            }, t('kbSelectAll')),
          ),
          ...testResult.knowledgeBases.map(kb => h('label', { key: kb.id, className: 'weknora-kb-option' },
            h('input', {
              type: 'checkbox',
              checked: selectedKbSet.has(kb.id),
              onChange: () => toggleKb(kb.id),
            }),
            h('span', null, kb.name),
            h('code', { className: 'weknora-caption' }, kb.id),
          )),
          testResult.capabilities && h('div', { className: 'weknora-row', style: { marginTop: '6px' } },
            testResult.capabilities.version && h('span', { className: 'weknora-badge' }, `v${testResult.capabilities.version}`),
            testResult.capabilities.vlm && h('span', { className: 'weknora-badge weknora-badge-ok' }, 'VLM'),
            testResult.capabilities.agent && h('span', { className: 'weknora-badge weknora-badge-ok' }, 'Agent'),
            testResult.capabilities.webSearch && h('span', { className: 'weknora-badge weknora-badge-ok' }, 'WebSearch'),
            testResult.capabilities.faq && h('span', { className: 'weknora-badge weknora-badge-ok' }, 'FAQ'),
          ),
        ),
        testResult && !testResult.ok && h('p', { className: 'weknora-error', role: 'alert' }, testResult.error || t('failed')),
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
        h('div', { className: 'weknora-field' },
          h('label', { className: 'weknora-kb-option' },
            h('input', {
              type: 'checkbox',
              checked: webSearchEnabled,
              onChange: e => setWebSearchEnabled(e.target.checked),
            }),
            h('span', null, t('fieldWebSearch')),
          ),
          h('label', { className: 'weknora-kb-option' },
            h('input', {
              type: 'checkbox',
              checked: allowWrite,
              onChange: e => setAllowWrite(e.target.checked),
            }),
            h('span', null, t('fieldAllowWrite')),
          ),
          h('span', { className: 'weknora-caption' }, t('fieldAllowWriteHint')),
        ),
        h('details', null,
          h('summary', null, t('fieldAdvanced')),
          h('div', { className: 'weknora-grid-2', style: { marginTop: '10px' } },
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
          h('div', { className: 'weknora-field', style: { marginTop: '10px' } },
            h('label', null, t('fieldStorageOrigins')),
            h('input', { className: 'weknora-input', type: 'text', value: storageOriginsText, placeholder: 'https://cdn.example.com', onChange: e => setStorageOriginsText(e.target.value) }),
          ),
        ),
        h('div', { className: 'weknora-row' },
          h('button', { type: 'button', className: 'weknora-button', disabled: saving, onClick: () => handleSave(false) },
            saving ? t('btnSaving') : t('btnSave')),
          h('button', { type: 'button', className: 'weknora-button', disabled: testing, onClick: handleTest },
            testing ? t('btnTesting') : t('btnTest')),
          statusMsg && h('span', { className: statusMsg.ok ? 'weknora-ok' : 'weknora-error', role: 'status' }, statusMsg.text),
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

    function renderWikiMarkdown(text, onOpenSlug) {
      const lines = (text || '').replace(/\r\n?/gu, '\n').split('\n');
      const blocks = [];
      let i = 0;
      while (i < lines.length) {
        const line = lines[i++];
        if (!line.trim()) continue;
        const hMatch = /^ {0,3}(#{1,6})\s+(.+)$/u.exec(line);
        if (hMatch) {
          blocks.push(h(`h${Math.min(6, hMatch[1].length + 1)}`, { key: i }, renderWikiInline(hMatch[2], onOpenSlug)));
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
        while (i < lines.length && lines[i].trim() && !/^ {0,3}(?:#{1,6}\s+|`{3,}|~{3,}|[-*+]\s+)/u.test(lines[i])) {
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

    function WikiView({ kbId, initialSlug, t }) {
      const [pages, setPages] = useState([]);
      const [folders, setFolders] = useState([]);
      const [subTab, setSubTab] = useState('knowledge'); // 'knowledge' | 'summary'
      const [searchText, setSearchText] = useState('');
      const [expandedFolders, setExpandedFolders] = useState({});
      const [activeSlug, setActiveSlug] = useState(initialSlug || 'index');
      const [activePage, setActivePage] = useState(null);
      const [loadingList, setLoadingList] = useState(false);
      const [loadingPage, setLoadingPage] = useState(false);
      const [errorMsg, setErrorMsg] = useState('');

      async function loadPages() {
        if (!kbId) return;
        setLoadingList(true);
        setErrorMsg('');
        try {
          const res = await fetch(`api/weknora-visual/workbench?action=wiki-pages&kbId=${encodeURIComponent(kbId)}`, { credentials: 'same-origin' });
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

      async function openPage(slug) {
        if (!kbId) return;
        const target = slug || 'index';
        setActiveSlug(target);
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
        } catch (err) {
          setErrorMsg(err?.message || t('failed'));
        } finally {
          setLoadingPage(false);
        }
      }

      useEffect(() => {
        loadPages();
        openPage(initialSlug || 'index');
      }, [kbId, initialSlug]);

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
        h('main', { className: 'weknora-wiki-reader' },
          loadingPage && h(PendingStatus, { t, labelKey: 'pendingDocs' }),
          !loadingPage && errorMsg && h('p', { className: 'weknora-caption' }, errorMsg),
          !loadingPage && !errorMsg && !activePage && h('p', { className: 'weknora-caption' }, t('wikiEmpty')),
          !loadingPage && activePage && h(Fragment, null,
            h('div', { className: 'weknora-header' },
              h('h2', { style: { margin: 0, fontSize: '20px' } }, activePage.title || activePage.slug),
              activePage.pageType && h('span', { className: 'weknora-badge' }, activePage.pageType),
              activePage.updatedAt && h('span', { className: 'weknora-caption' }, formatShortTime(activePage.updatedAt)),
            ),
            renderWikiMarkdown(activePage.content || activePage.summary || '', openPage),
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

    function GraphView({ kbId, onOpenWikiSlug, t }) {
      const [nodes, setNodes] = useState([]);
      const [edges, setEdges] = useState([]);
      const [loading, setLoading] = useState(false);
      const [errorMsg, setErrorMsg] = useState('');
      const [queryText, setQueryText] = useState('');
      const [selectedId, setSelectedId] = useState('');
      const [hoveredId, setHoveredId] = useState('');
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

      const filteredNodes = useMemo(() => {
        const q = queryText.trim().toLowerCase();
        if (!q) return nodes;
        return nodes.filter(n => n.title.toLowerCase().includes(q) || n.slug.toLowerCase().includes(q) || (n.group || '').toLowerCase().includes(q));
      }, [nodes, queryText]);

      const layout = useMemo(() => computeGraphLayout(filteredNodes, edges), [filteredNodes, edges]);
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
            h('button', { type: 'button', className: 'weknora-button', onClick: () => { setZoom(1); setPan({ x: 0, y: 0 }); setQueryText(''); loadWikiGraph(); } }, t('graphReset')),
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
                [['index', '#22c55e', t('wikiIndex')], ['summary', '#3b82f6', t('wikiSummary')], ['entity', '#14b8a6', 'Entity'], ['concept', '#a855f7', 'Concept']].map(([k, color, label]) =>
                  h('span', { key: k, className: 'weknora-graph-legend-item' },
                    h('span', { className: 'weknora-wb-dot', style: { background: color } }), label)),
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
      const [isFaq, setIsFaq] = useState(false);
      const [tags, setTags] = useState([]);
      const [keyword, setKeyword] = useState('');
      const [selectedTagId, setSelectedTagId] = useState('');
      const [loadingKbs, setLoadingKbs] = useState(true);
      const [loadingDocs, setLoadingDocs] = useState(false);
      const [errorMsg, setErrorMsg] = useState('');
      const [toastMsg, setToastMsg] = useState('');

      // Modals / panels
      const [showAddDoc, setShowAddDoc] = useState(false);
      const [addTab, setAddTab] = useState('upload'); // 'upload' | 'url' | 'note'
      const [showNewKb, setShowNewKb] = useState(false);
      const [submitting, setSubmitting] = useState(false);
      const [dragging, setDragging] = useState(false);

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

      async function loadDocs(kbId, kw = keyword, tg = selectedTagId) {
        if (!kbId) {
          setDocs([]);
          setTotal(0);
          return;
        }
        setLoadingDocs(true);
        setErrorMsg('');
        try {
          const params = new URLSearchParams({ action: 'docs', kbId, pageSize: '50' });
          if (kw.trim()) params.set('keyword', kw.trim());
          if (tg) params.set('tagId', tg);
          const res = await fetch(`api/weknora-visual/workbench?${params}`, { credentials: 'same-origin' });
          const data = await res.json();
          if (!data?.ok) {
            setErrorMsg(data?.error || t('failed'));
            return;
          }
          setDocs(Array.isArray(data.documents) ? data.documents : []);
          setTotal(typeof data.total === 'number' ? data.total : (data.documents?.length ?? 0));
          setIsFaq(Boolean(data.isFaq));
          setTags(Array.isArray(data.tags) ? data.tags : []);
        } catch (err) {
          setErrorMsg(err?.message || t('failed'));
        } finally {
          setLoadingDocs(false);
        }
      }

      useEffect(() => { loadKbs(); }, []);
      useEffect(() => {
        if (selectedKbId) {
          setChunksDoc(null);
          loadDocs(selectedKbId, keyword, selectedTagId);
        }
      }, [selectedKbId, selectedTagId]);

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

      return h(ImageViewer.Provider, { value: setPreviewImage }, h('div', { className: 'weknora-wb' },
        h('header', { className: 'weknora-wb-topbar' },
          h('div', { className: 'weknora-wb-crumb' },
            h(PanelIcon),
            h('span', null, t('wbBreadcrumb')),
            kbs.length > 0 && h(Fragment, null,
              h('span', { className: 'weknora-caption' }, '›'),
              h('select', {
                className: 'weknora-wb-select',
                value: selectedKbId,
                onChange: e => { setSelectedTagId(''); setSelectedKbId(e.target.value); },
              }, kbs.map(kb => h('option', { key: kb.id, value: kb.id },
                kb.knowledgeCount !== undefined ? `${kb.name} (${kb.knowledgeCount})` : kb.name))),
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
          h('div', { className: 'weknora-row' },
            h('button', {
              type: 'button', className: 'weknora-button',
              onClick: () => { setShowNewKb(v => !v); setShowAddDoc(false); setWbTab('docs'); },
            }, t('wbNewKb')),
            wbTab === 'docs' && h('button', {
              type: 'button', className: 'weknora-button', disabled: loadingKbs || loadingDocs,
              onClick: () => selectedKbId ? loadDocs(selectedKbId, keyword, selectedTagId) : loadKbs(),
            }, t('wbRefresh')),
          ),
        ),
        wbTab === 'wiki' && activeKb && h(WikiView, { kbId: activeKb.id, initialSlug: wikiTargetSlug, t }),
        wbTab === 'graph' && activeKb && h(GraphView, {
          kbId: activeKb.id,
          onOpenWikiSlug: slug => { setWikiTargetSlug(slug || 'index'); setWbTab('wiki'); },
          t,
        }),
        wbTab === 'docs' && activeKb && h('div', { className: 'weknora-wb-toolbar' },
          h('div', { className: 'weknora-row' },
            h('strong', null, activeKb.name),
            h('span', { className: 'weknora-caption' }, `${total} ${t('wbDocsCount')}`),
            isFaq && h('span', { className: 'weknora-badge' }, 'FAQ'),
            toastMsg && h('span', { className: 'weknora-ok', role: 'status' }, toastMsg),
          ),
          h('div', { className: 'weknora-wb-tools' },
            h('input', {
              className: 'weknora-input weknora-wb-search',
              type: 'search',
              value: keyword,
              placeholder: t('wbSearchPlaceholder'),
              onChange: e => setKeyword(e.target.value),
              onKeyDown: e => { if (e.key === 'Enter') loadDocs(selectedKbId, e.target.value, selectedTagId); },
            }),
            tags.length > 0 && h('select', {
              className: 'weknora-wb-select',
              value: selectedTagId,
              onChange: e => setSelectedTagId(e.target.value),
            },
            h('option', { value: '' }, t('wbAllTags')),
            ...tags.map(tag => h('option', { key: tag.id, value: tag.id }, tag.name))),
            h('button', {
              type: 'button', className: 'weknora-button weknora-btn-primary',
              onClick: () => { setShowAddDoc(v => !v); setShowNewKb(false); },
            }, t('wbAddDoc')),
          ),
        ),
        wbTab === 'docs' && errorMsg && h('div', { style: { padding: '0 20px 10px' } },
          h('p', { className: 'weknora-error', role: 'alert' }, errorMsg)),
        wbTab === 'docs' && showNewKb && h('section', { className: 'weknora-wb-panel' },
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
        wbTab === 'docs' && showAddDoc && activeKb && h('section', { className: 'weknora-wb-panel' },
          h('div', { className: 'weknora-wb-tabs' },
            h('button', { type: 'button', className: 'weknora-button', 'aria-pressed': addTab === 'upload', onClick: () => setAddTab('upload') }, t('wbTabUpload')),
            h('button', { type: 'button', className: 'weknora-button', 'aria-pressed': addTab === 'url', onClick: () => setAddTab('url') }, t('wbTabUrl')),
            h('button', { type: 'button', className: 'weknora-button', 'aria-pressed': addTab === 'note', onClick: () => setAddTab('note') }, t('wbTabNote')),
            tags.length > 0 && h('select', {
              className: 'weknora-wb-select', style: { marginInlineStart: 'auto' },
              value: uploadTagId, onChange: e => setUploadTagId(e.target.value),
            },
            h('option', { value: '' }, t('wbAllTags')),
            ...tags.map(tag => h('option', { key: tag.id, value: tag.id }, tag.name))),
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
        wbTab === 'docs' && chunksDoc && h('section', { className: 'weknora-wb-drawer' },
          h('div', { className: 'weknora-row', style: { justifyContent: 'space-between' } },
            h('div', { className: 'weknora-row' },
              h('strong', null, chunksDoc.title || chunksDoc.fileName || chunksDoc.id),
              chunksTotal > 0 && h('span', { className: 'weknora-badge' }, `${chunksTotal} ${t('docChunks')}`),
            ),
            h('div', { className: 'weknora-row' },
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
              !isFaq && chunksDoc.type !== 'url' && h('a', {
                className: 'weknora-button weknora-button-sm',
                style: { textDecoration: 'none', display: 'inline-flex', alignItems: 'center' },
                href: `api/weknora-visual/workbench?action=download&knowledgeId=${encodeURIComponent(chunksDoc.id)}`,
                download: chunksDoc.fileName || chunksDoc.title || 'document',
              }, t('wbDownload')),
              h('button', { type: 'button', className: 'weknora-button weknora-button-sm', onClick: () => setChunksDoc(null) }, t('close')),
            ),
          ),
          loadingChunks && h(PendingStatus, { t, labelKey: 'pendingDocs' }),
          !loadingChunks && chunks.length === 0 && h('p', { className: 'weknora-caption' }, t('wbChunksEmpty')),
          !loadingChunks && chunks.length > 0 && (previewMode === 'full'
            ? renderMarkdown(mergedPreviewText, mergedPreviewImages, t, true)
            : h('div', { className: 'weknora-chunk-list' },
              chunks.map((c, idx) => h('div', { key: c.id || idx, className: 'weknora-chunk' },
                h('span', { className: 'weknora-caption' }, `#${c.index ?? idx}`),
                renderMarkdown(c.content || '', Array.isArray(c.images) ? c.images : [], t, true),
              )))),
          !loadingChunks && !isFaq && (chunksPage > 1 || chunksTotal > chunksPage * 30) && h('div', { className: 'weknora-row', style: { justifyContent: 'flex-end' } },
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
        ),
        wbTab === 'docs' && h('div', {
          className: `weknora-wb-content${dragging ? ' is-dragging' : ''}`,
          onDragOver: e => { e.preventDefault(); if (selectedKbId) setDragging(true); },
          onDragLeave: e => { if (e.currentTarget === e.target) setDragging(false); },
          onDrop: e => {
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
              ? h('div', { className: 'weknora-wb-empty' },
                h('p', null, t('wbEmptyState')),
                h('button', { type: 'button', className: 'weknora-button weknora-btn-primary', onClick: () => setShowAddDoc(true) }, t('wbAddDoc')))
              : h('table', { className: 'weknora-wb-table' },
                h('thead', null, h('tr', null,
                  h('th', null, t('wbColName')),
                  h('th', null, t('wbColTag')),
                  h('th', null, t('wbColStatus')),
                  h('th', null, t('wbColActions')),
                )),
                h('tbody', null, docs.map((doc, idx) => {
                  const badge = fileBadgeInfo(doc);
                  const sizeStr = formatFileSize(doc.fileSize);
                  const timeStr = formatShortTime(doc.createdAt || doc.updatedAt);
                  const subParts = [doc.source || doc.type || '', sizeStr, timeStr].filter(Boolean);
                  const tagLabel = doc.tagId ? (tagMap.get(doc.tagId) || doc.tagId) : '';
                  return h('tr', {
                    key: doc.id || idx,
                    className: chunksDoc?.id === doc.id ? 'is-active' : undefined,
                    onClick: () => handleViewChunks(doc, 1),
                  },
                    h('td', null, h('div', { className: 'weknora-wb-filecell' },
                      h('span', { className: `weknora-wb-fileicon ${badge.cls}` }, badge.label),
                      h('div', { className: 'weknora-wb-filemeta' },
                        h('span', { className: 'weknora-wb-filename', title: doc.title || doc.fileName }, doc.title || doc.fileName || t('source')),
                        subParts.length > 0 && h('span', { className: 'weknora-wb-sub' }, subParts.join(' · ')),
                      ),
                    )),
                    h('td', null, tagLabel ? h('span', { className: 'weknora-badge' }, tagLabel) : h('span', { className: 'weknora-caption' }, '—')),
                    h('td', null, renderStatus(doc.parseStatus)),
                    h('td', null, h('div', { className: 'weknora-actions', onClick: e => e.stopPropagation() },
                      h('button', {
                        type: 'button', className: 'weknora-button weknora-button-sm',
                        onClick: () => handleViewChunks(doc, 1),
                      }, t('wbViewChunks')),
                      !isFaq && h('button', {
                        type: 'button', className: 'weknora-button weknora-button-sm weknora-btn-danger',
                        onClick: () => handleDeleteDoc(doc),
                      }, t('wbDelete')),
                    )),
                  );
                }))),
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
        return h('div', { className: 'weknora-tool-card' },
          h('div', { className: 'weknora-pending' },
            h('span', { className: 'weknora-spinner', 'aria-hidden': true }),
            h('span', null, toolName === 'weknora_ask' ? t('pending') : t('pendingSearch')),
          ));
      }

      const sources = Array.isArray(meta.sources) ? meta.sources : [];
      const isSearch = meta.kind === 'weknora_search' || toolName === 'weknora_search';

      return h(ImageViewer.Provider, { value: setPreview },
        h('div', { className: 'weknora-tool-card' },
          h('div', { className: 'weknora-header' },
            h('strong', null, isSearch ? t('searchTitle') : t('toggle')),
            typeof meta.resultCount === 'number' && h('span', { className: 'weknora-badge' }, `${meta.resultCount} ${t('hits')}`),
            images.length > 0 && h('span', { className: 'weknora-badge weknora-badge-ok' }, `${images.length} ${t('image')}`),
            meta.query && h('span', { className: 'weknora-caption' }, meta.query),
          ),
          sources.length > 0 && h('div', { className: 'weknora-row' },
            ...sources.map((src, idx) => h('span', { key: idx, className: 'weknora-badge' }, src)),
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
      const LINE_RE = /^weknora-image:([a-f0-9]{8,16})(?:\s*\|\s*(.*))?$/u;
      const BLOCK_SELECTOR = '.md-code-block, .code-block, .code-block-small, pre';
      const SKIP_SELECTOR = '[data-composer-seat], [data-composer-input], textarea, [contenteditable="true"], .weknora-inline-gallery';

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
        if (typeof text !== 'string' || !text.includes('weknora-image:')) return null;
        const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        if (!lines.length) return null;
        const items = [];
        for (const line of lines) {
          const m = LINE_RE.exec(line);
          if (!m) return null;
          items.push({ id: m[1], caption: (m[2] || '').trim() });
        }
        return items;
      }

      function hydrateBlock(codeEl) {
        if (!codeEl || codeEl.closest(SKIP_SELECTOR)) return;
        const items = parseFenceItems(codeEl.textContent || '');
        if (!items || !items.length) return;
        const container = codeEl.closest(BLOCK_SELECTOR) || codeEl;
        if (container.closest(SKIP_SELECTOR)) return;
        const sig = items.map(i => `${i.id}:${i.caption}`).join('|');
        if (container.dataset.weknoraInlineSig === sig) return;
        container.dataset.weknoraInlineSig = sig;
        container.classList.add('weknora-hidden-fence');
        const next = container.nextElementSibling;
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

      function scan(root) {
        if (!root || root.nodeType !== 1) return;
        const nodes = root.querySelectorAll('pre code, [data-code-block-content]');
        for (const node of nodes) hydrateBlock(node);
      }

      let raf = 0;
      const schedule = () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          scan(document.body);
        });
      };

      const observer = new MutationObserver(schedule);
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
      schedule();
      return () => {
        if (raf) cancelAnimationFrame(raf);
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
      },
    };
  },
});
