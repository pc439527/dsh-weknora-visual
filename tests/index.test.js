import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apply, Config, parseCommandArgs } from '../index.js';

test('parses --kb, --top, --tag, --new, --agent, --web, and --title flags cleanly from command input', () => {
  assert.deepEqual(parseCommandArgs('sap ecc 有哪些服务器？'), {
    query: 'sap ecc 有哪些服务器？',
    knowledgeBaseIds: undefined,
    matchCount: undefined,
    tagIds: undefined,
    forceNew: false,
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
    mode: 'agent',
    agentId: 'ops-bot',
    webSearchEnabled: true,
    title: undefined,
  });
  assert.deepEqual(parseCommandArgs('--kb kb-1 --title "排障结论" -t 运维 # 笔记内容'), {
    query: '# 笔记内容',
    knowledgeBaseIds: ['kb-1'],
    matchCount: undefined,
    tagIds: ['运维'],
    forceNew: false,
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

  // Turning ON the WeKnora toggle dynamically registers all 7 tools.
  const toggledMode = await (await modeFetch(new Request('http://localhost/api/weknora-visual/mode', {
    method: 'POST',
    headers: { cookie: 'owner', 'content-type': 'application/json' },
    body: JSON.stringify({ enabled: true }),
  }))).json();
  assert.equal(toggledMode.enabled, true);
  assert.deepEqual([...registeredTools.keys()].sort(), [
    'weknora_ask',
    'weknora_import_url',
    'weknora_list_docs',
    'weknora_list_kbs',
    'weknora_read_chunks',
    'weknora_save_note',
    'weknora_search',
  ]);

  // Read-only protection blocks /weknora-save and write tools when allowWrite is false (default).
  const searchTool = registeredTools.get('weknora_search');
  const sampleSearchValue = {
    query: 'ss4',
    results: [{ title: 'SS4 手册', excerpt: '传输路径', knowledgeBase: 'PC9527', score: 0.91, imageCount: 1 }],
    images: [{ source: 'weknora-image-1', alt: '传输关系图', path: 'api/weknora-visual/image?token=abc123', shortId: 'a1b2c3d4', shortUrl: '/api/weknora-visual/image?id=a1b2c3d4', title: 'SS4 手册' }],
  };
  const searchMeta = searchTool.output.presentationMeta({ query: 'ss4' }, sampleSearchValue);
  assert.equal(searchMeta.kind, 'weknora_search');
  assert.equal(searchMeta.resultCount, 1);
  assert.equal(searchMeta.images.length, 1);
  assert.equal(searchMeta.images[0].path, 'api/weknora-visual/image?token=abc123');
  const renderedSearch = searchTool.output.render({ query: 'ss4' }, sampleSearchValue);
  assert.match(renderedSearch[0].text, /```weknora-image\nweknora-image:a1b2c3d4 \| 传输关系图\n```/);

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
