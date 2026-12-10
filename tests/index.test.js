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

test('registers all 4 commands, 3 tools, image route, and supports direct apiKey config', async () => {
  const registeredCommands = new Map();
  const registeredTools = new Map();
  let registeredRoute = null;
  const ctx = {
    effect(fn) { return fn(); },
    credentials: {
      async resolve() { return undefined; },
      async readRecord() { return undefined; },
      async modifyRecord() {},
    },
    connection: {
      fetch: { register(route) { registeredRoute = route; } },
    },
    commands: { register(cmd) { registeredCommands.set(cmd.name, cmd); } },
    tools: { register(tool) { registeredTools.set(tool.name, tool); } },
  };

  const parsedConfig = Config({ baseUrl: '', apiKey: '' });
  apply(ctx, parsedConfig);

  assert.equal(registeredRoute.path, '/api/weknora-visual/image');
  assert.deepEqual([...registeredCommands.keys()].sort(), ['weknora', 'weknora-kbs', 'weknora-search', 'weknora-status']);
  assert.deepEqual([...registeredTools.keys()].sort(), ['weknora_ask', 'weknora_list_kbs', 'weknora_search']);

  const statusRes = await registeredCommands.get('weknora-status').handler({});
  assert.equal(statusRes.kind, 'success');
  const statusData = JSON.parse(statusRes.text);
  assert.equal(statusData.ok, false);
  assert.equal(statusData.authSource, 'none');
});
