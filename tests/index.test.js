import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apply, Config, parseCommandArgs } from '../index.js';

test('parses --kb, --top, --tag, --new, --session, --agent, --web, and --title flags cleanly from command input', () => {
  assert.deepEqual(parseCommandArgs('sap ecc 有哪些服务器？'), {
    query: 'sap ecc 有哪些服务器？',
    knowledgeBaseIds: undefined,
    matchCount: undefined,
    tagIds: undefined,
    forceNew: false,
    sessionId: undefined,
    mode: undefined,
    agentId: undefined,
    webSearchEnabled: undefined,
    title: undefined,
  });
  assert.deepEqual(parseCommandArgs('--kb kb-one,kb-two --top 8 --tag 网络,SAP ss4 传输路线'), {
    query: 'ss4 传输路线',
    knowledgeBaseIds: ['kb-one', 'kb-two'],
    matchCount: 8,
    tagIds: ['网络', 'SAP'],
    forceNew: false,
    sessionId: undefined,
    mode: undefined,
    agentId: undefined,
    webSearchEnabled: undefined,
    title: undefined,
  });
  assert.deepEqual(parseCommandArgs('--new --agent ops-bot --web -k "SAP 运维手册" -n 30 查询端口'), {
    query: '查询端口',
    knowledgeBaseIds: ['SAP 运维手册'],
    matchCount: 20,
    tagIds: undefined,
    forceNew: true,
    sessionId: undefined,
    mode: 'agent',
    agentId: 'ops-bot',
    webSearchEnabled: true,
    title: undefined,
  });
  assert.deepEqual(parseCommandArgs('--session sess-99 --kb kb-1 --title "排障结论" -t 运维 # 笔记内容'), {
    query: '# 笔记内容',
    knowledgeBaseIds: ['kb-1'],
    matchCount: undefined,
    tagIds: ['运维'],
    forceNew: false,
    sessionId: 'sess-99',
    mode: undefined,
    agentId: undefined,
    webSearchEnabled: undefined,
    title: '排障结论',
  });
  assert.deepEqual(parseCommandArgs('--kb PC9527 --no-web --mode knowledge 报告总结'), {
    query: '报告总结',
    knowledgeBaseIds: ['PC9527'],
    matchCount: undefined,
    tagIds: undefined,
    forceNew: false,
    sessionId: undefined,
    mode: 'knowledge',
    agentId: undefined,
    webSearchEnabled: false,
    title: undefined,
  });
});

