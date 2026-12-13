import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createImageHandler,
  createModeHandler,
  createWorkbenchHandler,
  loadModeState,
  loadModeStore,
  MAX_MODE_SESSIONS,
  mediaKey,
  openImage,
  prepareResult,
  prepareSearchResult,
  prepareWikiPageResult,
  registerShortImageUrls,
  saveModeState,
  sealImage,
} from '../host.js';

function credentialStore() {
  const records = new Map();
  return {
    async readRecord(key) { return records.get(key); },
    async modifyRecord(key, mutate) {
      const next = mutate(records.get(key));
      if (next !== undefined) records.set(key, next);
    },
  };
}

const locator = { kind: 'resource', handle: 'chart', sessionId: 'session', assistantMessageId: 'message' };
const result = {
  answer: 'See ![Chart](resource://chart), ![Signed](/r/signed-1) and plain text resource://chart.',
  images: [
    { source: 'resource://chart', alt: 'Chart', locator },
    { source: '/r/signed-1', alt: 'Signed', locator: { kind: 'public', url: 'https://example.test/r/signed-1' } },
  ],
  references: [
    { title: 'Document', excerpt: '![Chart](resource://chart)', images: [{ source: 'resource://chart', alt: 'Chart', locator }], knowledgeBaseName: 'Ops' },
  ],
  knowledgeBases: [{ id: 'kb-one', name: 'Ops' }],
  noMatch: false,
  truncated: false,
};

test('reuses a durable signing key and binds image tokens to settings', async () => {
  const credentials = credentialStore();
  const [key, sameKey] = await Promise.all([mediaKey(credentials, true), mediaKey(credentials, true)]);
  assert.deepEqual(key, sameKey);
  const token = sealImage(key, 'first', locator);
  assert.deepEqual(openImage(sameKey, 'first', token), locator);
  assert.equal(openImage(sameKey, 'changed', token), undefined);
  assert.equal(openImage(sameKey, 'first', `${token.slice(0, 7)}${token[7] === 'a' ? 'b' : 'a'}${token.slice(8)}`), undefined);
});

test('records opaque image paths only inside Markdown image syntax and seals validated public links', async () => {
  const credentials = credentialStore();
  const card = await prepareResult(result, credentials, 'scope');
  assert.equal(card.version, 1);
  assert.match(card.answer, /!\[Chart\]\(weknora-image-1\)/);
  assert.match(card.answer, /!\[Signed\]\(weknora-image-2\)/);
  // Plain text mention outside Markdown image syntax is preserved verbatim.
  assert.match(card.answer, /plain text resource:\/\/chart\./);
  assert.match(card.images[0].path, /^api\/weknora-visual\/image\?token=[\w-]+$/);
  assert.match(card.images[1].path, /^api\/weknora-visual\/image\?token=[\w-]+$/);
  assert.equal(card.references[0].images[0].path, card.images[0].path);
  assert.equal(card.references[0].knowledgeBaseName, 'Ops');
  assert.deepEqual(card.knowledgeBases, [{ id: 'kb-one', name: 'Ops' }]);
  assert.doesNotMatch(JSON.stringify(card.images), /resource:\/\/chart|\/r\/signed-1|assistantMessageId/);
});

test('strips inline WeKnora citation tags and think blocks cleanly', async () => {
  const credentials = credentialStore();
  const cited = {
    ...result,
    answer: '<think>internal reasoning</think>AP servers are four. <kb doc="Manual.pdf" chunk_id="abc" kb_id="def" /> See <ref id="chunk-1">the table</ref> and a cut tag <ref id="chunk',
    images: [],
    references: [{ title: 'Manual <kb doc="x" />', excerpt: 'line <ref id="chunk-2">note</ref>', images: [] }],
    truncated: true,
  };
  const card = await prepareResult(cited, credentials, 'scope');
  assert.equal(card.answer, 'AP servers are four. See the table and a cut tag');
  assert.equal(card.references[0].title, 'Manual');
  assert.equal(card.references[0].excerpt, 'line note');
  assert.doesNotMatch(JSON.stringify(card), /<kb|<ref|<think|chunk-1|chunk-2|chunk_id|kb_id/);
});

