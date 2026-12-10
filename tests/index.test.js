import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apply, Config, parseCommandArgs } from '../index.js';

test('parses --kb / -k and --top / -n flags cleanly from command input', () => {
  assert.deepEqual(parseCommandArgs('sap ecc 有哪些服务器？'), {
    query: 'sap ecc 有哪些服务器？',
    knowledgeBaseIds: undefined,
    matchCount: undefined,
  });
  assert.deepEqual(parseCommandArgs('--kb kb-one,kb-two --top 8 ss4 传输路线'), {
    query: 'ss4 传输路线',
    knowledgeBaseIds: ['kb-one', 'kb-two'],
    matchCount: 8,
  });
  assert.deepEqual(parseCommandArgs('-k "SAP 运维手册" -n 30 查询端口'), {
    query: '查询端口',
    knowledgeBaseIds: ['SAP 运维手册'],
    matchCount: 20,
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
    tools: { register(tool) { registeredTools.set(tool.name, tool); } },
  };

  const parsedConfig = Config({ baseUrl: '', apiKey: '' });
  apply(ctx, parsedConfig);

  assert.deepEqual([...registeredRoutes.keys()].sort(), [
    '/api/weknora-visual/image',
    '/api/weknora-visual/settings',
    '/api/weknora-visual/test',
  ]);
  assert.deepEqual([...registeredCommands.keys()].sort(), ['weknora', 'weknora-kbs', 'weknora-search', 'weknora-status']);
  // Every registered command has a unique definitionId.
  const defIds = new Set([...registeredCommands.values()].map(cmd => cmd.definitionId));
  assert.equal(defIds.size, 4);
  assert.deepEqual([...registeredTools.keys()].sort(), ['weknora_ask', 'weknora_list_kbs', 'weknora_search']);

  // Settings route requires browser auth, persists updates, and never leaks raw apiKey.
  const settingsFetch = registeredRoutes.get('/api/weknora-visual/settings').fetch;
  assert.equal((await settingsFetch(new Request('http://localhost/api/weknora-visual/settings'))).status, 401);

  const postRes = await settingsFetch(new Request('http://localhost/api/weknora-visual/settings', {
    method: 'POST',
    headers: { cookie: 'owner', 'content-type': 'application/json' },
    body: JSON.stringify({
      baseUrl: 'https://weknora.example.com/api/v1',
      apiKey: 'sk-super-secret-1234',
      knowledgeBaseIds: ['kb-1'],
    }),
  }));
  assert.equal(postRes.status, 200);
  const savedJson = await postRes.json();
  assert.equal(savedJson.ok, true);
  assert.equal(savedJson.settings.baseUrl, 'https://weknora.example.com/api/v1');
  assert.equal(savedJson.settings.apiKeyConfigured, true);
  assert.equal(savedJson.settings.apiKeyMasked, 'sk-s••••1234');
  assert.doesNotMatch(JSON.stringify(savedJson), /sk-super-secret-1234/);
});
