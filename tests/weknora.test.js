import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WeknoraError, createWeknoraClient, normalizeBaseUrl } from '../weknora.js';

const baseUrl = 'https://weknora.example/deploy/api/v1';
const apiKey = 'weknora-private-key';
const config = { baseUrl, apiKey };
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jJRoAAAAASUVORK5CYII=', 'base64');
const rows = [{ id: 'kb-one', name: 'Guide' }, { id: 'kb-two', name: 'Handbook' }];
const envelope = (data) => Response.json({ success: true, data });
const message = (response_type, fields = {}) => ({ response_type, ...fields });
const sse = (...events) => events.map((event) => `event: message\r\ndata: ${JSON.stringify(event)}\r\n\r\n`).join('');
const hasCode = (code) => (error) => error instanceof WeknoraError && error.code === code && !error.message.includes(apiKey) && !(error.detail ?? '').includes(apiKey);

function stream(source, fragmented = false) {
  const bytes = Buffer.from(source);
  const body = new ReadableStream({
    start(controller) {
      if (fragmented) {
        for (const [index] of bytes.entries()) controller.enqueue(bytes.subarray(index, index + 1));
      } else {
        controller.enqueue(bytes);
      }
      controller.close();
    },
  });
  return new Response(body, { headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });
}

function stub({ settings = {}, knowledgeBases = rows, chat, search, hybridSearch, image, session = { id: 'session-one' } } = {}) {
  const calls = [];
  const client = createWeknoraClient({ ...config, ...settings }, async (uri, init) => {
    const url = new URL(uri);
    calls.push({ url, ...init });
    if (url.pathname === '/deploy/api/v1/knowledge-bases') return envelope(knowledgeBases);
    if (url.pathname === '/deploy/api/v1/sessions') return envelope(session);
    if (url.pathname === '/deploy/api/v1/knowledge-chat/session-one' && chat) return chat();
    if (url.pathname === '/deploy/api/v1/knowledge-search' && search) return search(url, init);
    if (/^\/deploy\/api\/v1\/knowledge-bases\/[^/]+\/hybrid-search$/.test(url.pathname) && hybridSearch) {
      return hybridSearch(url, init);
    }
    return image ? image(url, init) : new Response(null, { status: 404 });
  });
  return { calls, client };
}

function pngResponse() {
  return new Response(png, { headers: { 'Content-Type': 'Image/PNG; charset=binary' } });
}

function assertAuth(call, tenant) {
  assert.equal(call.headers['X-API-Key'], apiKey);
  assert.equal(call.headers['X-Tenant-ID'], tenant);
  assert.equal(call.redirect, 'manual');
  assert.equal(call.credentials, 'omit');
}

test('normalizes the deployment prefix and rejects malformed configuration without network activity', async () => {
  assert.equal(normalizeBaseUrl(' https://weknora.example/ '), 'https://weknora.example/api/v1');
  assert.equal(normalizeBaseUrl('https://weknora.example/deploy/api/v1///'), baseUrl);
  assert.equal(normalizeBaseUrl('http://localhost:8080/reverse-proxy'), 'http://localhost:8080/reverse-proxy/api/v1');
  for (const url of ['weknora.example', 'ftp://weknora.example', 'https://user:pass@weknora.example', 'https://weknora.example?a=x', 'https://weknora.example/#x', 'https://weknora.example\\x']) {
    assert.throws(() => normalizeBaseUrl(url), hasCode('INVALID_CONFIG'));
  }
  for (const value of [{ apiKey: '' }, { apiKey: 'key\nother' }, { tenantId: '0' }, { tenantId: '18446744073709551616' }, { knowledgeBaseIds: ['../x'] }, { storageOrigins: ['http://storage.example'] }, { storageOrigins: ['https://storage.example/path'] }, { requestTimeoutMs: 0 }]) {
    assert.throws(() => createWeknoraClient({ ...config, ...value }), hasCode('INVALID_CONFIG'));
  }
  const { calls, client } = stub();
  await assert.rejects(client.ask('  '), hasCode('INVALID_QUERY'));
  assert.equal(calls.length, 0);
});

