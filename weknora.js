import { Buffer } from 'node:buffer';

const API_SUFFIX = '/api/v1';
const MAX_JSON_BYTES = 4 * 1024 * 1024;
const MAX_STREAM_BYTES = 16 * 1024 * 1024;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const DEFAULT_KB_CACHE_TTL_MS = 60_000;
const IMAGE_HANDLE = /^resource:\/\/([A-Za-z0-9_-]{1,256})$/;
const PATH_ID = /^[A-Za-z0-9_-]{1,256}$/;
const RASTER_MIME = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif']);
const FALLBACK_STATUSES = new Set([403, 404, 405, 501]);
const SEARCH_FALLBACK_STATUSES = new Set([400, 404, 405, 501]);

export class WeknoraError extends Error {
  constructor(code, message, status, detail) {
    super(message);
    this.name = 'WeknoraError';
    this.code = code;
    if (status !== undefined) this.status = status;
    if (detail !== undefined) this.detail = detail;
  }
}

function invalidConfig(field) {
  return new WeknoraError('INVALID_CONFIG', `Invalid WeKnora ${field}.`);
}

function invalidResponse() {
  return new WeknoraError('INVALID_RESPONSE', 'WeKnora returned an invalid response.');
}

function invalidImage() {
  return new WeknoraError('INVALID_IMAGE', 'WeKnora image location is unavailable or unsupported.');
}

function sanitizeDetail(text, secret) {
  if (typeof text !== 'string') return undefined;
  let cleaned = text.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return undefined;
  if (secret && cleaned.includes(secret)) cleaned = cleaned.replaceAll(secret, '[redacted]');
  return cleaned.length > 300 ? `${cleaned.slice(0, 300)}…` : cleaned;
}

export function normalizeBaseUrl(value) {
  if (typeof value !== 'string') throw invalidConfig('base URL');
  const input = value.trim();
  let url;
  try {
    if (!/^https?:\/\//i.test(input) || /[\\?#\s\x00-\x1f\x7f]/.test(input)) throw invalidConfig('base URL');
    url = new URL(input);
  } catch {
    throw invalidConfig('base URL');
  }
  if (url.username || url.password || /^https?:\/\/[^/]*@/i.test(input)) throw invalidConfig('base URL');
  const path = url.pathname.replace(/\/+$/, '');
  return `${url.origin}${path.endsWith(API_SUFFIX) ? path : path + API_SUFFIX}`;
}

function parseStorageOrigins(values) {
  if (!Array.isArray(values)) throw invalidConfig('storage origins');
  return new Set(values.map((value) => {
    if (typeof value !== 'string' || !/^https:\/\/[^/?#@\\\s]+\/?$/i.test(value.trim())) {
      throw invalidConfig('storage origin');
    }
    try {
      return new URL(value.trim()).origin;
    } catch {
      throw invalidConfig('storage origin');
    }
  }));
}

function validateTenantId(value) {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string' && !Number.isSafeInteger(value)) throw invalidConfig('tenant ID');
  const tenant = String(value).trim();
  if (!/^\d{1,20}$/.test(tenant) || BigInt(tenant) === 0n || BigInt(tenant) > 18446744073709551615n) {
    throw invalidConfig('tenant ID');
  }
  return tenant;
}

function validateTimeout(value) {
  if (!Number.isSafeInteger(value) || value < 1 || value > 2147483647) throw invalidConfig('timeout');
  return value;
}

async function withDeadline(signal, milliseconds, operation) {
  if (signal?.aborted) throw new WeknoraError('CANCELLED', 'WeKnora request was cancelled.');
  const controller = new AbortController();
  let abort;
  const interrupted = new Promise((_, reject) => {
    abort = (code, message) => {
      reject(new WeknoraError(code, message));
      controller.abort();
    };
  });
  const onAbort = () => abort('CANCELLED', 'WeKnora request was cancelled.');
  signal?.addEventListener('abort', onAbort, { once: true });
  const timer = setTimeout(() => abort('TIMEOUT', 'WeKnora request timed out.'), milliseconds);
  try {
    return await Promise.race([interrupted, operation(controller.signal)]);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

function ignoreCancellation(reader) {
  // Undici or the stream's source can reject cancellation after an abort.
  void reader.cancel().catch(() => {});
}

async function consumeBody(response, limit, onChunk, limitError, signal, idleTimeoutMs) {
  if (!response.body) throw invalidResponse();
  const reader = response.body.getReader();
  let idleTimer;
  let idleReject;
  let idleTimedOut = false;
  const resetIdle = () => {
    if (!idleTimeoutMs) return;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      idleTimedOut = true;
      idleReject?.(new WeknoraError('TIMEOUT', 'WeKnora stream timed out while waiting for data.'));
      ignoreCancellation(reader);
    }, idleTimeoutMs);
  };
  const onAbort = () => ignoreCancellation(reader);
  signal.addEventListener('abort', onAbort, { once: true });
  let total = 0;
  let ended = false;
  try {
    while (!signal.aborted) {
      let chunk;
      try {
        if (idleTimeoutMs) {
          const idlePromise = new Promise((_, reject) => { idleReject = reject; });
          resetIdle();
          chunk = await Promise.race([reader.read(), idlePromise]);
        } else {
          chunk = await reader.read();
        }
      } catch (error) {
        if (error instanceof WeknoraError) throw error;
        throw new WeknoraError('NETWORK_ERROR', 'WeKnora response was interrupted.');
      } finally {
        clearTimeout(idleTimer);
        idleReject = undefined;
      }
      if (idleTimedOut) throw new WeknoraError('TIMEOUT', 'WeKnora stream timed out while waiting for data.');
      if (chunk.done) {
        ended = true;
        break;
      }
      total += chunk.value.byteLength;
      if (total > limit) throw limitError();
      if (onChunk(chunk.value) === false) break;
    }
  } finally {
    clearTimeout(idleTimer);
    signal.removeEventListener('abort', onAbort);
    if (!ended) ignoreCancellation(reader);
    reader.releaseLock();
  }
}

async function collectBytes(response, limit, limitError, signal) {
  if (Number(response.headers.get('content-length')) > limit) {
    if (response.body) ignoreCancellation(response.body);
    throw limitError();
  }
  const buffers = [];
  await consumeBody(response, limit, (bytes) => buffers.push(Buffer.from(bytes)), limitError, signal);
  return Buffer.concat(buffers);
}

const imageTooLarge = () => new WeknoraError('IMAGE_TOO_LARGE', 'WeKnora image exceeds the size limit.');

// Preserve Markdown verbatim. The match is used solely to describe inline images.
export function markdownImages(markdown) {
  const pattern = /(?<!\\)!\[((?:\\.|[^\]\\])*)\]\(\s*(?:<([^<>\r\n]+)>|((?:\\.|\([^()\s]*\)|[^()\s\\])+))(?:\s+(?:"[^"\r\n]*"|'[^'\r\n]*'|\([^()\r\n]*\)))?\s*\)/g;
  return Array.from(markdown.matchAll(pattern), ([, alt, angled, bare]) => ({ source: angled ?? bare, alt }));
}

function referenceImageRows(value) {
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];
  return value.flatMap((image) => {
    if (typeof image?.url !== 'string' || !image.url) return [];
    const caption = typeof image.caption === 'string' ? image.caption.trim() : '';
    const ocr = typeof image.ocr_text === 'string' ? image.ocr_text.replace(/\s+/g, ' ').trim().slice(0, 80) : '';
    return [{ source: image.url, alt: caption || ocr }];
  });
}

function isFilenameLikeAlt(alt) {
  const s = typeof alt === 'string' ? alt.trim() : '';
  if (!s) return true;
  return /^(?:[^\s/\\]+\.(?:png|jpe?g|gif|webp|bmp|svg|avif)|image(?:[_-]?\d+)?)$/iu.test(s);
}

function distinctImages(images) {
  const unique = new Map();
  for (const image of images) {
    const prev = unique.get(image.source);
    if (!prev) {
      unique.set(image.source, image);
      continue;
    }
    const prevAlt = typeof prev.alt === 'string' ? prev.alt.trim() : '';
    const nextAlt = typeof image.alt === 'string' ? image.alt.trim() : '';
    if (!nextAlt) continue;
    if (!prevAlt || (isFilenameLikeAlt(prevAlt) && !isFilenameLikeAlt(nextAlt))) {
      unique.set(image.source, image);
    }
  }
  return [...unique.values()];
}

async function readChat(response, signal, { idleTimeoutMs, secret } = {}) {
  if (response.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() !== 'text/event-stream') {
    if (response.body) ignoreCancellation(response.body);
    throw invalidResponse();
  }

  const decoder = new TextDecoder();
  const answerParts = [];
  let references = [];
  let assistantMessageId;
  let complete = false;
  let legacyDone = false;
  let noMatch = false;
  let truncated = false;
  let buffer = '';
  let scanned = 0;
  let dataLines = [];
  let eventType = '';

  function dispatch() {
    const data = dataLines.join('\n');
    const sseType = eventType;
    dataLines = [];
    eventType = '';
    if (!data) return;

    let event;
    try {
      event = JSON.parse(data);
    } catch {
      throw invalidResponse();
    }
    if (!event || typeof event !== 'object' || Array.isArray(event)) throw invalidResponse();
    const type = event.response_type ?? sseType;
    if (type === 'error' || type === 'stop') {
      const detail = sanitizeDetail(
        event.error ?? event.message ?? event.data?.error ?? event.data?.message ?? event.content,
        secret,
      );
      throw new WeknoraError('CHAT_ERROR', 'WeKnora reported that the chat did not complete.', undefined, detail);
    }
    const messageId = event.assistant_message_id ?? event.data?.assistant_message_id;
    if (typeof messageId === 'string' && PATH_ID.test(messageId)) assistantMessageId = messageId;
    truncated ||= event.truncated === true || event.data?.truncated === true;
    noMatch ||= type === 'no_match' || event.no_match === true || event.data?.no_match === true || event.data?.is_fallback === true;
    if (type === 'answer') {
      if (typeof event.content === 'string' && event.content) answerParts.push(event.content);
      legacyDone ||= event.done === true;
    }
    if (type === 'references' || type === 'complete') {
      const rows = event.knowledge_references ?? event.data?.references;
      if (Array.isArray(rows)) references = rows;
    }
    if (type === 'complete') {
      if (!answerParts.length && typeof event.data?.final_content === 'string') answerParts.push(event.data.final_content);
      complete = true;
    }
  }

  function processLine(line) {
    if (line === '') dispatch();
    else if (line.startsWith('data:')) dataLines.push(line.slice(5).replace(/^ /, ''));
    else if (line.startsWith('event:')) eventType = line.slice(6).replace(/^ /, '');
  }

  function consumeText(text, eof = false) {
    buffer += text;
    let start = 0;
    let i = scanned;
    for (; i < buffer.length && !complete; i++) {
      const ch = buffer[i];
      if (ch !== '\r' && ch !== '\n') continue;
      if (ch === '\r' && i + 1 === buffer.length && !eof) break;
      const line = buffer.slice(start, i);
      if (ch === '\r' && buffer[i + 1] === '\n') i++;
      start = i + 1;
      processLine(line);
    }
    buffer = buffer.slice(start);
    scanned = i - start;
    if (eof && !complete) {
      if (buffer) {
        const trailing = buffer;
        buffer = '';
        scanned = 0;
        processLine(trailing);
      }
      if (dataLines.length && legacyDone) {
        // Incomplete trailing frame without blank line separator: only dispatch if complete JSON.
        try {
          JSON.parse(dataLines.join('\n'));
          dispatch();
        } catch {
          // Leave as incomplete stream below.
        }
      }
    }
    return !complete;
  }

  await consumeBody(
    response,
    MAX_STREAM_BYTES,
    (bytes) => consumeText(decoder.decode(bytes, { stream: true })),
    invalidResponse,
    signal,
    idleTimeoutMs,
  );
  if (!complete) consumeText(decoder.decode(), true);
  // Current WeKnora sends answer.done before writing the final message and emits
  // complete after persistence. Older streams have only the answer.done event.
  // If a proxy closed right after answer.done when text is already present, gracefully
  // accept the answer instead of discarding it, unless there is unparsed trailing data.
  const hasAnswerDone = legacyDone && !buffer && !dataLines.length && (answerParts.length > 0 || !assistantMessageId);
  if (!complete && !hasAnswerDone) {
    throw new WeknoraError('INCOMPLETE_STREAM', 'WeKnora chat ended before its completion event.');
  }
  return { answer: answerParts.join(''), references, assistantMessageId, noMatch, truncated };
}

function extractListRows(data, keys = ['items', 'list', 'data']) {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') {
    for (const key of keys) {
      if (Array.isArray(data[key])) return data[key];
    }
  }
  return null;
}

function extractSearchRows(data) {
  return extractListRows(data, ['results', 'chunks', 'data', 'items']);
}

function normalizeHttpUrl(value) {
  if (typeof value !== 'string') throw new WeknoraError('INVALID_QUERY', 'Enter a valid HTTP or HTTPS URL.');
  const trimmed = value.trim();
  if (!/^https?:\/\//i.test(trimmed) || /[\s\x00-\x1f\x7f]/.test(trimmed)) {
    throw new WeknoraError('INVALID_QUERY', 'Enter a valid HTTP or HTTPS URL.');
  }
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new WeknoraError('INVALID_QUERY', 'Enter a valid HTTP or HTTPS URL.');
  }
  if (parsed.username || parsed.password) {
    throw new WeknoraError('INVALID_QUERY', 'URL must not contain embedded credentials.');
  }
  return parsed.href;
}

