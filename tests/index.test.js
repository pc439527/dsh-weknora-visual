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

  // Knowledge base mode defaults to OFF: NO WeKnora tools are registered at all.
  assert.equal(registeredTools.size, 0);
  const modeFetch = registeredRoutes.get('/api/weknora-visual/mode').fetch;
  assert.equal((await modeFetch(new Request('http://localhost/api/weknora-visual/mode'))).status, 401);
  const initialMode = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
    headers: { cookie: 'owner' },
  }))).json();
  assert.equal(initialMode.enabled, false);

  // Turning ON the WeKnora toggle dynamically registers all 10 tools.
  const toggledMode = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
    method: 'POST',
    headers: { cookie: 'owner', 'content-type': 'application/json' },
    body: JSON.stringify({ enabled: true }),
  }))).json();
  assert.equal(toggledMode.enabled, true);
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

  // Turning OFF the toggle immediately unregisters all WeKnora tools again.
  const offMode = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
    method: 'POST',
    headers: { cookie: 'owner', 'content-type': 'application/json' },
    body: JSON.stringify({ enabled: false }),
  }))).json();
  assert.equal(offMode.enabled, false);
  assert.equal(registeredTools.size, 0);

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
    ['weknora-visual/mode-state', { kind: 'grant', payload: { enabled: true, knowledgeBaseIds: ['kb-1'], chatMode: 'knowledge', agentId: null, webSearchEnabled: true, lastSaveKbId: '' } }],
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

    assert.equal(chatCalls[0].sessId, 'sess-1');
    assert.equal(chatCalls[1].sessId, 'sess-2');
    assert.equal(chatCalls[2].sessId, 'sess-1');
    assert.equal(chatCalls[3].sessId, 'sess-explicit');
    assert.equal(chatCalls[0].body.web_search_enabled, true);

    // weknora_read_chunks seals embedded images, prefers descriptive VLM captions over filenames, and emits inline weknora-image blocks.
    const chunksTool = registeredTools.get('weknora_read_chunks');
    const chunksVal = await chunksTool.execute({ knowledgeId: 'doc-1' }, {});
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
    const wikiListVal = await registeredTools.get('weknora_wiki_list').execute({}, {});
    assert.equal(wikiListVal.total, 1);
    assert.equal(wikiListVal.pages[0].slug, 'arch');

    const wikiReadTool = registeredTools.get('weknora_wiki_read');
    const wikiReadVal = await wikiReadTool.execute({ slug: 'arch' }, {});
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
    const graphVal = await graphTool.execute({ query: 'SAP' }, {});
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
    const m2Cached = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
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
    await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
      method: 'POST',
      headers: { cookie: 'owner', 'content-type': 'application/json' },
      body: JSON.stringify({ webSearchEnabled: true }),
    }));
    await settingsFetch(new Request('http://localhost/api/weknora-visual/settings', {
      method: 'POST',
      headers: { cookie: 'owner', 'content-type': 'application/json' },
      body: JSON.stringify({ webSearchEnabled: false }),
    }));
    const m4 = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
      headers: { cookie: 'owner' },
    }))).json();
    assert.equal(m4.webSearchAvailable, false);
    assert.equal(m4.overrides.webSearchEnabled, null);
    assert.equal(m4.effective.webSearchEnabled, false);
  } finally {
    globalThis.fetch = origFetch;
  }
});