test('caches KBs, narrows requests and preserves fragmented Markdown, references and completion', async () => {
  const inline = '## 流程\n\n![图示](resource://one "Optional title")\n\n1. **Start**';
  const excerpt = 'A reference with ![Inside](resource://one)';
  const records = sse(
    message('agent_query', { done: true, id: 'request-only', assistant_message_id: 'message-one' }),
    message('references', { knowledge_references: [{
      knowledge_title: 'Guide', content: excerpt, knowledge_base_id: 'kb-one',
      image_info: JSON.stringify([{ url: 'resource://two', caption: 'Reference diagram', original_url: 'https://untrusted.example/original' }]),
    }] }),
    message('answer', { content: inline.slice(0, 17) }),
    message('answer', { content: inline.slice(17) }),
    message('answer', { done: true, data: { truncated: true } }),
  ) + ': heartbeat\r\nevent: message\r\ndata: {"response_type":"complete",\r\ndata: "done":true}\r\n\r\n';
  const { calls, client } = stub({ settings: { tenantId: 42, knowledgeBaseIds: ['kb-one', 'kb-one'] }, chat: () => stream(records, true) });
  assert.deepEqual(await client.listKnowledgeBases(), rows);
  const result = await client.ask('  Show the documented process  ');
  assert.deepEqual(result, {
    answer: inline,
    images: [{ source: 'resource://one', alt: '图示', locator: { kind: 'resource', sessionId: 'session-one', assistantMessageId: 'message-one', knowledgeBaseId: 'kb-one', handle: 'one' } }],
    references: [{
      title: 'Guide', excerpt, knowledgeBaseId: 'kb-one', knowledgeBaseName: 'Guide',
      images: [
        { source: 'resource://one', alt: 'Inside', locator: { kind: 'resource', sessionId: 'session-one', assistantMessageId: 'message-one', knowledgeBaseId: 'kb-one', handle: 'one' } },
        { source: 'resource://two', alt: 'Reference diagram', locator: { kind: 'resource', sessionId: 'session-one', assistantMessageId: 'message-one', knowledgeBaseId: 'kb-one', handle: 'two' } },
      ],
    }],
    knowledgeBases: [{ id: 'kb-one', name: 'Guide' }],
    assistantMessageId: 'message-one', noMatch: false, truncated: true,
  });
  // Cached KB list skips the second GET /knowledge-bases call.
  assert.deepEqual(calls.map(({ method, url }) => [method, url.pathname]), [
    ['GET', '/deploy/api/v1/knowledge-bases'],
    ['POST', '/deploy/api/v1/sessions'], ['POST', '/deploy/api/v1/knowledge-chat/session-one'],
  ]);
  calls.forEach((call) => assertAuth(call, '42'));
  assert.equal(calls[2].url.searchParams.get('resource_urls'), 'handle');
  assert.equal(calls[2].headers.Accept, 'text/event-stream');
  assert.deepEqual(JSON.parse(calls[2].body), {
    query: 'Show the documented process', knowledge_base_ids: ['kb-one'], disable_title: true, channel: 'api',
  });
});