export function createWeknoraClient({
  baseUrl, apiKey, tenantId, knowledgeBaseIds = [], storageOrigins = [],
  requestTimeoutMs = 15_000, chatTimeoutMs = 120_000, streamIdleTimeoutMs,
  kbCacheTtlMs = DEFAULT_KB_CACHE_TTL_MS,
} = {}, fetchImpl = globalThis.fetch) {
  const api = normalizeBaseUrl(baseUrl);
  if (typeof apiKey !== 'string' || !/^[!-~]+$/.test(apiKey.trim())) throw invalidConfig('API key');
  const key = apiKey.trim();
  const tenant = validateTenantId(tenantId);
  if (!Array.isArray(knowledgeBaseIds) || !knowledgeBaseIds.every((id) => typeof id === 'string' && PATH_ID.test(id))) {
    throw invalidConfig('knowledge base IDs');
  }
  const configuredIds = [...new Set(knowledgeBaseIds)];
  const storage = parseStorageOrigins(storageOrigins);
  const base = new URL(api);
  const deploymentPath = base.pathname.slice(0, -API_SUFFIX.length);
  validateTimeout(requestTimeoutMs);
  validateTimeout(chatTimeoutMs);
  if (streamIdleTimeoutMs !== undefined) validateTimeout(streamIdleTimeoutMs);
  if (typeof fetchImpl !== 'function') throw invalidConfig('HTTP client');

  let kbCache = null;

  async function request(url, { method = 'GET', body, signal, accept = 'application/json', auth = true }) {
    const headers = { Accept: accept };
    if (auth) {
      headers['X-API-Key'] = key;
      if (tenant) headers['X-Tenant-ID'] = tenant;
    }
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    let response;
    try {
      response = await fetchImpl(url, {
        method, headers, body: body === undefined ? undefined : JSON.stringify(body),
        signal, redirect: 'manual', credentials: 'omit',
      });
    } catch {
      throw new WeknoraError('NETWORK_ERROR', 'Could not connect to WeKnora.');
    }
    if (!response.ok || response.redirected) {
      let detail;
      try {
        if (response.body) {
          const text = await response.text().catch(() => '');
          try {
            const parsed = JSON.parse(text);
            detail = sanitizeDetail(parsed?.error?.message ?? parsed?.message ?? parsed?.error, key);
          } catch {
            detail = undefined;
          }
        }
      } catch {
        // ignore body read errors on failure
      }
      const status = Number.isInteger(response.status) && response.status >= 100 && response.status < 600
        ? response.status : undefined;
      throw new WeknoraError(
        'HTTP_ERROR',
        status ? `WeKnora returned HTTP ${status}.` : 'WeKnora rejected the request.',
        status,
        detail,
      );
    }
    return response;
  }

  async function json(path, options, signal) {
    return withDeadline(signal, requestTimeoutMs, async (deadline) => {
      const response = await request(`${api}${path}`, { ...options, signal: deadline });
      const bytes = await collectBytes(response, MAX_JSON_BYTES, invalidResponse, deadline);
      let value;
      try {
        value = JSON.parse(bytes.toString('utf8'));
      } catch {
        throw invalidResponse();
      }
      if (value?.success !== true || !Object.hasOwn(value, 'data')) throw invalidResponse();
      return value.data;
    });
  }

  async function listKnowledgeBases(signal, { force = false } = {}) {
    if (!force && kbCache && kbCacheTtlMs > 0 && Date.now() < kbCache.expiresAt) {
      return kbCache.data;
    }
    const data = await json('/knowledge-bases', {}, signal);
    if (!Array.isArray(data) || !data.every((row) => typeof row?.id === 'string' && PATH_ID.test(row.id))) {
      throw invalidResponse();
    }
    if (kbCacheTtlMs > 0) {
      kbCache = { data, expiresAt: Date.now() + kbCacheTtlMs };
    }
    return data;
  }

  async function resolveSelectedKbs(signal, requestedTargets) {
    const allKbs = await listKnowledgeBases(signal);
    const byId = new Map(allKbs.map((row) => [row.id, row]));
    if (!configuredIds.every((id) => byId.has(id))) {
      throw new WeknoraError('UNAUTHORIZED_KNOWLEDGE_BASE', 'The WeKnora credential cannot access every configured knowledge base.');
    }
    const basePool = configuredIds.length ? configuredIds.map((id) => byId.get(id)) : allKbs;
    if (!basePool.length) {
      throw new WeknoraError('NO_KNOWLEDGE_BASES', 'The WeKnora credential has no accessible knowledge bases.');
    }
    if (!requestedTargets || requestedTargets.length === 0) {
      return { selectedIds: basePool.map((row) => row.id), byId };
    }
    const poolById = new Map(basePool.map((row) => [row.id, row]));
    const resolved = [];
    for (const rawTarget of requestedTargets) {
      const target = typeof rawTarget === 'string' ? rawTarget.trim() : '';
      if (!target) continue;
      if (poolById.has(target)) {
        resolved.push(target);
        continue;
      }
      const lower = target.toLowerCase();
      const matched = basePool.find((row) => typeof row.name === 'string' && row.name.trim().toLowerCase() === lower)
        ?? basePool.find((row) => typeof row.name === 'string' && row.name.toLowerCase().includes(lower));
      if (!matched) {
        throw new WeknoraError('UNAUTHORIZED_KNOWLEDGE_BASE', `Knowledge base "${target}" was not found or is not accessible.`);
      }
      resolved.push(matched.id);
    }
    const uniqueIds = [...new Set(resolved)];
    if (!uniqueIds.length) {
      throw new WeknoraError('NO_KNOWLEDGE_BASES', 'No knowledge bases selected.');
    }
    return { selectedIds: uniqueIds, byId };
  }

  function publicUrl(source) {
    if (typeof source !== 'string' || source.length > 8192 || /[\\\s\x00-\x1f\x7f#]/.test(source)) return undefined;
    if (!/^https?:\/\//i.test(source) && (!source.startsWith('/') || source.startsWith('//'))) return undefined;
    if (/^https?:\/\/[^/]*@/i.test(source)) return undefined;
    let url;
    try {
      url = new URL(source, base.origin);
    } catch {
      return undefined;
    }
    if (url.username || url.password) return undefined;
    if (url.origin === base.origin) {
      for (const prefix of new Set(['', deploymentPath])) {
        const path = url.pathname.slice(prefix.length);
        if (!url.pathname.startsWith(prefix)) continue;
        if (/^\/r\/[A-Za-z0-9_-]{1,4096}$/.test(path) && !url.search) return url.href;
        if (path === `${API_SUFFIX}/files/presigned` && url.search) return url.href;
      }
      return undefined;
    }
    if (url.protocol === 'https:' && storage.has(url.origin)) return url.href;
    return undefined;
  }

  function describeImage(image, sessionId, assistantMessageId, knowledgeBaseId) {
    const handle = IMAGE_HANDLE.exec(image.source)?.[1];
    if (handle && (assistantMessageId || knowledgeBaseId)) {
      const locator = { kind: 'resource', handle };
      if (sessionId) locator.sessionId = sessionId;
      if (assistantMessageId) locator.assistantMessageId = assistantMessageId;
      if (knowledgeBaseId) locator.knowledgeBaseId = knowledgeBaseId;
      return { ...image, locator };
    }
    const url = publicUrl(image.source);
    return { ...image, locator: url ? { kind: 'public', url } : null };
  }

  async function listAgents(signal) {
    const data = await json('/agents', {}, signal);
    const rows = extractListRows(data, ['agents', 'items', 'list', 'data']);
    if (!rows) throw invalidResponse();
    return rows
      .filter((row) => row && typeof row === 'object' && typeof row.id === 'string' && row.id.trim())
      .map((row) => ({
        id: row.id.trim(),
        name: typeof row.name === 'string' && row.name.trim() ? row.name.trim() : row.id.trim(),
        description: typeof row.description === 'string' ? row.description.trim() : '',
        isBuiltin: Boolean(row.is_builtin ?? row.isBuiltin),
      }));
  }

  async function listTags(kbId, signal) {
    if (typeof kbId !== 'string' || !PATH_ID.test(kbId)) throw invalidConfig('knowledge base ID');
    const data = await json(`/knowledge-bases/${kbId}/tags`, {}, signal);
    const rows = extractListRows(data, ['tags', 'items', 'list', 'data']);
    if (!rows) return [];
    return rows
      .filter((row) => row && typeof row === 'object' && typeof row.id === 'string' && row.id.trim())
      .map((row) => ({
        id: row.id.trim(),
        name: typeof row.name === 'string' && row.name.trim() ? row.name.trim() : row.id.trim(),
        knowledgeBaseId: kbId,
      }));
  }

  async function resolveTagIds(selectedIds, requestedTags, signal) {
    if (!Array.isArray(requestedTags) || requestedTags.length === 0) return undefined;
    const cleaned = [...new Set(requestedTags.map((t) => (typeof t === 'string' ? t.trim() : '')).filter(Boolean))];
    if (!cleaned.length) return undefined;

    const allTags = [];
    await Promise.all(selectedIds.map(async (kbId) => {
      try {
        const rows = await listTags(kbId, signal);
        allTags.push(...rows);
      } catch (error) {
        if (!(error instanceof WeknoraError) || !FALLBACK_STATUSES.has(error.status)) {
          // Ignore non-fatal tag listing failures so direct tag IDs still work.
        }
      }
    }));

    const byId = new Map(allTags.map((row) => [row.id, row]));
    const resolved = [];
    for (const target of cleaned) {
      if (byId.has(target)) {
        resolved.push(target);
        continue;
      }
      const lower = target.toLowerCase();
      const matched = allTags.find((row) => row.name.toLowerCase() === lower)
        ?? allTags.find((row) => row.name.toLowerCase().includes(lower));
      if (matched) {
        resolved.push(matched.id);
      } else if (PATH_ID.test(target)) {
        resolved.push(target);
      }
    }
    const unique = [...new Set(resolved)];
    return unique.length ? unique : undefined;
  }

  async function createSession(signal) {
    const session = await json('/sessions', { method: 'POST', body: {} }, signal);
    if (typeof session?.id !== 'string' || !PATH_ID.test(session.id)) throw invalidResponse();
    return session.id;
  }

  async function ask(query, signal, options = {}) {
    if (typeof query !== 'string' || !query.trim()) throw new WeknoraError('INVALID_QUERY', 'Enter a WeKnora question.');
    const { selectedIds, byId } = await resolveSelectedKbs(signal, options.knowledgeBaseIds);
    const selected = new Set(selectedIds);
    const resolvedTagIds = await resolveTagIds(selectedIds, options.tagIds, signal);
    const agentId = typeof options.agentId === 'string' && options.agentId.trim() ? options.agentId.trim() : undefined;
    const mode = options.mode === 'agent' || (options.mode !== 'knowledge' && Boolean(agentId)) ? 'agent' : 'knowledge';
    const webSearchEnabled = options.webSearchEnabled === true;
    const requestedSessionId = typeof options.sessionId === 'string' && PATH_ID.test(options.sessionId)
      ? options.sessionId
      : undefined;

    const buildBody = () => ({
      query: query.trim(),
      knowledge_base_ids: selectedIds,
      disable_title: true,
      channel: 'api',
      ...(resolvedTagIds ? { tag_ids: resolvedTagIds } : {}),
      ...(mode === 'agent' && agentId ? { agent_id: agentId } : {}),
      ...(webSearchEnabled ? { web_search_enabled: true } : {}),
    });

    const endpointFor = (sid) => (mode === 'agent'
      ? `${api}/agent-chat/${sid}?resource_urls=handle`
      : `${api}/knowledge-chat/${sid}?resource_urls=handle`);

    const runChat = (sid) => withDeadline(signal, chatTimeoutMs, async (deadline) => {
      const response = await request(endpointFor(sid), {
        method: 'POST', signal: deadline, accept: 'text/event-stream',
        body: buildBody(),
      });
      return readChat(response, deadline, { idleTimeoutMs: streamIdleTimeoutMs, secret: key });
    });

    let sessionId = requestedSessionId ?? await createSession(signal);
    let result;
    try {
      result = await runChat(sessionId);
    } catch (error) {
      if (requestedSessionId && error instanceof WeknoraError && error.status === 404) {
        sessionId = await createSession(signal);
        result = await runChat(sessionId);
      } else {
        throw error;
      }
    }

    const evidenceScopes = new Map();
    const references = result.references.filter((row) => row && typeof row === 'object').map((row) => {
      const title = [row.knowledge_title, row.knowledge_filename, row.title].find((value) => typeof value === 'string' && value) ?? '';
      const excerpt = typeof row.content === 'string' ? row.content : '';
      const kb = selected.has(row.knowledge_base_id) ? row.knowledge_base_id : undefined;
      const images = distinctImages([...markdownImages(excerpt), ...referenceImageRows(row.image_info)]).map((image) => {
        if (kb && IMAGE_HANDLE.test(image.source)) {
          if (!evidenceScopes.has(image.source)) evidenceScopes.set(image.source, kb);
          else if (evidenceScopes.get(image.source) !== kb) evidenceScopes.set(image.source, undefined);
        }
        return describeImage(image, sessionId, result.assistantMessageId, kb);
      });
      return {
        title,
        excerpt,
        images,
        ...(kb ? { knowledgeBaseId: kb, knowledgeBaseName: byId.get(kb)?.name ?? kb } : {}),
      };
    });
    const images = distinctImages(markdownImages(result.answer)).map((image) => (
      describeImage(image, sessionId, result.assistantMessageId, evidenceScopes.get(image.source))
    ));
    return {
      answer: result.answer, images, references, assistantMessageId: result.assistantMessageId,
      sessionId, mode,
      ...(agentId ? { agentId } : {}),
      ...(webSearchEnabled ? { webSearchEnabled: true } : {}),
      ...(resolvedTagIds ? { tagIds: resolvedTagIds } : {}),
      noMatch: result.noMatch || references.length === 0, truncated: result.truncated,
      knowledgeBases: selectedIds.map((id) => ({ id, name: byId.get(id)?.name ?? id })),
    };
  }

  async function search(query, signal, options = {}) {
    if (typeof query !== 'string' || !query.trim()) throw new WeknoraError('INVALID_QUERY', 'Enter a search query.');
    const matchCount = Number.isInteger(options.matchCount) && options.matchCount >= 1
      ? Math.min(options.matchCount, 20)
      : 6;
    const { selectedIds, byId } = await resolveSelectedKbs(signal, options.knowledgeBaseIds);
    const resolvedTagIds = await resolveTagIds(selectedIds, options.tagIds, signal);
    const selected = new Set(selectedIds);

    let rawRows = null;
    try {
      const data = await json('/knowledge-search?resource_urls=handle', {
        method: 'POST',
        body: {
          query: query.trim(),
          knowledge_base_ids: selectedIds,
          match_count: matchCount,
          ...(resolvedTagIds ? { tag_ids: resolvedTagIds } : {}),
        },
      }, signal);
      rawRows = extractSearchRows(data);
    } catch (error) {
      if (!(error instanceof WeknoraError) || !SEARCH_FALLBACK_STATUSES.has(error.status)) throw error;
    }

    if (rawRows === null) {
      const perKb = await Promise.all(selectedIds.map(async (kbId) => {
        const data = await json(`/knowledge-bases/${kbId}/hybrid-search?resource_urls=handle`, {
          method: 'POST',
          body: {
            query_text: query.trim(),
            match_count: matchCount,
            ...(resolvedTagIds ? { tag_ids: resolvedTagIds } : {}),
          },
        }, signal);
        const rows = extractSearchRows(data) ?? [];
        return rows.map((row) => ({ ...row, knowledge_base_id: row?.knowledge_base_id ?? kbId }));
      }));
      rawRows = perKb.flat();
    }

    const results = rawRows
      .filter((row) => row && typeof row === 'object')
      .map((row) => {
        const title = [row.knowledge_title, row.knowledge_filename, row.title].find((value) => typeof value === 'string' && value) ?? '';
        const excerpt = typeof row.content === 'string' ? row.content : '';
        const kb = selected.has(row.knowledge_base_id) ? row.knowledge_base_id : (selectedIds.length === 1 ? selectedIds[0] : undefined);
        const score = typeof row.score === 'number' && Number.isFinite(row.score) ? row.score : undefined;
        const images = distinctImages([...markdownImages(excerpt), ...referenceImageRows(row.image_info)]).map((image) => (
          describeImage(image, undefined, undefined, kb)
        ));
        return {
          title,
          excerpt,
          score,
          knowledgeBaseId: kb,
          knowledgeBaseName: kb ? (byId.get(kb)?.name ?? kb) : undefined,
          images,
        };
      })
      .sort((a, b) => (b.score ?? -1) - (a.score ?? -1))
      .slice(0, matchCount);

    return {
      query: query.trim(),
      results,
      ...(resolvedTagIds ? { tagIds: resolvedTagIds } : {}),
      knowledgeBases: selectedIds.map((id) => ({ id, name: byId.get(id)?.name ?? id })),
    };
  }

  async function resolveSingleKb(signal, kbTarget) {
    const requested = typeof kbTarget === 'string' && kbTarget.trim() ? [kbTarget.trim()] : undefined;
    const { selectedIds, byId } = await resolveSelectedKbs(signal, requested);
    const kbId = selectedIds[0];
    const row = byId.get(kbId);
    return {
      id: kbId,
      name: typeof row?.name === 'string' && row.name.trim() ? row.name.trim() : kbId,
      type: typeof row?.type === 'string' ? row.type : '',
      multipleAvailable: !requested && selectedIds.length > 1,
    };
  }

  async function listDocuments(kbTarget, signal, { keyword = '', tagId = '', page = 1, pageSize = 20 } = {}) {
    const kb = await resolveSingleKb(signal, kbTarget);
    const safePage = Number.isInteger(page) && page >= 1 ? page : 1;
    const safePageSize = Number.isInteger(pageSize) && pageSize >= 1 ? Math.min(pageSize, 100) : 20;
    const params = new URLSearchParams({ page: String(safePage), page_size: String(safePageSize) });
    if (typeof keyword === 'string' && keyword.trim()) params.set('keyword', keyword.trim());
    if (typeof tagId === 'string' && tagId.trim()) params.set('tag_id', tagId.trim());
    const data = await json(`/knowledge-bases/${kb.id}/knowledge?${params}`, {}, signal);
    const rows = extractListRows(data, ['items', 'knowledge', 'list', 'data']) ?? [];
    const total = typeof data?.total === 'number' ? data.total : rows.length;
    const documents = rows
      .filter((row) => row && typeof row === 'object')
      .map((row) => ({
        id: typeof row.id === 'string' ? row.id : '',
        title: [row.title, row.file_name, row.filename, row.name].find((v) => typeof v === 'string' && v.trim())?.trim() ?? '',
        fileName: typeof row.file_name === 'string' ? row.file_name : (typeof row.filename === 'string' ? row.filename : ''),
        fileType: typeof row.file_type === 'string' ? row.file_type : '',
        fileSize: typeof row.file_size === 'number' ? row.file_size : undefined,
        type: typeof row.type === 'string' ? row.type : '',
        parseStatus: typeof row.parse_status === 'string' ? row.parse_status : (typeof row.status === 'string' ? row.status : ''),
        enableStatus: typeof row.enable_status === 'string' ? row.enable_status : '',
        chunkCount: typeof row.chunk_count === 'number' ? row.chunk_count : undefined,
        tagId: typeof row.tag_id === 'string' ? row.tag_id : '',
        source: typeof row.source === 'string' ? row.source : '',
        createdAt: typeof row.created_at === 'string' ? row.created_at : '',
        updatedAt: typeof row.updated_at === 'string' ? row.updated_at : '',
      }));
    return {
      knowledgeBase: { id: kb.id, name: kb.name, type: kb.type },
      documents,
      total,
      page: safePage,
      pageSize: safePageSize,
    };
  }

  async function createKnowledgeBase({ name, description = '', type = 'document' } = {}, signal) {
    if (typeof name !== 'string' || !name.trim()) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a knowledge base name.');
    }
    const body = {
      name: name.trim(),
      ...(typeof description === 'string' && description.trim() ? { description: description.trim() } : {}),
      type: type === 'faq' ? 'faq' : 'document',
    };
    const data = await json('/knowledge-bases', { method: 'POST', body }, signal);
    kbCache = null;
    return {
      id: typeof data?.id === 'string' ? data.id : '',
      name: typeof data?.name === 'string' && data.name.trim() ? data.name.trim() : name.trim(),
      description: typeof data?.description === 'string' ? data.description : description.trim(),
      type: typeof data?.type === 'string' ? data.type : body.type,
    };
  }

  async function createTag(kbTarget, name, signal) {
    if (typeof name !== 'string' || !name.trim()) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a tag name.');
    }
    const kb = await resolveSingleKb(signal, kbTarget);
    const data = await json(`/knowledge-bases/${kb.id}/tags`, { method: 'POST', body: { name: name.trim() } }, signal);
    return {
      id: typeof data?.id === 'string' ? data.id : '',
      name: typeof data?.name === 'string' && data.name.trim() ? data.name.trim() : name.trim(),
      knowledgeBaseId: kb.id,
    };
  }

  async function updateTag(kbTarget, tagId, name, signal) {
    if (typeof tagId !== 'string' || !PATH_ID.test(tagId.trim())) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a valid tag ID.');
    }
    if (typeof name !== 'string' || !name.trim()) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a tag name.');
    }
    const kb = await resolveSingleKb(signal, kbTarget);
    const id = tagId.trim();
    const data = await json(`/knowledge-bases/${kb.id}/tags/${id}`, {
      method: 'PUT',
      body: { name: name.trim() },
    }, signal);
    return {
      id: typeof data?.id === 'string' ? data.id : id,
      name: typeof data?.name === 'string' && data.name.trim() ? data.name.trim() : name.trim(),
      knowledgeBaseId: kb.id,
    };
  }

  async function deleteTag(kbTarget, tagId, signal) {
    if (typeof tagId !== 'string' || !PATH_ID.test(tagId.trim())) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a valid tag ID.');
    }
    const kb = await resolveSingleKb(signal, kbTarget);
    const id = tagId.trim();
    await withDeadline(signal, requestTimeoutMs, async (deadline) => {
      await request(`${api}/knowledge-bases/${kb.id}/tags/${id}`, { method: 'DELETE', signal: deadline });
    });
    return { deleted: true, id, knowledgeBaseId: kb.id };
  }

  async function assignKnowledgeTag(knowledgeIds, tagId, signal) {
    const ids = (Array.isArray(knowledgeIds) ? knowledgeIds : [knowledgeIds])
      .map(v => String(v ?? '').trim())
      .filter(v => PATH_ID.test(v));
    if (!ids.length) {
      throw new WeknoraError('INVALID_QUERY', 'Select at least one valid document ID.');
    }
    const cleanTagId = typeof tagId === 'string' && tagId.trim() ? tagId.trim() : '';
    if (cleanTagId && !PATH_ID.test(cleanTagId)) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a valid tag ID.');
    }
    const mapBody = Object.fromEntries(ids.map(id => [id, cleanTagId || null]));
    try {
      await jsonFlexible('/knowledge/tags', {
        method: 'PUT',
        body: { updates: mapBody },
      }, signal);
      return { updated: ids.length, ids, tagId: cleanTagId };
    } catch (error) {
      if (!(error instanceof WeknoraError) || ![404, 405, 501].includes(error.status)) throw error;
    }
    for (const id of ids) {
      await jsonFlexible(`/knowledge/${id}`, {
        method: 'PUT',
        body: { tag_id: cleanTagId },
      }, signal);
    }
    return { updated: ids.length, ids, tagId: cleanTagId };
  }

  async function uploadFileKnowledge(kbTarget, { fileName, mimeType = 'application/octet-stream', bytes, tagIds } = {}, signal) {
    if (typeof fileName !== 'string' || !fileName.trim()) {
      throw new WeknoraError('INVALID_QUERY', 'Select a file to upload.');
    }
    if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0) {
      throw new WeknoraError('INVALID_QUERY', 'File content is empty.');
    }
    const kb = await resolveSingleKb(signal, kbTarget);
    const resolvedTagIds = await resolveTagIds([kb.id], tagIds, signal);
    const safeName = fileName.trim().replace(/^.*[\\/]/, '') || 'upload.bin';
    const form = new FormData();
    form.append('file', new Blob([bytes], { type: mimeType || 'application/octet-stream' }), safeName);
    if (resolvedTagIds?.length) {
      form.append('tag_id', resolvedTagIds[0]);
    }
    const uploadTimeoutMs = Math.max(requestTimeoutMs, 60_000);
    const data = await withDeadline(signal, uploadTimeoutMs, async (deadline) => {
      const headers = { Accept: 'application/json', 'X-API-Key': key };
      if (tenant) headers['X-Tenant-ID'] = tenant;
      let response;
      try {
        response = await fetchImpl(`${api}/knowledge-bases/${kb.id}/knowledge/file`, {
          method: 'POST',
          headers,
          body: form,
          signal: deadline,
          redirect: 'manual',
          credentials: 'omit',
        });
      } catch {
        throw new WeknoraError('NETWORK_ERROR', 'Could not connect to WeKnora.');
      }
      if (!response.ok || response.redirected) {
        let detail;
        try {
          const text = await response.text().catch(() => '');
          const parsed = JSON.parse(text);
          detail = sanitizeDetail(parsed?.error?.message ?? parsed?.message ?? parsed?.error, key);
        } catch {
          detail = undefined;
        }
        const status = Number.isInteger(response.status) && response.status >= 100 && response.status < 600
          ? response.status : undefined;
        throw new WeknoraError(
          'HTTP_ERROR',
          status ? `WeKnora returned HTTP ${status}.` : 'WeKnora rejected the file upload.',
          status,
          detail,
        );
      }
      const resBytes = await collectBytes(response, MAX_JSON_BYTES, invalidResponse, deadline);
      let parsed;
      try {
        parsed = JSON.parse(resBytes.toString('utf8'));
      } catch {
        throw invalidResponse();
      }
      if (parsed?.success !== true || !Object.hasOwn(parsed, 'data')) throw invalidResponse();
      return parsed.data;
    });
    return {
      id: typeof data?.id === 'string' ? data.id : '',
      title: typeof data?.title === 'string' && data.title.trim() ? data.title.trim() : safeName,
      fileName: typeof data?.file_name === 'string' ? data.file_name : safeName,
      parseStatus: typeof data?.parse_status === 'string' ? data.parse_status : (typeof data?.status === 'string' ? data.status : 'processing'),
      type: 'file',
      knowledgeBase: { id: kb.id, name: kb.name },
      ...(resolvedTagIds ? { tagIds: resolvedTagIds } : {}),
    };
  }

  async function deleteKnowledge(knowledgeId, signal) {
    if (typeof knowledgeId !== 'string' || !PATH_ID.test(knowledgeId.trim())) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a valid document ID.');
    }
    const id = knowledgeId.trim();
    await withDeadline(signal, requestTimeoutMs, async (deadline) => {
      await request(`${api}/knowledge/${id}`, { method: 'DELETE', signal: deadline });
    });
    return { deleted: true, id };
  }

  async function getKnowledge(knowledgeId, signal) {
    if (typeof knowledgeId !== 'string' || !PATH_ID.test(knowledgeId.trim())) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a valid document ID.');
    }
    const id = knowledgeId.trim();
    const raw = await jsonFlexible(`/knowledge/${id}`, {}, signal);
    const row = (raw && typeof raw === 'object' && !Array.isArray(raw))
      ? (raw.data && typeof raw.data === 'object' ? raw.data : raw)
      : null;
    if (!row) throw invalidResponse();
    const knowledgeBaseId = typeof row.knowledge_base_id === 'string' && row.knowledge_base_id.trim()
      ? row.knowledge_base_id.trim()
      : (typeof row.knowledgeBaseId === 'string' && row.knowledgeBaseId.trim() ? row.knowledgeBaseId.trim() : '');
    return {
      id: typeof row.id === 'string' && row.id ? row.id : id,
      knowledgeBaseId,
      title: typeof row.title === 'string' ? row.title : (typeof row.file_name === 'string' ? row.file_name : ''),
    };
  }

  async function listChunks(knowledgeId, signal, { kbId, page = 1, pageSize = 20 } = {}) {
    if (typeof knowledgeId !== 'string' || !PATH_ID.test(knowledgeId.trim())) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a valid WeKnora knowledge document ID.');
    }
    const id = knowledgeId.trim();
    const safePage = Number.isInteger(page) && page >= 1 ? page : 1;
    const safePageSize = Number.isInteger(pageSize) && pageSize >= 1 ? Math.min(pageSize, 100) : 20;
    const params = new URLSearchParams({
      page: String(safePage),
      page_size: String(safePageSize),
      resource_urls: 'handle',
    });
    const data = await json(`/chunks/${id}?${params}`, {}, signal);
    const rows = extractListRows(data, ['chunks', 'items', 'list', 'data']) ?? [];
    const total = typeof data?.total === 'number' ? data.total : rows.length;
    const validKb = typeof kbId === 'string' && PATH_ID.test(kbId.trim()) ? kbId.trim() : undefined;
    const chunks = rows
      .filter((row) => row && typeof row === 'object')
      .map((row, idx) => {
        const content = typeof row.content === 'string' ? row.content : '';
        const rowKb = typeof row.knowledge_base_id === 'string' && PATH_ID.test(row.knowledge_base_id)
          ? row.knowledge_base_id
          : validKb;
        const images = distinctImages([...markdownImages(content), ...referenceImageRows(row.image_info)]).map((image) => (
          describeImage(image, undefined, undefined, rowKb)
        ));
        return {
          id: typeof row.id === 'string' ? row.id : String(idx),
          index: typeof row.chunk_index === 'number' ? row.chunk_index : idx,
          content,
          chunkType: typeof row.chunk_type === 'string' ? row.chunk_type : '',
          isEnabled: row.is_enabled !== false,
          images,
        };
      });
    return { knowledgeId: id, chunks, total, page: safePage, pageSize: safePageSize };
  }

  async function downloadKnowledgeFile(knowledgeId, signal) {
    if (typeof knowledgeId !== 'string' || !PATH_ID.test(knowledgeId.trim())) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a valid document ID.');
    }
    const id = knowledgeId.trim();
    return withDeadline(signal, Math.max(requestTimeoutMs, 60_000), async (deadline) => {
      const response = await request(`${api}/knowledge/${id}/download`, {
        method: 'GET',
        signal: deadline,
        accept: '*/*',
      });
      const bytes = await collectBytes(response, 50 * 1024 * 1024, () => new WeknoraError('HTTP_ERROR', 'File exceeds 50MB download limit.', 413), deadline);
      return {
        bytes,
        contentType: response.headers.get('content-type') || 'application/octet-stream',
        contentDisposition: response.headers.get('content-disposition') || '',
      };
    });
  }

  async function saveManualKnowledge(kbTarget, { title, content, tagIds } = {}, signal) {
    if (typeof content !== 'string' || !content.trim()) {
      throw new WeknoraError('INVALID_QUERY', 'Enter Markdown content to save.');
    }
    const kb = await resolveSingleKb(signal, kbTarget);
    const resolvedTagIds = await resolveTagIds([kb.id], tagIds, signal);
    const cleanTitle = typeof title === 'string' && title.trim()
      ? title.trim()
      : content.trim().split(/\r?\n/, 1)[0].replace(/^#+\s*/, '').slice(0, 80) || 'Untitled Note';
    const body = {
      title: cleanTitle,
      content: content.trim(),
      status: 'publish',
      ...(resolvedTagIds ? { tag_id: resolvedTagIds[0], tag_ids: resolvedTagIds } : {}),
    };
    const data = await json(`/knowledge-bases/${kb.id}/knowledge/manual`, { method: 'POST', body }, signal);
    return {
      id: typeof data?.id === 'string' ? data.id : '',
      title: typeof data?.title === 'string' && data.title.trim() ? data.title.trim() : cleanTitle,
      parseStatus: typeof data?.parse_status === 'string' ? data.parse_status : (typeof data?.status === 'string' ? data.status : 'processing'),
      type: 'manual',
      knowledgeBase: { id: kb.id, name: kb.name },
      ...(resolvedTagIds ? { tagIds: resolvedTagIds } : {}),
    };
  }

  async function importUrlKnowledge(kbTarget, { url, title, tagIds } = {}, signal) {
    const normalizedUrl = normalizeHttpUrl(url);
    const kb = await resolveSingleKb(signal, kbTarget);
    const resolvedTagIds = await resolveTagIds([kb.id], tagIds, signal);
    const body = {
      url: normalizedUrl,
      ...(typeof title === 'string' && title.trim() ? { title: title.trim() } : {}),
      ...(resolvedTagIds ? { tag_id: resolvedTagIds[0], tag_ids: resolvedTagIds } : {}),
    };
    const data = await json(`/knowledge-bases/${kb.id}/knowledge/url`, { method: 'POST', body }, signal);
    return {
      id: typeof data?.id === 'string' ? data.id : '',
      title: typeof data?.title === 'string' && data.title.trim() ? data.title.trim() : (title?.trim() || normalizedUrl),
      url: normalizedUrl,
      parseStatus: typeof data?.parse_status === 'string' ? data.parse_status : (typeof data?.status === 'string' ? data.status : 'processing'),
      type: 'url',
      knowledgeBase: { id: kb.id, name: kb.name },
      ...(resolvedTagIds ? { tagIds: resolvedTagIds } : {}),
    };
  }

  async function jsonFlexible(path, options, signal) {
    return withDeadline(signal, requestTimeoutMs, async (deadline) => {
      const response = await request(`${api}${path}`, { ...options, signal: deadline });
      const contentType = response.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() ?? '';
      if (contentType && !contentType.includes('json')) {
        if (response.body) ignoreCancellation(response.body);
        throw invalidResponse();
      }
      const bytes = await collectBytes(response, MAX_JSON_BYTES, invalidResponse, deadline);
      let value;
      try {
        value = JSON.parse(bytes.toString('utf8'));
      } catch {
        throw invalidResponse();
      }
      if (value?.success === false) {
        const detail = sanitizeDetail(value?.error?.message ?? value?.message ?? value?.error, key);
        throw new WeknoraError('HTTP_ERROR', 'WeKnora rejected the request.', undefined, detail);
      }
      if (value?.success === true && Object.hasOwn(value, 'data')) return value.data;
      if (value && typeof value === 'object') return value;
      throw invalidResponse();
    });
  }

  async function wikiJson(kbId, subPath, options, signal) {
    const candidates = [
      `/knowledge-bases/${kbId}/wiki${subPath}`,
      `/knowledgebase/${kbId}/wiki${subPath}`,
    ];
    let lastError;
    for (const candidate of candidates) {
      try {
        return await jsonFlexible(candidate, options, signal);
      } catch (error) {
        lastError = error;
        const canRetry = error instanceof WeknoraError
          && (error.status === 404 || error.status === 405 || error.code === 'INVALID_RESPONSE');
        if (!canRetry) throw error;
      }
    }
    throw lastError ?? invalidResponse();
  }

  function normalizeWikiPage(row, kbId) {
    if (!row || typeof row !== 'object') return null;
    const slug = typeof row.slug === 'string' ? row.slug.trim() : (typeof row.id === 'string' ? row.id.trim() : '');
    const title = [row.title, row.name, slug].find((v) => typeof v === 'string' && v.trim())?.trim() ?? '';
    const content = typeof row.content === 'string' ? row.content : (typeof row.markdown === 'string' ? row.markdown : '');
    const outLinks = Array.isArray(row.out_links ?? row.outLinks)
      ? (row.out_links ?? row.outLinks).map(v => typeof v === 'string' ? v : (v?.slug ?? v?.target ?? '')).filter(Boolean)
      : [];
    const inLinks = Array.isArray(row.in_links ?? row.inLinks)
      ? (row.in_links ?? row.inLinks).map(v => typeof v === 'string' ? v : (v?.slug ?? v?.source ?? '')).filter(Boolean)
      : [];
    const images = content
      ? distinctImages(markdownImages(content)).map((image) => describeImage(image, undefined, undefined, kbId))
      : [];
    return {
      slug,
      title,
      pageType: typeof row.page_type === 'string' ? row.page_type : (typeof row.type === 'string' ? row.type : ''),
      folderId: typeof row.folder_id === 'string' ? row.folder_id : '',
      folderName: typeof row.folder_name === 'string' ? row.folder_name : (typeof row.category === 'string' ? row.category : ''),
      summary: typeof row.summary === 'string' ? row.summary : '',
      content,
      updatedAt: typeof row.updated_at === 'string' ? row.updated_at : (typeof row.created_at === 'string' ? row.created_at : ''),
      linkCount: typeof row.link_count === 'number' ? row.link_count : (outLinks.length + inLinks.length),
      outLinks,
      inLinks,
      images,
    };
  }

  async function listWikiPages(kbTarget, signal, { keyword = '', pageType = '' } = {}) {
    const kb = await resolveSingleKb(signal, kbTarget);
    const params = new URLSearchParams({ page: '1', page_size: '100' });
    if (typeof keyword === 'string' && keyword.trim()) params.set('keyword', keyword.trim());
    if (typeof pageType === 'string' && pageType.trim()) params.set('page_type', pageType.trim());
    const qs = `?${params}`;
    const [pagesResult, foldersResult] = await Promise.allSettled([
      wikiJson(kb.id, `/pages${qs}`, {}, signal),
      wikiJson(kb.id, '/folders', {}, signal),
    ]);
    if (pagesResult.status === 'rejected') throw pagesResult.reason;
    const rawPages = extractListRows(pagesResult.value, ['pages', 'items', 'list', 'data']) ?? [];
    const pages = rawPages.map(normalizeWikiPage).filter(Boolean);
    const embeddedFolders = extractListRows(pagesResult.value, ['folders']) ?? [];
    const rawFolders = foldersResult.status === 'fulfilled'
      ? (extractListRows(foldersResult.value, ['folders', 'items', 'list', 'data']) ?? embeddedFolders)
      : embeddedFolders;
    const folders = rawFolders
      .filter((row) => row && typeof row === 'object')
      .map((row) => ({
        id: typeof row.id === 'string' ? row.id : (typeof row.name === 'string' ? row.name : ''),
        name: typeof row.name === 'string' && row.name.trim() ? row.name.trim() : (row.title || row.id || ''),
        parentId: typeof row.parent_id === 'string' ? row.parent_id : '',
        pageCount: typeof row.page_count === 'number' ? row.page_count : undefined,
      }));
    return {
      knowledgeBase: { id: kb.id, name: kb.name, type: kb.type },
      pages,
      folders,
    };
  }

  async function getWikiIndex(kbTarget, signal) {
    const kb = await resolveSingleKb(signal, kbTarget);
    const data = await wikiJson(kb.id, '/index', {}, signal);
    if (typeof data === 'string') {
      const images = distinctImages(markdownImages(data)).map((image) => describeImage(image, undefined, undefined, kb.id));
      return { knowledgeBase: { id: kb.id, name: kb.name }, page: { slug: 'index', title: 'Wiki Index', pageType: 'index', content: data, outLinks: [], inLinks: [], images } };
    }
    const page = normalizeWikiPage(data?.page ?? data?.index_page ?? data, kb.id) ?? { slug: 'index', title: 'Wiki Index', pageType: 'index', content: '', outLinks: [], inLinks: [], images: [] };
    if (!page.slug) page.slug = 'index';
    if (!page.title) page.title = 'Wiki Index';
    return { knowledgeBase: { id: kb.id, name: kb.name }, page };
  }

  async function getWikiPage(kbTarget, slug, signal) {
    if (typeof slug !== 'string' || !slug.trim()) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a valid Wiki page slug.');
    }
    const segments = slug.trim().replace(/^\/+/, '').split('/').filter(Boolean);
    if (!segments.length || segments.some((seg) => seg === '.' || seg === '..')) {
      throw new WeknoraError('INVALID_QUERY', 'Invalid Wiki page slug.');
    }
    const kb = await resolveSingleKb(signal, kbTarget);
    const encoded = segments.map(encodeURIComponent).join('/');
    const data = await wikiJson(kb.id, `/pages/${encoded}`, {}, signal);
    const page = normalizeWikiPage(data?.page ?? data, kb.id);
    if (!page) throw invalidResponse();
    if (!page.slug) page.slug = segments.join('/');
    return { knowledgeBase: { id: kb.id, name: kb.name }, page };
  }

  function normalizeGraphPayload(data) {
    const rawNodes = extractListRows(data?.nodes ?? data?.entities, ['nodes', 'entities', 'items', 'data']) ?? (Array.isArray(data?.nodes) ? data.nodes : []);
    const rawEdges = extractListRows(data?.edges ?? data?.links ?? data?.relations ?? data?.relationships, ['edges', 'links', 'relations', 'relationships', 'items'])
      ?? (Array.isArray(data?.edges) ? data.edges : (Array.isArray(data?.links) ? data.links : []));
    const nodes = rawNodes
      .filter((row) => row && typeof row === 'object')
      .map((row) => {
        const id = String(row.id ?? row.slug ?? row.name ?? row.title ?? '').trim();
        const slug = typeof row.slug === 'string' ? row.slug.trim() : id;
        const title = [row.title, row.label, row.name, slug, id].find((v) => typeof v === 'string' && v.trim())?.trim() ?? id;
        return {
          id,
          slug,
          title,
          pageType: typeof row.page_type === 'string' ? row.page_type : (typeof row.type === 'string' ? row.type : (typeof row.entity_type === 'string' ? row.entity_type : '')),
          group: typeof row.folder_name === 'string' ? row.folder_name : (typeof row.category === 'string' ? row.category : (typeof row.group === 'string' ? row.group : '')),
          linkCount: typeof row.link_count === 'number' ? row.link_count : (typeof row.degree === 'number' ? row.degree : 0),
        };
      })
      .filter((n) => n.id);
    const nodeIds = new Set(nodes.map((n) => n.id));
    const edges = rawEdges
      .filter((row) => row && typeof row === 'object')
      .map((row) => ({
        source: String(row.source ?? row.from ?? row.source_id ?? row.from_slug ?? '').trim(),
        target: String(row.target ?? row.to ?? row.target_id ?? row.to_slug ?? '').trim(),
        label: typeof row.label === 'string' ? row.label : (typeof row.relation === 'string' ? row.relation : (typeof row.type === 'string' ? row.type : '')),
      }))
      .filter((e) => e.source && e.target && e.source !== e.target && nodeIds.has(e.source) && nodeIds.has(e.target));
    return { nodes, edges };
  }

  async function getWikiGraph(kbTarget, signal) {
    const kb = await resolveSingleKb(signal, kbTarget);
    const data = await wikiJson(kb.id, '/graph', {}, signal);
    const { nodes, edges } = normalizeGraphPayload(data ?? {});
    return { knowledgeBase: { id: kb.id, name: kb.name }, nodes, edges };
  }

  async function searchGraph(kbTarget, query, signal) {
    if (typeof query !== 'string' || !query.trim()) {
      throw new WeknoraError('INVALID_QUERY', 'Enter an entity name to search the knowledge graph.');
    }
    const kb = await resolveSingleKb(signal, kbTarget);
    const data = await jsonFlexible(`/knowledge-bases/${kb.id}/graph-search`, {
      method: 'POST',
      body: { query: query.trim() },
    }, signal);
    const { nodes, edges } = normalizeGraphPayload(data ?? {});
    return { knowledgeBase: { id: kb.id, name: kb.name }, query: query.trim(), nodes, edges };
  }

  async function getCapabilities(signal) {
    try {
      const data = await json('/system/capabilities', {}, signal);
      if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
      return {
        version: typeof data.version === 'string' ? data.version : (typeof data.server_version === 'string' ? data.server_version : ''),
        vlm: Boolean(data.vlm ?? data.vlm_enabled ?? data.multimodal ?? data.capabilities?.vlm),
        agent: Boolean(data.agent ?? data.agent_enabled ?? data.capabilities?.agent),
        webSearch: Boolean(data.web_search ?? data.web_search_enabled ?? data.webSearch ?? data.capabilities?.web_search),
        faq: Boolean(data.faq ?? data.faq_enabled ?? data.capabilities?.faq),
      };
    } catch (error) {
      if (error instanceof WeknoraError && FALLBACK_STATUSES.has(error.status)) return null;
      throw error;
    }
  }

  async function listFaq(kbTarget, signal, { keyword = '', page = 1, pageSize = 20 } = {}) {
    const kb = await resolveSingleKb(signal, kbTarget);
    const safePage = Number.isInteger(page) && page >= 1 ? page : 1;
    const safePageSize = Number.isInteger(pageSize) && pageSize >= 1 ? Math.min(pageSize, 100) : 20;
    const params = new URLSearchParams({ page: String(safePage), page_size: String(safePageSize) });
    if (typeof keyword === 'string' && keyword.trim()) params.set('keyword', keyword.trim());
    const data = await json(`/knowledge-bases/${kb.id}/faq?${params}`, {}, signal);
    const rows = extractListRows(data, ['items', 'faqs', 'entries', 'list', 'data']) ?? [];
    const total = typeof data?.total === 'number' ? data.total : rows.length;
    const entries = rows
      .filter((row) => row && typeof row === 'object')
      .map((row) => ({
        id: typeof row.id === 'string' ? row.id : '',
        question: typeof row.standard_question === 'string' ? row.standard_question : (typeof row.question === 'string' ? row.question : ''),
        answers: Array.isArray(row.answers) ? row.answers.filter((a) => typeof a === 'string') : (typeof row.answer === 'string' ? [row.answer] : []),
        similarQuestions: Array.isArray(row.similar_questions) ? row.similar_questions.filter((q) => typeof q === 'string') : [],
        isEnabled: row.is_enabled !== false,
      }));
    return {
      knowledgeBase: { id: kb.id, name: kb.name, type: kb.type || 'faq' },
      entries,
      total,
      page: safePage,
      pageSize: safePageSize,
    };
  }

  async function createFaqEntry(kbTarget, { question, answer, similarQuestions = [] } = {}, signal) {
    if (typeof question !== 'string' || !question.trim()) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a FAQ question.');
    }
    if (typeof answer !== 'string' || !answer.trim()) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a FAQ answer.');
    }
    const kb = await resolveSingleKb(signal, kbTarget);
    const sim = (Array.isArray(similarQuestions) ? similarQuestions : [])
      .map(s => String(s ?? '').trim())
      .filter(Boolean);
    const body = {
      standard_question: question.trim(),
      answers: [answer.trim()],
      ...(sim.length ? { similar_questions: sim } : {}),
      is_enabled: true,
    };
    let data;
    try {
      data = await jsonFlexible(`/knowledge-bases/${kb.id}/faq/entry`, { method: 'POST', body }, signal);
    } catch (error) {
      if (!(error instanceof WeknoraError) || ![404, 405, 501].includes(error.status)) throw error;
      data = await jsonFlexible(`/knowledge-bases/${kb.id}/faq/entries`, { method: 'POST', body: { entries: [body] } }, signal);
    }
    return {
      id: typeof data?.id === 'string' ? data.id : '',
      question: question.trim(),
      answers: [answer.trim()],
      similarQuestions: sim,
      isEnabled: true,
      knowledgeBase: { id: kb.id, name: kb.name },
    };
  }

  async function updateFaqEntry(kbTarget, entryId, { question, answer, similarQuestions, isEnabled } = {}, signal) {
    if (typeof entryId !== 'string' || !PATH_ID.test(entryId.trim())) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a valid FAQ entry ID.');
    }
    const kb = await resolveSingleKb(signal, kbTarget);
    const id = entryId.trim();
    const body = {};
    if (typeof question === 'string' && question.trim()) body.standard_question = question.trim();
    if (typeof answer === 'string' && answer.trim()) body.answers = [answer.trim()];
    if (Array.isArray(similarQuestions)) {
      body.similar_questions = similarQuestions.map(s => String(s ?? '').trim()).filter(Boolean);
    }
    if (typeof isEnabled === 'boolean') body.is_enabled = isEnabled;
    await jsonFlexible(`/knowledge-bases/${kb.id}/faq/entries/${id}`, { method: 'PUT', body }, signal);
    return { updated: true, id, knowledgeBase: { id: kb.id, name: kb.name } };
  }

  async function deleteFaqEntry(kbTarget, entryId, signal) {
    if (typeof entryId !== 'string' || !PATH_ID.test(entryId.trim())) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a valid FAQ entry ID.');
    }
    const kb = await resolveSingleKb(signal, kbTarget);
    const id = entryId.trim();
    try {
      await withDeadline(signal, requestTimeoutMs, async (deadline) => {
        await request(`${api}/knowledge-bases/${kb.id}/faq/entries/${id}`, { method: 'DELETE', signal: deadline });
      });
    } catch (error) {
      if (!(error instanceof WeknoraError) || ![404, 405, 501].includes(error.status)) throw error;
      await jsonFlexible(`/knowledge-bases/${kb.id}/faq/entries`, {
        method: 'DELETE',
        body: { ids: [id] },
      }, signal);
    }
    return { deleted: true, id, knowledgeBase: { id: kb.id, name: kb.name } };
  }

  async function checkConnection(signal) {
    const started = Date.now();
    const knowledgeBases = await listKnowledgeBases(signal, { force: true });
    const latencyMs = Date.now() - started;
    const [agentsResult, capabilitiesResult] = await Promise.allSettled([
      listAgents(signal),
      getCapabilities(signal),
    ]);
    const agents = agentsResult.status === 'fulfilled' ? agentsResult.value : [];
    const capabilities = capabilitiesResult.status === 'fulfilled' ? capabilitiesResult.value : null;
    return { ok: true, baseUrl: api, latencyMs, knowledgeBases, agents, capabilities };
  }

  async function fetchImage(locator, signal) {
    return withDeadline(signal, requestTimeoutMs, async (deadline) => {
      const options = { signal: deadline, accept: [...RASTER_MIME].join(', ') };
      let response;
      if (locator?.kind === 'public') {
        const url = publicUrl(locator.url);
        if (!url) throw invalidImage();
        response = await request(url, { ...options, auth: false });
      } else if (locator?.kind === 'resource' && typeof locator.handle === 'string' && PATH_ID.test(locator.handle)) {
        const fileQuery = new URLSearchParams({ file_path: `resource://${locator.handle}` });
        const kb = locator.knowledgeBaseId;
        const canUseKb = typeof kb === 'string' && PATH_ID.test(kb) && (!configuredIds.length || configuredIds.includes(kb));
        if (typeof locator.sessionId === 'string' && PATH_ID.test(locator.sessionId)
          && typeof locator.assistantMessageId === 'string' && PATH_ID.test(locator.assistantMessageId)) {
          try {
            response = await request(`${api}/sessions/${locator.sessionId}/messages/${locator.assistantMessageId}/files?${fileQuery}`, options);
          } catch (error) {
            if (!canUseKb || !FALLBACK_STATUSES.has(error.status)) throw error;
          }
        }
        if (!response && canUseKb) response = await request(`${api}/knowledge-bases/${kb}/files?${fileQuery}`, options);
      }
      if (!response) throw invalidImage();
      const mimeType = response.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
      if (!RASTER_MIME.has(mimeType)) {
        if (response.body) ignoreCancellation(response.body);
        throw new WeknoraError('UNSUPPORTED_IMAGE', 'WeKnora did not return a supported raster image.');
      }
      const bytes = await collectBytes(response, MAX_IMAGE_BYTES, imageTooLarge, deadline);
      if (!bytes.length) throw invalidImage();
      return { bytes, mimeType };
    });
  }

  return {
    listKnowledgeBases,
    createKnowledgeBase,
    listAgents,
    listTags,
    createTag,
    updateTag,
    deleteTag,
    assignKnowledgeTag,
    ask,
    search,
    listDocuments,
    listChunks,
    downloadKnowledgeFile,
    saveManualKnowledge,
    importUrlKnowledge,
    uploadFileKnowledge,
    getKnowledge,
    deleteKnowledge,
    listWikiPages,
    getWikiIndex,
    getWikiPage,
    getWikiGraph,
    searchGraph,
    getCapabilities,
    listFaq,
    createFaqEntry,
    updateFaqEntry,
    deleteFaqEntry,
    checkConnection,
    fetchImage,
  };
}