test('prepares search results with sealed image tokens', async () => {
  const credentials = credentialStore();
  const searchCard = await prepareSearchResult({
    query: 'sap ecc',
    knowledgeBases: [{ id: 'kb-one', name: 'Ops' }],
    results: [{
      title: 'SAP Manual',
      excerpt: 'Architecture ![Arch](resource://arch-1)',
      score: 0.91,
      knowledgeBaseId: 'kb-one',
      knowledgeBaseName: 'Ops',
      images: [{ source: 'resource://arch-1', alt: 'Arch', locator: { kind: 'resource', handle: 'arch-1', knowledgeBaseId: 'kb-one' } }],
    }],
  }, credentials, 'scope');
  assert.equal(searchCard.kind, 'search');
  assert.match(searchCard.results[0].excerpt, /!\[Arch\]\(weknora-image-1\)/);
  assert.match(searchCard.results[0].images[0].path, /^api\/weknora-visual\/image\?token=[\w-]+$/);
});

test('serves only authenticated browser image requests with a valid image token', async () => {
  const credentials = credentialStore();
  const key = await mediaKey(credentials, true);
  const browserPeer = {};
  let requested = 0;
  const handler = createImageHandler({
    connection: {
      browserPeer,
      admit({ headers }) {
        if (!headers.has('cookie')) return { rejection: 401 };
        return { peer: headers.get('cookie') === 'owner' ? browserPeer : {} };
      },
    },
    credentials,
    scope: 'scope',
    async makeClient() {
      return { async fetchImage(value) {
        requested++;
        assert.deepEqual(value, locator);
        return { mimeType: 'image/png', bytes: Uint8Array.of(1, 2, 3) };
      } };
    },
  });
  const url = `http://localhost/api/weknora-visual/image?token=${sealImage(key, 'scope', locator)}`;
  assert.equal((await handler(new Request(url))).status, 401);
  assert.equal((await handler(new Request(url, { headers: { cookie: 'other' } }))).status, 403);
  assert.equal((await handler(new Request(`${url}a`, { headers: { cookie: 'owner' } }))).status, 404);
  assert.equal(requested, 0);
  const image = await handler(new Request(url, { headers: { cookie: 'owner' } }));
  assert.equal(image.status, 200);
  assert.equal(image.headers.get('content-type'), 'image/png');
  assert.equal(image.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual(new Uint8Array(await image.arrayBuffer()), Uint8Array.of(1, 2, 3));

  // Short image ID alias resolves to the exact same authenticated image.
  const token = new URL(url).searchParams.get('token');
  const aliasList = [{ path: `api/weknora-visual/image?token=${token}`, alt: 'Chart' }];
  await registerShortImageUrls(credentials, aliasList);
  assert.match(aliasList[0].shortUrl, /^\/api\/weknora-visual\/image\?id=[a-f0-9]{8}$/);
  const shortRes = await handler(new Request(`http://localhost${aliasList[0].shortUrl}`, { headers: { cookie: 'owner' } }));
  assert.equal(shortRes.status, 200);
  assert.equal(shortRes.headers.get('content-type'), 'image/png');
});

test('persists and resets runtime mode state safely', async () => {
  const credentials = credentialStore();
  const sessionId = 'conv-mode';
  const initial = await loadModeState(credentials, sessionId);
  assert.deepEqual(initial, {
    enabled: false,
    knowledgeBaseIds: null,
    chatMode: null,
    agentId: null,
    webSearchEnabled: null,
    lastSaveKbId: '',
  });

  const saved = await saveModeState(credentials, {
    enabled: true,
    knowledgeBaseIds: [' kb-1 ', 'kb-2', 'kb-1', ''],
    chatMode: 'agent',
    agentId: ' ops-bot ',
    webSearchEnabled: true,
    lastSaveKbId: ' kb-2 ',
  }, sessionId);
  assert.deepEqual(saved, {
    enabled: true,
    knowledgeBaseIds: ['kb-1', 'kb-2'],
    chatMode: 'agent',
    agentId: 'ops-bot',
    webSearchEnabled: true,
    lastSaveKbId: 'kb-2',
  });
  assert.deepEqual(await loadModeState(credentials, sessionId), saved);

  // Invalid chatMode is ignored; resetOverrides clears overrides while keeping enabled and lastSaveKbId.
  const reset = await saveModeState(credentials, { chatMode: 'invalid', resetOverrides: true }, sessionId);
  assert.deepEqual(reset, {
    enabled: true,
    knowledgeBaseIds: null,
    chatMode: null,
    agentId: null,
    webSearchEnabled: null,
    lastSaveKbId: 'kb-2',
  });
});

test('mode handler enforces browser auth and forwards meta query & partial updates', async () => {
  const browserPeer = {};
  let lastMetaFlag = null;
  let lastPatch = null;
  const handler = createModeHandler({
    connection: {
      browserPeer,
      admit({ headers }) {
        if (!headers.has('cookie')) return { rejection: 401 };
        return { peer: browserPeer };
      },
    },
    async getModeState({ includeMeta }) {
      lastMetaFlag = includeMeta;
      return { enabled: true, knowledgeBases: includeMeta ? [{ id: 'kb-1', name: 'Ops' }] : undefined };
    },
    async updateModeState(patch) {
      lastPatch = patch;
      return { enabled: Boolean(patch.enabled), overrides: { chatMode: patch.chatMode ?? null } };
    },
  });

  assert.equal((await handler(new Request('http://localhost/api/weknora-visual/mode'))).status, 401);
  const getRes = await (await handler(new Request('http://localhost/api/weknora-visual/mode?meta=1', {
    headers: { cookie: 'owner' },
  }))).json();
  assert.equal(lastMetaFlag, true);
  assert.equal(getRes.ok, true);
  assert.equal(getRes.knowledgeBases.length, 1);

  const postRes = await (await handler(new Request('http://localhost/api/weknora-visual/mode', {
    method: 'POST',
    headers: { cookie: 'owner', 'content-type': 'application/json' },
    body: JSON.stringify({ enabled: true, chatMode: 'agent' }),
  }))).json();
  assert.equal(postRes.ok, true);
  assert.deepEqual(lastPatch, { enabled: true, chatMode: 'agent' });
});

test('isolates mode state per conversation, migrates legacy v1 safely, and enforces LRU session cap', async () => {
  const credentials = credentialStore();

  // Save distinct scopes for two concurrent conversations.
  await saveModeState(credentials, {
    enabled: true,
    knowledgeBaseIds: ['kb-A'],
    chatMode: 'agent',
    agentId: 'agent-A',
    webSearchEnabled: true,
  }, 'conv-A');
  await saveModeState(credentials, {
    enabled: true,
    knowledgeBaseIds: ['kb-B'],
    chatMode: 'knowledge',
    agentId: null,
    webSearchEnabled: false,
  }, 'conv-B');

  const stateA = await loadModeState(credentials, 'conv-A');
  const stateB = await loadModeState(credentials, 'conv-B');
  const stateC = await loadModeState(credentials, 'conv-C');

  assert.equal(stateA.enabled, true);
  assert.deepEqual(stateA.knowledgeBaseIds, ['kb-A']);
  assert.equal(stateA.chatMode, 'agent');
  assert.equal(stateA.agentId, 'agent-A');
  assert.equal(stateA.webSearchEnabled, true);

  assert.equal(stateB.enabled, true);
  assert.deepEqual(stateB.knowledgeBaseIds, ['kb-B']);
  assert.equal(stateB.chatMode, 'knowledge');
  assert.equal(stateB.agentId, null);
  assert.equal(stateB.webSearchEnabled, false);

  // Unseen conversation starts clean (OFF, no overrides).
  assert.equal(stateC.enabled, false);
  assert.equal(stateC.knowledgeBaseIds, null);
  assert.equal(stateC.chatMode, null);

  // Turning off conv-B does not disturb conv-A.
  await saveModeState(credentials, { enabled: false, knowledgeBaseIds: null }, 'conv-B');
  assert.deepEqual((await loadModeState(credentials, 'conv-A')).knowledgeBaseIds, ['kb-A']);
  assert.equal((await loadModeState(credentials, 'conv-A')).enabled, true);
  assert.equal((await loadModeState(credentials, 'conv-B')).enabled, false);

  // Legacy v1 single-object record does not leak into named conversations.
  const legacyCreds = credentialStore();
  await legacyCreds.modifyRecord('weknora-visual/mode-state', () => ({
    kind: 'grant',
    payload: { enabled: true, knowledgeBaseIds: ['legacy-kb'], chatMode: 'agent', lastSaveKbId: 'legacy-save' },
  }));
  const freshConv = await loadModeState(legacyCreds, 'conv-new');
  assert.equal(freshConv.enabled, false);
  assert.equal(freshConv.knowledgeBaseIds, null);
  assert.equal(freshConv.lastSaveKbId, 'legacy-save');

  // LRU pruning keeps at most MAX_MODE_SESSIONS entries.
  const lruCreds = credentialStore();
  for (let i = 0; i < MAX_MODE_SESSIONS + 5; i++) {
    await saveModeState(lruCreds, { enabled: true, knowledgeBaseIds: [`kb-${i}`] }, `conv-${i}`);
  }
  const store = await loadModeStore(lruCreds);
  assert.equal(Object.keys(store.sessions).length, MAX_MODE_SESSIONS);
});

test('seals Markdown images inside Wiki pages via prepareWikiPageResult', async () => {
  const credentials = credentialStore();
  const wikiResult = await prepareWikiPageResult({
    knowledgeBase: { id: 'kb-one', name: 'Ops' },
    page: {
      slug: 'arch',
      title: 'Architecture',
      content: 'Overview\n![Diagram](resource://wiki-img-1)\nSee [[net]]',
      outLinks: ['net'],
      inLinks: [],
      images: [{ source: 'resource://wiki-img-1', alt: 'Diagram', locator: { kind: 'resource', handle: 'wiki-img-1', knowledgeBaseId: 'kb-one' } }],
    },
  }, credentials, 'scope');
  assert.match(wikiResult.page.content, /!\[Diagram\]\(weknora-image-1\)/);
  assert.equal(wikiResult.page.images.length, 1);
  assert.match(wikiResult.page.images[0].path, /^api\/weknora-visual\/image\?token=[\w-]+$/);
});

test('workbench download with inline=1 serves PDF with readable UTF-8 Content-Disposition', async () => {
  const connection = { admit: () => ({ ok: true }) };
  const handler = createWorkbenchHandler({
    connection,
    handlers: {
      async download() {
        return {
          bytes: new Uint8Array([0x25, 0x50, 0x44, 0x46]),
          contentType: 'application/octet-stream',
          contentDisposition: 'attachment; filename="uuid-123.pdf"',
        };
      },
      async get() { return {}; },
      async post() { return {}; },
      async del() { return {}; },
      async upload() { return {}; },
    },
  });

  const req = new Request('http://localhost/api/weknora-visual/workbench?action=download&inline=1&knowledgeId=k1&fileName=SAP%20ECC%E8%BF%90%E7%BB%B4%E6%89%8B%E5%86%8C.pdf');
  const res = await handler(req);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'application/pdf');
  const disp = res.headers.get('content-disposition') || '';
  assert.ok(disp.startsWith('inline; filename="'));
  assert.ok(disp.includes("filename*=UTF-8''SAP%20ECC%E8%BF%90%E7%BB%B4%E6%89%8B%E5%86%8C.pdf"));
});