test('supports targeting knowledge bases by name or ID and pure retrieval with fallback', async () => {
  const { calls, client } = stub({
    search: () => envelope([
      { knowledge_title: 'Runbook', content: 'See ![Diagram](resource://img-1)', knowledge_base_id: 'kb-two', score: 0.92 },
    ]),
  });
  const res = await client.search('sap ecc', undefined, { knowledgeBaseIds: ['Handbook'], matchCount: 5 });
  assert.equal(res.results.length, 1);
  assert.equal(res.results[0].knowledgeBaseName, 'Handbook');
  assert.equal(res.results[0].images[0].locator.knowledgeBaseId, 'kb-two');
  assert.deepEqual(JSON.parse(calls[1].body), {
    query: 'sap ecc', knowledge_base_ids: ['kb-two'], match_count: 5,
  });

  // Fallback to per-KB hybrid-search when knowledge-search returns 404 or 400.
  const fallback = stub({
    search: () => new Response(JSON.stringify({ message: 'embedding mismatch' }), { status: 400 }),
    hybridSearch: (url) => {
      const kbId = url.pathname.split('/')[5];
      return envelope([{ knowledge_title: `Doc ${kbId}`, content: `Hit in ${kbId}`, score: kbId === 'kb-two' ? 0.95 : 0.7 }]);
    },
  });
  const fbRes = await fallback.client.search('ss4 route');
  assert.equal(fbRes.results.length, 2);
  assert.equal(fbRes.results[0].knowledgeBaseId, 'kb-two');
  assert.equal(fbRes.results[1].knowledgeBaseId, 'kb-one');
});

test('checks connectivity with forced KB refresh and latency', async () => {
  const { calls, client } = stub();
  await client.listKnowledgeBases();
  const status = await client.checkConnection();
  assert.equal(status.ok, true);
  assert.equal(status.knowledgeBases.length, 2);
  assert.equal(typeof status.latencyMs, 'number');
  assert.equal(calls.length, 2);
});

test('fails closed for unauthorized, empty, or malformed KB hydration', async () => {
  for (const [settings, knowledgeBases, code] of [
    [{ knowledgeBaseIds: ['kb-one', 'kb-unavailable'] }, rows, 'UNAUTHORIZED_KNOWLEDGE_BASE'],
    [{}, [], 'NO_KNOWLEDGE_BASES'],
    [{}, { unexpected: rows }, 'INVALID_RESPONSE'],
  ]) {
    const { calls, client } = stub({ settings, knowledgeBases });
    await assert.rejects(client.ask('Question'), hasCode(code));
    assert.deepEqual(calls.map(({ url }) => url.pathname), ['/deploy/api/v1/knowledge-bases']);
  }
  const { calls, client } = stub({ session: { id: '../unexpected' } });
  await assert.rejects(client.ask('Question'), hasCode('INVALID_RESPONSE'));
  assert.equal(calls.length, 2);
});

test('handles completion, graceful answer.done fallback, and sanitizes SSE errors with detail', async () => {
  const current = message('agent_query', { assistant_message_id: 'message-one', done: true });
  const partial = message('answer', { content: `Partial answer ${apiKey}` });
  const done = message('answer', { done: true });

  // Incomplete without done event still fails closed.
  for (const [text, code] of [
    [sse(current, partial), 'INCOMPLETE_STREAM'],
    [sse(current, partial) + `data: {"response_type":"complete","content":"${apiKey}"}`, 'INCOMPLETE_STREAM'],
    [sse(current, done, message('error', { content: `model error ${apiKey}` })), 'CHAT_ERROR'],
    [`data: invalid ${apiKey}\n\n`, 'INVALID_RESPONSE'],
  ]) {
    const { client } = stub({ chat: () => stream(text) });
    await assert.rejects(client.ask('Question'), hasCode(code));
  }

  // Error detail is preserved but apiKey is redacted.
  const errStub = stub({ chat: () => stream(sse(message('error', { content: `Upstream error with ${apiKey}` }))) });
  await assert.rejects(errStub.client.ask('Question'), (error) => {
    assert.equal(error.code, 'CHAT_ERROR');
    assert.match(error.detail, /Upstream error with \[redacted\]/);
    return true;
  });

  // Stream closing right after answer.done with text gracefully preserves the answer.
  const graceful = stub({ chat: () => stream(sse(current, message('answer', { content: 'Done answer' }), done)) });
  const gracefulRes = await graceful.client.ask('Question');
  assert.equal(gracefulRes.answer, 'Done answer');

  const { client, calls } = stub({ chat: () => stream(sse(message('answer', { content: 'No match.', data: { is_fallback: true } }), done)) });
  assert.deepEqual(await client.ask('Question'), {
    answer: 'No match.', references: [], images: [], assistantMessageId: undefined, noMatch: true, truncated: false,
    knowledgeBases: [{ id: 'kb-one', name: 'Guide' }, { id: 'kb-two', name: 'Handbook' }],
  });
  assert.deepEqual(JSON.parse(calls[2].body).knowledge_base_ids, ['kb-one', 'kb-two']);
});