test('registers unique command definitionIds, all routes/tools, and persists settings safely', async () => {
  const registeredCommands = new Map();
  const registeredTools = new Map();
  const registeredRoutes = new Map();
  const records = new Map();
  const browserPeer = {};

  const ctx = {
    effect(fn) { return fn(); },
    credentials: {
      async resolve() { return undefined; },
      async readRecord(key) { return records.get(key); },
      async modifyRecord(key, mutate) {
        const next = mutate(records.get(key));
        if (next !== undefined) records.set(key, next);
      },
    },
    connection: {
      browserPeer,
      admit({ headers }) {
        if (!headers.has('cookie')) return { rejection: 401 };
        return { peer: browserPeer };
      },
      fetch: { register(route) { registeredRoutes.set(route.path, route); } },
    },
    commands: { register(cmd) { registeredCommands.set(cmd.name, cmd); } },
    tools: {
      register(tool) {
        registeredTools.set(tool.name, tool);
        return () => { registeredTools.delete(tool.name); };
      },
    },
  };

  const parsedConfig = Config({ baseUrl: '', apiKey: '' });
  apply(ctx, parsedConfig);

  assert.deepEqual([...registeredRoutes.keys()].sort(), [
    '/api/weknora-visual/image',
    '/api/weknora-visual/mode',
    '/api/weknora-visual/settings',
    '/api/weknora-visual/test',
    '/api/weknora-visual/workbench',
  ]);
  const workbenchFetch = registeredRoutes.get('/api/weknora-visual/workbench').fetch;
  assert.equal((await workbenchFetch(new Request('http://localhost/api/weknora-visual/workbench?action=kbs'))).status, 401);
  assert.deepEqual([...registeredCommands.keys()].sort(), [
    'weknora',
    'weknora-docs',
    'weknora-kbs',
    'weknora-save',
    'weknora-search',
    'weknora-status',
  ]);
  // Every registered command has a unique definitionId.
  const defIds = new Set([...registeredCommands.values()].map(cmd => cmd.definitionId));
  assert.equal(defIds.size, 6);

  // Tools stay registered globally so concurrent conversations never unregister each other's tools;
  // per-conversation gate blocks execution when that conversation's toggle is OFF.
  assert.deepEqual([...registeredTools.keys()].sort(), [
    'weknora_ask',
    'weknora_graph_search',
    'weknora_import_url',
    'weknora_list_docs',
    'weknora_list_kbs',
    'weknora_read_chunks',
    'weknora_save_note',
    'weknora_search',
    'weknora_wiki_list',
    'weknora_wiki_read',
  ]);
  const modeFetch = registeredRoutes.get('/api/weknora-visual/mode').fetch;
  assert.equal((await modeFetch(new Request('http://localhost/api/weknora-visual/mode'))).status, 401);
  const initialMode = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode?conversationId=conv-1', {
    headers: { cookie: 'owner' },
  }))).json();
  assert.equal(initialMode.enabled, false);
  await assert.rejects(
    registeredTools.get('weknora_search').execute({ query: 'ss4' }, { conversationId: 'conv-1' }),
    /未开启 WeKnora 知识库开关/,
  );

  // Turning ON the WeKnora toggle for conv-1 enables only conv-1 while conv-2 stays OFF.
  const toggledMode = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
    method: 'POST',
    headers: { cookie: 'owner', 'content-type': 'application/json' },
    body: JSON.stringify({ conversationId: 'conv-1', enabled: true }),
  }))).json();
  assert.equal(toggledMode.enabled, true);
  const conv2Mode = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode?conversationId=conv-2', {
    headers: { cookie: 'owner' },
  }))).json();
  assert.equal(conv2Mode.enabled, false);

  // Read-only protection blocks /weknora-save and write tools when allowWrite is false (default).
  const searchTool = registeredTools.get('weknora_search');
  const sampleSearchValue = {
    query: 'ss4',
    results: [{ title: 'SS4 手册', excerpt: '传输路径\n![ss4_p1.jpg](weknora-image-1)', knowledgeBase: 'PC9527', score: 0.91, imageCount: 1 }],
    images: [{ source: 'weknora-image-1', alt: '传输关系图', path: 'api/weknora-visual/image?token=abc123', shortId: 'a1b2c3d4', shortUrl: '/api/weknora-visual/image?id=a1b2c3d4', title: 'SS4 手册' }],
  };
  const searchMeta = searchTool.output.presentationMeta({ query: 'ss4' }, sampleSearchValue);
  assert.equal(searchMeta.kind, 'weknora_search');
  assert.equal(searchMeta.resultCount, 1);
  assert.equal(searchMeta.images.length, 1);
  assert.equal(searchMeta.images[0].path, 'api/weknora-visual/image?token=abc123');
  const renderedSearch = searchTool.output.render({ query: 'ss4' }, sampleSearchValue);
  assert.match(renderedSearch[0].text, /图文并茂回答要求/);
  assert.match(renderedSearch[0].text, /```weknora-image\nweknora-image:a1b2c3d4 \| 传输关系图\n```/);
  assert.doesNotMatch(renderedSearch[0].text, /!\[ss4_p1\.jpg\]\(weknora-image-1\)/);

  const saveCmdRes = await registeredCommands.get('weknora-save').handler({ rawInput: '--kb kb-1 hello' });
  assert.equal(saveCmdRes.kind, 'error');
  assert.match(saveCmdRes.text, /只读保护/);
  await assert.rejects(
    registeredTools.get('weknora_save_note').execute({ content: 'secret note' }, {}),
    /只读保护/,
  );
  await assert.rejects(
    registeredTools.get('weknora_import_url').execute({ url: 'https://example.com' }, {}),
    /只读保护/,
  );

  // Turning OFF conv-1 keeps tools registered for other conversations, but blocks conv-1 again.
  const offMode = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
    method: 'POST',
    headers: { cookie: 'owner', 'content-type': 'application/json' },
    body: JSON.stringify({ conversationId: 'conv-1', enabled: false }),
  }))).json();
  assert.equal(offMode.enabled, false);
  assert.equal(registeredTools.size, 10);
  await assert.rejects(
    registeredTools.get('weknora_search').execute({ query: 'ss4' }, { conversationId: 'conv-1' }),
    /未开启 WeKnora 知识库开关/,
  );

  // Settings route requires browser auth, persists updates (including Phase 1/2 flags), and never leaks raw apiKey.
  const settingsFetch = registeredRoutes.get('/api/weknora-visual/settings').fetch;
  assert.equal((await settingsFetch(new Request('http://localhost/api/weknora-visual/settings'))).status, 401);

  const postRes = await settingsFetch(new Request('http://localhost/api/weknora-visual/settings', {
    method: 'POST',
    headers: { cookie: 'owner', 'content-type': 'application/json' },
    body: JSON.stringify({
      baseUrl: 'https://weknora.example.com/api/v1',
      apiKey: 'sk-super-secret-1234',
      knowledgeBaseIds: ['kb-1'],
      defaultChatMode: 'agent',
      defaultAgentId: 'agent-ops',
      webSearchEnabled: true,
      allowWrite: true,
    }),
  }));
  assert.equal(postRes.status, 200);
  const savedJson = await postRes.json();
  assert.equal(savedJson.ok, true);
  assert.equal(savedJson.settings.baseUrl, 'https://weknora.example.com/api/v1');
  assert.equal(savedJson.settings.apiKeyConfigured, true);
  assert.equal(savedJson.settings.apiKeyMasked, 'sk-s••••1234');
  assert.equal(savedJson.settings.defaultChatMode, 'agent');
  assert.equal(savedJson.settings.defaultAgentId, 'agent-ops');
  assert.equal(savedJson.settings.webSearchEnabled, true);
  assert.equal(savedJson.settings.allowWrite, true);
  assert.doesNotMatch(JSON.stringify(savedJson), /sk-super-secret-1234/);
});