test('sanitizes HTTP and transport failures and honors cancellation, total timeout and idle timeout', async () => {
  const http = createWeknoraClient(config, async () => new Response(apiKey, { status: 403 }));
  await assert.rejects(http.listKnowledgeBases(), (error) => hasCode('HTTP_ERROR')(error) && error.status === 403);
  const network = createWeknoraClient(config, async () => { throw new Error(apiKey); });
  await assert.rejects(network.listKnowledgeBases(), hasCode('NETWORK_ERROR'));

  const timed = stub({ settings: { chatTimeoutMs: 15 }, chat: () => new Response(new ReadableStream(), { headers: { 'Content-Type': 'text/event-stream' } }) });
  await assert.rejects(timed.client.ask('Question'), hasCode('TIMEOUT'));
  assert.equal(timed.calls.at(-1).signal.aborted, true);

  const idleTimed = stub({
    settings: { chatTimeoutMs: 5_000, streamIdleTimeoutMs: 25 },
    chat: () => new Response(new ReadableStream(), { headers: { 'Content-Type': 'text/event-stream' } }),
  });
  await assert.rejects(idleTimed.client.ask('Question'), hasCode('TIMEOUT'));

  const controller = new AbortController();
  const cancelled = stub({ chat: () => {
    queueMicrotask(() => controller.abort(new Error(apiKey)));
    return new Response(new ReadableStream(), { headers: { 'Content-Type': 'text/event-stream' } });
  } });
  await assert.rejects(cancelled.client.ask('Question', controller.signal), hasCode('CANCELLED'));
  assert.equal(cancelled.calls.at(-1).signal.aborted, true);
  const ignored = stub();
  await assert.rejects(ignored.client.listKnowledgeBases(controller.signal), hasCode('CANCELLED'));
  assert.equal(ignored.calls.length, 0);
});

const locator = {
  kind: 'resource', sessionId: 'session-one', assistantMessageId: 'message-one',
  knowledgeBaseId: 'kb-one', handle: 'some_image-1',
};

test('fetches resources through chat authorization and scopes legacy fallback to the known KB', async () => {
  const messagePath = '/deploy/api/v1/sessions/session-one/messages/message-one/files';
  const kbPath = '/deploy/api/v1/knowledge-bases/kb-one/files';
  const current = stub({ settings: { tenantId: '12' }, image: () => pngResponse() });
  assert.deepEqual(await current.client.fetchImage(locator), { bytes: png, mimeType: 'image/png' });
  assert.equal(current.calls[0].url.pathname, messagePath);
  assert.equal(current.calls[0].url.searchParams.get('file_path'), 'resource://some_image-1');
  assertAuth(current.calls[0], '12');

  const older = stub({ image: (url) => url.pathname === kbPath ? pngResponse() : new Response(null, { status: 404 }) });
  await older.client.fetchImage(locator);
  assert.deepEqual(older.calls.map(({ url }) => url.pathname), [messagePath, kbPath]);

  const denied = stub({ image: () => new Response(apiKey, { status: 403 }) });
  await assert.rejects(denied.client.fetchImage(locator), (error) => hasCode('HTTP_ERROR')(error) && error.status === 403);
  await assert.rejects(denied.client.fetchImage({ ...locator, knowledgeBaseId: undefined }), hasCode('HTTP_ERROR'));
  assert.deepEqual(denied.calls.map(({ url }) => url.pathname), [messagePath, kbPath, messagePath]);

  const outsideScope = stub({ settings: { knowledgeBaseIds: ['kb-two'] } });
  await assert.rejects(outsideScope.client.fetchImage({ ...locator, assistantMessageId: undefined }), hasCode('INVALID_IMAGE'));
  await assert.rejects(outsideScope.client.fetchImage({ ...locator, handle: '../../bad' }), hasCode('INVALID_IMAGE'));
  assert.equal(outsideScope.calls.length, 0);
});

test('keeps unresolvable legacy or out-of-scope images local to individual descriptors', async () => {
  const answer = '![Unbound](resource://unbound) ![Known](resource://known) ![Foreign](resource://foreign)';
  const { client } = stub({ settings: { knowledgeBaseIds: ['kb-one'] }, chat: () => stream(sse(
    message('references', { knowledge_references: [
      { content: 'Legacy:', image_info: [{ url: 'resource://known', caption: 'Known' }], knowledge_base_id: 'kb-one' },
      { content: 'Foreign:', image_info: [{ url: 'resource://foreign', caption: 'Foreign' }], knowledge_base_id: 'kb-two' },
    ] }), message('answer', { content: answer, done: true }),
  )) });
  const result = await client.ask('Question');
  assert.equal(result.answer, answer);
  assert.deepEqual(result.images.map(({ locator }) => locator), [
    null, { kind: 'resource', handle: 'known', sessionId: 'session-one', knowledgeBaseId: 'kb-one' }, null,
  ]);
});

test('validates public media origins and paths, omits credentials and rejects redirects', async () => {
  const { calls, client } = stub({ settings: { tenantId: 42, storageOrigins: ['https://storage.example:444'] }, image: pngResponse });
  for (const url of ['/r/signed-token_123', 'https://weknora.example/deploy/r/signed', 'https://storage.example:444/picture?q=signature']) {
    assert.deepEqual(await client.fetchImage({ kind: 'public', url }), { bytes: png, mimeType: 'image/png' });
  }
  for (const url of ['https://weknora.example/admin.png', 'https://weknora.example/files?file_path=x', '/r/%2Fbad', '//storage.example:444/png', 'http://storage.example:444/png', 'https://storage.example/png', 'https://storage.example:444.evil/png', 'https://creds@storage.example:444/png', 'https://other.example/png', 'file:///tmp/image.png']) {
    await assert.rejects(client.fetchImage({ kind: 'public', url }), hasCode('INVALID_IMAGE'));
  }
  assert.equal(calls.length, 3);
  for (const call of calls) {
    assert.equal(call.headers['X-API-Key'], undefined);
    assert.equal(call.headers['X-Tenant-ID'], undefined);
    assert.equal(call.redirect, 'manual');
    assert.equal(call.credentials, 'omit');
  }
  for (const imageLocator of [locator, { kind: 'public', url: '/r/signed' }]) {
    const redirect = stub({ image: () => new Response(null, { status: 302, headers: { Location: `https://untrusted.example/${apiKey}` } }) });
    await assert.rejects(redirect.client.fetchImage(imageLocator), (error) => hasCode('HTTP_ERROR')(error) && error.status === 302);
    assert.equal(redirect.calls.length, 1);
  }
});

test('rejects non-raster MIME and enforces both declared and streamed image limits', async () => {
  for (const [response, code] of [
    [() => new Response('<svg/>', { headers: { 'Content-Type': 'image/svg+xml' } }), 'UNSUPPORTED_IMAGE'],
    [() => new Response(png, { headers: { 'Content-Type': 'image/png', 'Content-Length': '8388609' } }), 'IMAGE_TOO_LARGE'],
    [() => new Response(new ReadableStream({ start(controller) {
      controller.enqueue(new Uint8Array(8 * 1024 * 1024));
      controller.enqueue(new Uint8Array(1));
      controller.close();
    } }), { headers: { 'Content-Type': 'image/png' } }), 'IMAGE_TOO_LARGE'],
  ]) {
    const { client } = stub({ image: response });
    await assert.rejects(client.fetchImage(locator), hasCode(code));
  }
});