test('restores persisted toggle on startup, isolates sessions per conversation, and executes Wiki/Graph/Chunks-with-images tools', async () => {
  const registeredCommands = new Map();
  const registeredTools = new Map();
  const registeredRoutes = new Map();
  const records = new Map([
    ['weknora-visual/mode-state', {
      kind: 'grant',
      payload: {
        version: 2,
        lastSaveKbId: '',
        sessions: {
          __default__: { enabled: true, knowledgeBaseIds: ['kb-1'], chatMode: 'knowledge', agentId: null, webSearchEnabled: true, updatedAt: 1 },
          'conv-A': { enabled: true, knowledgeBaseIds: ['kb-1'], chatMode: 'knowledge', agentId: null, webSearchEnabled: true, updatedAt: 2 },
        },
      },
    }],
  ]);
  const browserPeer = {};
  const ctx = {
    effect(fn) { return fn(); },
    credentials: {
      async resolve() { return undefined; },
      async readRecord(key) { return records.get(key); },
      async modifyRecord(key, mutate) {
        const next = mutate(records.get(key));
        if (next !== undefined) records.set(key, next);
      },
    },
    connection: {
      browserPeer,
      admit({ headers }) {
        if (!headers.has('cookie')) return { rejection: 401 };
        return { peer: browserPeer };
      },
      fetch: { register(route) { registeredRoutes.set(route.path, route); } },
    },
    commands: { register(cmd) { registeredCommands.set(cmd.name, cmd); } },
    tools: {
      register(tool) {
        registeredTools.set(tool.name, tool);
        return () => { registeredTools.delete(tool.name); };
      },
    },
  };

  let createdSessionSeq = 0;
  const chatCalls = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    const u = new URL(String(url));
    if (u.pathname.endsWith('/knowledge-bases')) {
      return Response.json({ success: true, data: [{ id: 'kb-1', name: 'Ops KB', type: 'document' }] });
    }
    if (u.pathname.endsWith('/sessions') && init.method === 'POST') {
      createdSessionSeq++;
      return Response.json({ success: true, data: { id: `sess-${createdSessionSeq}` } });
    }
    if (u.pathname.includes('/knowledge-chat/')) {
      const sessId = u.pathname.split('/knowledge-chat/')[1];
      const body = JSON.parse(init.body || '{}');
      chatCalls.push({ sessId, body });
      const sse = [
        `event: message\r\ndata: ${JSON.stringify({ response_type: 'answer', content: `Reply for ${sessId}`, done: true })}\r\n\r\n`,
        `event: message\r\ndata: ${JSON.stringify({ response_type: 'complete', done: true })}\r\n\r\n`,
      ].join('');
      return new Response(sse, { status: 200, headers: { 'content-type': 'text/event-stream' } });
    }
    if (u.pathname.includes('/chunks/doc-1')) {
      return Response.json({
        success: true,
        data: {
          total: 1,
          items: [{
            id: 'c-1',
            chunk_index: 0,
            content: 'Network diagram ![manual_p11_img2.jpg](resource://topo-1)',
            image_info: JSON.stringify([{ url: 'resource://topo-1', caption: '拓扑图：核心交换机连接' }]),
          }],
        },
      });
    }
    if (u.pathname.includes('/knowledge-bases/kb-1/wiki/pages') && !u.pathname.endsWith('/wiki/pages/arch')) {
      return Response.json({
        pages: [{ slug: 'arch', title: 'Architecture', page_type: 'knowledge', folder_name: 'Core' }],
        folders: [{ id: 'f-1', name: 'Core' }],
      });
    }
    if (u.pathname.endsWith('/knowledge-bases/kb-1/wiki/pages/arch')) {
      return Response.json({
        page: { slug: 'arch', title: 'Architecture', page_type: 'knowledge', content: '# Arch\nSee [[net]]\n![架构图](resource://wiki-img-1)', out_links: ['net'], in_links: ['index'] },
      });
    }
    if (u.pathname.endsWith('/knowledge-bases/kb-1/graph-search')) {
      return Response.json({
        nodes: [{ id: 'n1', slug: 'sap', title: 'SAP', type: 'system' }, { id: 'n2', slug: 'ss4', title: 'SS4', type: 'service' }],
        edges: [{ source: 'n1', target: 'n2', label: 'routes_to' }],
      });
    }
    return Response.json({ success: true, data: [] });
  };

  try {
    apply(ctx, Config({ baseUrl: 'https://weknora.example.com', apiKey: 'sk-test-key' }));
    // Allow startup hydration microtask to finish restoring persisted enabled=true state.
    await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(registeredTools.size, 10);

    // Multi-conversation session isolation + runtime override (web_search_enabled=true from mode-state).
    const askCmd = registeredCommands.get('weknora');
    const rA1 = await askCmd.handler({ rawInput: 'hello A', conversationId: 'conv-A' });
    assert.equal(rA1.kind, 'success');
    const rB1 = await askCmd.handler({ rawInput: 'hello B', conversationId: 'conv-B' });
    assert.equal(rB1.kind, 'success');
    const rA2 = await askCmd.handler({ rawInput: 'follow up A', conversationId: 'conv-A' });
    assert.equal(rA2.kind, 'success');
    const rExplicit = await askCmd.handler({ rawInput: '--session sess-explicit ping', conversationId: 'conv-B' });
    assert.equal(rExplicit.kind, 'success');
    const rAgentId = await askCmd.handler({ rawInput: 'via agent id', agent: { id: 'conv-A' } });
    assert.equal(rAgentId.kind, 'success');

    assert.equal(chatCalls[0].sessId, 'sess-1');
    assert.equal(chatCalls[1].sessId, 'sess-2');
    assert.equal(chatCalls[2].sessId, 'sess-1');
    assert.equal(chatCalls[3].sessId, 'sess-explicit');
    assert.equal(chatCalls[4].sessId, 'sess-1');
    assert.equal(chatCalls[0].body.web_search_enabled, true);
    assert.equal(chatCalls[1].body.web_search_enabled, undefined);
    assert.equal(chatCalls[4].body.web_search_enabled, true);

    const toolContext = { agent: { id: 'conv-A' } };
    // weknora_read_chunks seals embedded images, prefers descriptive VLM captions over filenames, and emits inline weknora-image blocks.
    const chunksTool = registeredTools.get('weknora_read_chunks');
    const chunksVal = await chunksTool.execute({ knowledgeId: 'doc-1' }, toolContext);
    assert.equal(chunksVal.images.length, 1);
    assert.equal(chunksVal.images[0].alt, '拓扑图：核心交换机连接');
    assert.match(chunksVal.images[0].shortId, /^[a-f0-9]{8}$/);
    const chunksRendered = chunksTool.output.render({ knowledgeId: 'doc-1' }, chunksVal);
    assert.match(chunksRendered[0].text, /```weknora-image\nweknora-image:[a-f0-9]{8} \| 拓扑图：核心交换机连接\n```/);
    assert.doesNotMatch(chunksRendered[0].text, /!\[manual_p11_img2\.jpg\]\(weknora-image-1\)/);
    const chunksMeta = chunksTool.output.presentationMeta({ knowledgeId: 'doc-1' }, chunksVal);
    assert.equal(chunksMeta.kind, 'weknora_chunks');
    assert.equal(chunksMeta.images.length, 1);

    // weknora_wiki_list, weknora_wiki_read (with sealed inline images), and weknora_graph_search
    const wikiListVal = await registeredTools.get('weknora_wiki_list').execute({}, toolContext);
    assert.equal(wikiListVal.total, 1);
    assert.equal(wikiListVal.pages[0].slug, 'arch');

    const wikiReadTool = registeredTools.get('weknora_wiki_read');
    const wikiReadVal = await wikiReadTool.execute({ slug: 'arch' }, toolContext);
    assert.equal(wikiReadVal.title, 'Architecture');
    assert.deepEqual(wikiReadVal.outLinks, ['net']);
    assert.equal(wikiReadVal.images.length, 1);
    assert.match(wikiReadVal.images[0].shortId, /^[a-f0-9]{8}$/);
    const wikiRendered = wikiReadTool.output.render({ slug: 'arch' }, wikiReadVal);
    assert.match(wikiRendered[0].text, /```weknora-image\nweknora-image:[a-f0-9]{8} \| 架构图\n```/);
    const wikiMeta = wikiReadTool.output.presentationMeta({}, wikiReadVal);
    assert.equal(wikiMeta.kind, 'weknora_wiki_read');
    assert.equal(wikiMeta.images.length, 1);

    const graphTool = registeredTools.get('weknora_graph_search');
    const graphVal = await graphTool.execute({ query: 'SAP' }, toolContext);
    assert.equal(graphVal.nodeCount, 2);
    assert.equal(graphVal.edgeCount, 1);
    const graphRendered = graphTool.output.render({ query: 'SAP' }, graphVal);
    assert.match(graphRendered[0].text, /SAP --\[routes_to\]--> SS4/);
    assert.equal(graphTool.output.presentationMeta({ query: 'SAP' }, graphVal).kind, 'weknora_graph_search');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('hides web search in mode payload when disabled in settings or unsupported by server capabilities', async () => {
  const registeredRoutes = new Map();
  const records = new Map();
  const browserPeer = {};
  const ctx = {
    effect(fn) { return fn(); },
    credentials: {
      async resolve() { return undefined; },
      async readRecord(key) { return records.get(key); },
      async modifyRecord(key, mutate) {
        const next = mutate(records.get(key));
        if (next !== undefined) records.set(key, next);
      },
    },
    connection: {
      browserPeer,
      admit({ headers }) {
        if (!headers.has('cookie')) return { rejection: 401 };
        return { peer: browserPeer };
      },
      fetch: { register(route) { registeredRoutes.set(route.path, route); } },
    },
    commands: { register() {} },
    tools: { register() { return () => {}; } },
  };

  let serverWebSearch = false;
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const u = new URL(String(url));
    if (u.pathname.endsWith('/knowledge-bases')) {
      return Response.json({ success: true, data: [{ id: 'kb-1', name: 'Ops KB', type: 'document' }] });
    }
    if (u.pathname.endsWith('/agents')) {
      return Response.json({ success: true, data: [] });
    }
    if (u.pathname.endsWith('/system/capabilities')) {
      return Response.json({ success: true, data: { web_search: serverWebSearch } });
    }
    return Response.json({ success: true, data: [] });
  };

  try {
    apply(ctx, Config({ baseUrl: 'https://weknora.example.com', apiKey: 'sk-test-key', webSearchEnabled: false }));
    const modeFetch = registeredRoutes.get('/api/weknora-visual/mode').fetch;
    const settingsFetch = registeredRoutes.get('/api/weknora-visual/settings').fetch;

    // Disabled in settings -> webSearchAvailable is false.
    const m1 = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode?meta=1', {
      headers: { cookie: 'owner' },
    }))).json();
    assert.equal(m1.webSearchAvailable, false);
    assert.equal(m1.effective.webSearchEnabled, false);

    // Enabled in settings, but backend capabilities reports web_search=false -> still false.
    await settingsFetch(new Request('http://localhost/api/weknora-visual/settings', {
      method: 'POST',
      headers: { cookie: 'owner', 'content-type': 'application/json' },
      body: JSON.stringify({ webSearchEnabled: true }),
    }));
    const m2 = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode?meta=1', {
      headers: { cookie: 'owner' },
    }))).json();
    assert.equal(m2.webSearchAvailable, false);
    assert.equal(m2.effective.webSearchEnabled, false);

    // Subsequent non-meta call retains cached capability state.
    const m2Cached = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode?conversationId=conv-web', {
      headers: { cookie: 'owner' },
    }))).json();
    assert.equal(m2Cached.webSearchAvailable, false);

    // Backend enables web_search=true -> webSearchAvailable becomes true after meta refresh.
    serverWebSearch = true;
    const m3 = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode?meta=1', {
      headers: { cookie: 'owner' },
    }))).json();
    assert.equal(m3.webSearchAvailable, true);
    assert.equal(m3.effective.webSearchEnabled, true);

    // Turning off webSearchEnabled in settings clears any popover override and hides it again.
    const override = await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
      method: 'POST',
      headers: { cookie: 'owner', 'content-type': 'application/json' },
      body: JSON.stringify({ conversationId: 'conv-web', webSearchEnabled: true }),
    }));
    assert.equal((await override.json()).overrides.webSearchEnabled, true);
    await settingsFetch(new Request('http://localhost/api/weknora-visual/settings', {
      method: 'POST',
      headers: { cookie: 'owner', 'content-type': 'application/json' },
      body: JSON.stringify({ webSearchEnabled: false }),
    }));
    const m4 = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode?conversationId=conv-web', {
      headers: { cookie: 'owner' },
    }))).json();
    assert.equal(m4.webSearchAvailable, false);
    assert.equal(m4.overrides.webSearchEnabled, null);
    assert.equal(m4.effective.webSearchEnabled, false);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('isolates KB selection, chat mode, agent, and toggle across concurrent conversations', async () => {
  const registeredTools = new Map();
  const registeredRoutes = new Map();
  const records = new Map();
  const browserPeer = {};
  const ctx = {
    effect(fn) { return fn(); },
    credentials: {
      async resolve() { return undefined; },
      async readRecord(key) { return records.get(key); },
      async modifyRecord(key, mutate) {
        const next = mutate(records.get(key));
        if (next !== undefined) records.set(key, next);
      },
    },
    connection: {
      browserPeer,
      admit({ headers }) {
        if (!headers.has('cookie')) return { rejection: 401 };
        return { peer: browserPeer };
      },
      fetch: { register(route) { registeredRoutes.set(route.path, route); } },
    },
    commands: { register() {} },
    tools: {
      register(tool) {
        registeredTools.set(tool.name, tool);
        return () => { registeredTools.delete(tool.name); };
      },
    },
  };

  const askRequests = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    const u = new URL(String(url));
    if (u.pathname.endsWith('/knowledge-bases')) {
      return Response.json({
        success: true,
        data: [
          { id: 'kb-A', name: 'SAP-DATA', type: 'document' },
          { id: 'kb-B', name: 'OA', type: 'document' },
        ],
      });
    }
    if (u.pathname.endsWith('/sessions') && init.method === 'POST') {
      return Response.json({ success: true, data: { id: `sess-${askRequests.length + 1}` } });
    }
    if (u.pathname.includes('/knowledge-chat/') || u.pathname.includes('/agent-chat/')) {
      const body = JSON.parse(init.body || '{}');
      askRequests.push({ pathname: u.pathname, body });
      const sse = [
        `event: message\r\ndata: ${JSON.stringify({ response_type: 'answer', content: 'ok', done: true })}\r\n\r\n`,
        `event: message\r\ndata: ${JSON.stringify({ response_type: 'complete', done: true })}\r\n\r\n`,
      ].join('');
      return new Response(sse, { status: 200, headers: { 'content-type': 'text/event-stream' } });
    }
    return Response.json({ success: true, data: [] });
  };

  try {
    apply(ctx, Config({ baseUrl: 'https://weknora.example.com', apiKey: 'sk-test-key' }));
    const modeFetch = registeredRoutes.get('/api/weknora-visual/mode').fetch;

    // User A selects SAP-DATA + Agent mode in conv-A; User B selects OA + RAG mode in conv-B.
    await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
      method: 'POST',
      headers: { cookie: 'owner', 'content-type': 'application/json' },
      body: JSON.stringify({ conversationId: 'conv-A', enabled: true, knowledgeBaseIds: ['kb-A'], chatMode: 'agent', agentId: 'quick-answer' }),
    }));
    await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
      method: 'POST',
      headers: { cookie: 'owner', 'content-type': 'application/json' },
      body: JSON.stringify({ conversationId: 'conv-B', enabled: true, knowledgeBaseIds: ['kb-B'], chatMode: 'knowledge' }),
    }));

    const askTool = registeredTools.get('weknora_ask');
    await askTool.execute({ question: 'from A' }, { conversationId: 'conv-A' });
    await askTool.execute({ question: 'from B' }, { conversationId: 'conv-B' });

    // User C (never enabled) is blocked without affecting A or B.
    await assert.rejects(
      askTool.execute({ question: 'from C' }, { conversationId: 'conv-C' }),
      /未开启 WeKnora 知识库开关/,
    );

    assert.match(askRequests[0].pathname, /\/agent-chat\//);
    assert.deepEqual(askRequests[0].body.knowledge_base_ids, ['kb-A']);
    assert.equal(askRequests[0].body.agent_id, 'quick-answer');

    assert.match(askRequests[1].pathname, /\/knowledge-chat\//);
    assert.deepEqual(askRequests[1].body.knowledge_base_ids, ['kb-B']);
    assert.equal(askRequests[1].body.agent_id, undefined);

    // Turning off conv-B leaves conv-A intact.
    await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
      method: 'POST',
      headers: { cookie: 'owner', 'content-type': 'application/json' },
      body: JSON.stringify({ conversationId: 'conv-B', enabled: false, knowledgeBaseIds: null }),
    }));
    const stateA = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode?conversationId=conv-A', {
      headers: { cookie: 'owner' },
    }))).json();
    assert.equal(stateA.enabled, true);
    assert.deepEqual(stateA.effective.knowledgeBaseIds, ['kb-A']);
    assert.equal(stateA.effective.chatMode, 'agent');
    assert.equal(stateA.effective.agentId, 'quick-answer');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('uses the Harness agent session ID regardless of navigation, unrelated writes or a legacy fallback', async () => {
  const registeredRoutes = new Map();
  const registeredTools = new Map();
  let failNextSave = false;
  const store = new Map([
    ['weknora-visual/mode-state', { kind: 'grant', payload: { version: 2, sessions: {
      __default__: { enabled: true, knowledgeBaseIds: ['kb-old'], pendingDraft: true, updatedAt: Date.now() },
    } } }],
  ]);

  const ctx = {
    logger: { info() {}, warn() {} },
    connection: {
      browserPeer: 'browser-peer',
      admit: ({ headers }) => (headers.get('cookie') === 'owner' ? { peer: 'browser-peer' } : { rejection: 403 }),
      fetch: {
        register: (def) => {
          registeredRoutes.set(def.path, def);
          return () => registeredRoutes.delete(def.path);
        },
      },
    },
    credentials: {
      readRecord: async (name) => store.get(name) ?? null,
      modifyRecord: async (name, fn) => {
        if (failNextSave && name === 'weknora-visual/mode-state') {
          failNextSave = false;
          fn(store.get(name) ?? null);
          throw new Error('Mode store write failed');
        }
        const next = fn(store.get(name) ?? null);
        if (next !== undefined) store.set(name, next);
      },
    },
    commands: { register: () => () => {} },
    tools: {
      register: (def) => {
        registeredTools.set(def.name, def);
        return () => registeredTools.delete(def.name);
      },
    },
    effect: (fn) => fn(),
  };

  const searchBodies = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    const u = new URL(String(url));
    if (u.pathname.endsWith('/knowledge-bases')) {
      return Response.json({
        success: true,
        data: [
          { id: 'kb-old', name: 'SAP-ABAP', type: 'document' },
          { id: 'kb-oa', name: 'OA', type: 'document' },
        ],
      });
    }
    if (u.pathname.endsWith('/knowledge-search')) {
      const body = JSON.parse(init.body || '{}');
      searchBodies.push(body);
      const isOa = Array.isArray(body.knowledge_base_ids) && body.knowledge_base_ids.includes('kb-oa');
      return Response.json({
        success: true,
        data: isOa
          ? [{ knowledge_title: '致远OA邮件提醒配置', content: '步骤1：进入个人设置', knowledge_base_id: 'kb-oa', score: 0.91 }]
          : [],
      });
    }
    return Response.json({ success: true, data: [] });
  };

  try {
    apply(ctx, Config({ baseUrl: 'https://weknora.example.com', apiKey: 'sk-test-key' }));
    const modeFetch = registeredRoutes.get('/api/weknora-visual/mode').fetch;
    const searchTool = registeredTools.get('weknora_search');

    const getMode = (query) => modeFetch(new Request(`http://localhost/api/weknora-visual/mode${query}`, {
      headers: { cookie: 'owner' },
    }));
    const saveMode = (body) => modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
      method: 'POST',
      headers: { cookie: 'owner', 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }));
    const save = await (await saveMode({ conversationId: 'conv-oa', enabled: true, knowledgeBaseIds: ['kb-oa'] })).json();
    assert.equal(save.conversationId, 'conv-oa');
    assert.equal(save.enabled, true);
    assert.equal((await saveMode({ enabled: true })).status, 400);
    assert.equal((await saveMode({ conversationId: '__default__', enabled: true })).status, 400);

    const search = (context) => searchTool.execute({ query: 'OA 邮件提醒' }, context);
    const agent = { agent: { id: 'conv-oa' }, signal: new AbortController().signal };
    const missingSession = { agent: { id: 'conv-clean' }, signal: agent.signal };
    const stored = store.get('weknora-visual/mode-state');
    const view = await (await getMode('?conversationId=conv-clean&activate=1')).json();
    assert.equal(view.enabled, false);
    await getMode('?activate=1');
    assert.equal(store.get('weknora-visual/mode-state'), stored, 'navigation must not write credentials');
    assert.deepEqual(stored.payload.sessions.__default__.knowledgeBaseIds, ['kb-old']);

    await saveMode({ conversationId: 'conv-B', enabled: false, knowledgeBaseIds: ['kb-old'] });
    const hit = await search({ ...agent, conversationId: 'conv-B' });
    assert.deepEqual(searchBodies[0].knowledge_base_ids, ['kb-oa']);
    assert.equal(hit.results.length, 1);
    assert.deepEqual(hit.knowledgeBases, ['OA']);
    assert.equal(searchTool.output.presentationMeta({ query: 'OA 邮件提醒' }, hit).knowledgeBase, 'OA');
    await assert.rejects(
      search(missingSession),
      /未开启 WeKnora 知识库开关/,
    );
    await assert.rejects(search({ signal: agent.signal }), /无法识别本次工具调用所属的会话/);
    assert.equal(searchBodies.length, 1);

    failNextSave = true;
    const failed = await saveMode({ conversationId: 'conv-clean', enabled: true });
    assert.equal((await failed.json()).ok, false);
    assert.equal((await (await getMode('?conversationId=conv-clean')).json()).enabled, false);

    // The first turn in a newly allocated session uses the same ID as its composer.
    await saveMode({ conversationId: 'conv-clean', enabled: true, knowledgeBaseIds: ['kb-oa'] });
    assert.equal((await search(missingSession)).results.length, 1);
    assert.deepEqual(searchBodies[1].knowledge_base_ids, ['kb-oa']);

    await saveMode({ conversationId: 'conv-oa', enabled: false });
    await assert.rejects(search(agent), /未开启 WeKnora 知识库开关/);
    assert.equal((await search(missingSession)).results.length, 1);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('injects per-session WeKnora priority retrieval rules via systemPrompt.context and system-prompt/assemble', async () => {
  const registeredRoutes = new Map();
  const registeredContexts = [];
  const assembleListeners = [];
  const records = new Map();
  const browserPeer = {};

  const ctx = {
    effect(fn) { return fn(); },
    credentials: {
      async resolve() { return undefined; },
      async readRecord(key) { return records.get(key); },
      async modifyRecord(key, mutate) {
        const next = mutate(records.get(key));
        if (next !== undefined) records.set(key, next);
      },
    },
    connection: {
      browserPeer,
      admit({ headers }) {
        if (!headers.has('cookie')) return { rejection: 401 };
        return { peer: browserPeer };
      },
      fetch: { register(route) { registeredRoutes.set(route.path, route); } },
    },
    commands: { register() {} },
    tools: { register() { return () => {}; } },
    systemPrompt: {
      context(def) {
        registeredContexts.push(def);
        return () => {};
      },
    },
    on(event, listener) {
      if (event === 'system-prompt/assemble') assembleListeners.push(listener);
      return () => {};
    },
  };

  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const u = new URL(String(url));
    if (u.pathname.endsWith('/knowledge-bases')) {
      return Response.json({
        success: true,
        data: [
          { id: 'kb-pc', name: 'PC9527', type: 'document' },
          { id: 'kb-oa', name: 'OA', type: 'document' },
        ],
      });
    }
    return Response.json({ success: true, data: [] });
  };

  const runAssemble = async (assembleCtx) => {
    const contextDef = registeredContexts[0];
    const assembly = {
      sections: [],
      contexts: [{ name: contextDef.name, text: contextDef.text(assembleCtx), interpolate: contextDef.interpolate }],
      variables: {},
    };
    for (const listener of assembleListeners) {
      await listener(assembly, assembleCtx, async () => assembly);
    }
    return {
      assembledText: assembly.contexts.find(c => c.name === 'weknora:mode')?.text ?? '',
      refreshedText: contextDef.text(assembleCtx),
    };
  };

  try {
    apply(ctx, Config({ baseUrl: 'https://weknora.example.com', apiKey: 'sk-test-key', webSearchEnabled: true }));
    assert.equal(registeredContexts.length, 1);
    assert.equal(registeredContexts[0].name, 'weknora:mode');
    assert.equal(registeredContexts[0].required, true);
    assert.equal(registeredContexts[0].interpolate, false);
    assert.equal(assembleListeners.length, 1);

    const modeFetch = registeredRoutes.get('/api/weknora-visual/mode').fetch;
    const saveMode = (body) => modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
      method: 'POST',
      headers: { cookie: 'owner', 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }));

    // Clean conversation (never enabled) contributes empty string (zero prompt noise).
    const clean = await runAssemble({ agent: { id: 'conv-clean' } });
    assert.equal(clean.assembledText, '');
    assert.equal(clean.refreshedText, '');

    // Enabling WeKnora for conv-pc injects priority retrieval guidance naming PC9527 and .docx rule.
    await saveMode({ conversationId: 'conv-pc', enabled: true, knowledgeBaseIds: ['kb-pc'] });
    const onPc = await runAssemble({ agent: { id: 'conv-pc' } });
    assert.match(onPc.assembledText, /WeKnora 知识库模式：已开启/);
    assert.match(onPc.assembledText, /目标知识库：PC9527/);
    assert.match(onPc.assembledText, /\.docx/);
    assert.match(onPc.assembledText, /weknora_search/);
    assert.equal(onPc.refreshedText, onPc.assembledText);

    // Other clean conversation remains unaffected.
    const cleanStill = await runAssemble({ agent: { id: 'conv-clean' } });
    assert.equal(cleanStill.assembledText, '');

    // Switching KB and chatMode updates runtime-context immediately.
    await saveMode({ conversationId: 'conv-pc', enabled: true, knowledgeBaseIds: ['kb-oa'], chatMode: 'agent' });
    const switched = await runAssemble({ agent: { id: 'conv-pc' } });
    assert.match(switched.assembledText, /目标知识库：OA/);
    assert.match(switched.assembledText, /智能体 \(Agent\)/);

    // Turning OFF conv-pc emits an explicit turn-off notice so the model resumes ordinary chat.
    await saveMode({ conversationId: 'conv-pc', enabled: false });
    const turnedOff = await runAssemble({ agent: { id: 'conv-pc' } });
    assert.match(turnedOff.assembledText, /WeKnora 知识库模式：已关闭/);
    assert.equal(turnedOff.refreshedText, turnedOff.assembledText);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('enforces multi-tenancy KB space authorization when active and stays unrestricted when disabled', async () => {
  const registeredRoutes = new Map();
  const registeredTools = new Map();
  const registeredContexts = [];
  const records = new Map();
  const browserPeer = {};

  let mtEnabled = true;
  const policiesByToken = new Map([
    ['admin', { active: true, authenticated: true, userId: 'u-admin', username: 'admin', role: 'admin', isAdmin: true, pluginAllowed: true, allowedKnowledgeBases: null, allowWrite: true }],
    ['user-oa', { active: true, authenticated: true, userId: 'u-oa', username: 'alice', role: 'user', isAdmin: false, pluginAllowed: true, allowedKnowledgeBases: ['kb-oa'], allowWrite: false }],
    ['user-empty', { active: true, authenticated: true, userId: 'u-empty', username: 'bob', role: 'user', isAdmin: false, pluginAllowed: true, allowedKnowledgeBases: [], allowWrite: false }],
  ]);
  const sessionPolicyMap = new Map([
    ['conv-admin', policiesByToken.get('admin')],
    ['conv-oa', policiesByToken.get('user-oa')],
    ['conv-empty', policiesByToken.get('user-empty')],
  ]);

  const multiTenancyMock = {
    isEnabled: () => mtEnabled,
    getKnowledgePolicyForRequest: (req) => {
      const tok = req.headers.get('x-test-user') || 'admin';
      return policiesByToken.get(tok);
    },
    getKnowledgePolicyForSession: (sid) => sessionPolicyMap.get(sid) || policiesByToken.get('user-empty'),
  };

  const rawCtx = {
    effect(fn) { return fn(); },
    get(service) {
      return service === 'multiTenancy' ? multiTenancyMock : undefined;
    },
    credentials: {
      async resolve() { return undefined; },
      async readRecord(key) { return records.get(key); },
      async modifyRecord(key, mutate) {
        const next = mutate(records.get(key));
        if (next !== undefined) records.set(key, next);
      },
    },
    connection: {
      browserPeer,
      admit({ headers }) {
        if (!headers.has('cookie')) return { rejection: 401 };
        return { peer: browserPeer };
      },
      fetch: { register(route) { registeredRoutes.set(route.path, route); } },
    },
    commands: { register() {} },
    tools: {
      register(tool) {
        registeredTools.set(tool.name, tool);
        return () => { registeredTools.delete(tool.name); };
      },
    },
    systemPrompt: {
      context(def) {
        registeredContexts.push(def);
        return () => {};
      },
    },
  };
  // Simulate Cordis Context Proxy: accessing undeclared service properties throws.
  const ctx = new Proxy(rawCtx, {
    get(target, prop, receiver) {
      if (prop === 'multiTenancy') {
        throw new Error('cannot get property "multiTenancy" without inject');
      }
      return Reflect.get(target, prop, receiver);
    },
  });

  const searchBodies = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    const u = new URL(String(url));
    if (u.pathname.endsWith('/knowledge-bases')) {
      return Response.json({
        success: true,
        data: [
          { id: 'kb-secret', name: 'SecretKB', type: 'document' },
          { id: 'kb-oa', name: 'OA', type: 'document' },
        ],
      });
    }
    if (u.pathname.endsWith('/knowledge/doc-secret')) {
      return Response.json({ success: true, data: { id: 'doc-secret', knowledge_base_id: 'kb-secret', title: 'Secret Doc' } });
    }
    if (u.pathname.endsWith('/knowledge/doc-oa')) {
      return Response.json({ success: true, data: { id: 'doc-oa', knowledge_base_id: 'kb-oa', title: 'OA Doc' } });
    }
    if (u.pathname.endsWith('/knowledge-search')) {
      const body = JSON.parse(init.body || '{}');
      searchBodies.push(body);
      return Response.json({
        success: true,
        data: [{ knowledge_title: 'OA Doc', content: 'OA content', knowledge_base_id: 'kb-oa', score: 0.9 }],
      });
    }
    return Response.json({ success: true, data: [] });
  };

  try {
    apply(ctx, Config({ baseUrl: 'https://weknora.example.com', apiKey: 'sk-test-key', allowWrite: true }));
    const settingsFetch = registeredRoutes.get('/api/weknora-visual/settings').fetch;
    const workbenchFetch = registeredRoutes.get('/api/weknora-visual/workbench').fetch;
    const modeFetch = registeredRoutes.get('/api/weknora-visual/mode').fetch;

    // Non-admin blocked from plugin settings (403); admin allowed (200).
    assert.equal((await settingsFetch(new Request('http://localhost/api/weknora-visual/settings', {
      headers: { cookie: 'owner', 'x-test-user': 'user-oa' },
    }))).status, 403);
    assert.equal((await settingsFetch(new Request('http://localhost/api/weknora-visual/settings', {
      headers: { cookie: 'owner', 'x-test-user': 'admin' },
    }))).status, 200);

    // Workbench KB list filtered to authorized KBs only, and write actions stripped for read-only sub-user.
    const userKbs = await (await workbenchFetch(new Request('http://localhost/api/weknora-visual/workbench?action=kbs', {
      headers: { cookie: 'owner', 'x-test-user': 'user-oa' },
    }))).json();
    assert.equal(userKbs.ok, true);
    assert.deepEqual(userKbs.knowledgeBases.map(k => k.id), ['kb-oa']);
    assert.equal(userKbs.workbenchActions.addDoc, false);
    assert.equal(userKbs.workbenchActions.delete, false);

    // Cross-KB document access (IDOR) and unauthorized KB docs listing return 403.
    assert.equal((await workbenchFetch(new Request('http://localhost/api/weknora-visual/workbench?action=docs&kbId=kb-secret', {
      headers: { cookie: 'owner', 'x-test-user': 'user-oa' },
    }))).status, 403);
    assert.equal((await workbenchFetch(new Request('http://localhost/api/weknora-visual/workbench?action=chunks&knowledgeId=doc-secret', {
      headers: { cookie: 'owner', 'x-test-user': 'user-oa' },
    }))).status, 403);

    // Sub-user cannot select unauthorized KB in mode POST; fail-closed empty user cannot enable at all.
    assert.equal((await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
      method: 'POST',
      headers: { cookie: 'owner', 'content-type': 'application/json', 'x-test-user': 'user-oa' },
      body: JSON.stringify({ conversationId: 'conv-oa', enabled: true, knowledgeBaseIds: ['kb-secret'] }),
    }))).status, 403);
    assert.equal((await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
      method: 'POST',
      headers: { cookie: 'owner', 'content-type': 'application/json', 'x-test-user': 'user-empty' },
      body: JSON.stringify({ conversationId: 'conv-empty', enabled: true }),
    }))).status, 403);

    // Authorized KB succeeds, tool search narrows to ['kb-oa'], explicit unauthorized KB rejected, write tool blocked.
    assert.equal((await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
      method: 'POST',
      headers: { cookie: 'owner', 'content-type': 'application/json', 'x-test-user': 'user-oa' },
      body: JSON.stringify({ conversationId: 'conv-oa', enabled: true, knowledgeBaseIds: ['kb-oa'] }),
    }))).status, 200);
    const searchTool = registeredTools.get('weknora_search');
    const hit = await searchTool.execute({ query: 'OA' }, { agent: { id: 'conv-oa' } });
    assert.equal(hit.results.length, 1);
    assert.deepEqual(searchBodies[0].knowledge_base_ids, ['kb-oa']);
    await assert.rejects(
      searchTool.execute({ query: 'secret', knowledgeBaseIds: ['kb-secret'] }, { agent: { id: 'conv-oa' } }),
      /无权访问知识库/,
    );
    await assert.rejects(
      registeredTools.get('weknora_save_note').execute({ content: 'note' }, { agent: { id: 'conv-oa' } }),
      /只读权限/,
    );

    // When multi-tenancy is disabled (or not installed), everything becomes 100% unrestricted!
    mtEnabled = false;
    assert.equal((await settingsFetch(new Request('http://localhost/api/weknora-visual/settings', {
      headers: { cookie: 'owner', 'x-test-user': 'user-oa' },
    }))).status, 200);
    const allKbs = await (await workbenchFetch(new Request('http://localhost/api/weknora-visual/workbench?action=kbs', {
      headers: { cookie: 'owner', 'x-test-user': 'user-oa' },
    }))).json();
    assert.deepEqual(allKbs.knowledgeBases.map(k => k.id).sort(), ['kb-oa', 'kb-secret']);
  } finally {
    globalThis.fetch = origFetch;
  }
});
