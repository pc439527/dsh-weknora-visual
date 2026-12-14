import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export const IMAGE_ROUTE = '/api/weknora-visual/image';
export const SETTINGS_ROUTE = '/api/weknora-visual/settings';
export const TEST_ROUTE = '/api/weknora-visual/test';
export const WORKBENCH_ROUTE = '/api/weknora-visual/workbench';
export const MODE_ROUTE = '/api/weknora-visual/mode';
const MEDIA_CREDENTIAL = 'weknora-visual/image-tokens';
const ALIAS_CREDENTIAL = 'weknora-visual/image-aliases';
const MAX_IMAGE_ALIASES = 300;
const SHORT_ID_RE = /^[a-f0-9]{8,16}$/;
const SETTINGS_CREDENTIAL = 'weknora-visual/settings';
const MODE_CREDENTIAL = 'weknora-visual/mode-state';
export const DEFAULT_MODE_SESSION_KEY = '__default__';
export const MAX_MODE_SESSIONS = 200;

export function normalizeConversationKey(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 160) return '';
  return trimmed;
}

export const DEFAULT_WORKBENCH_ACTIONS = Object.freeze({
  createKb: false,
  addDoc: true,
  manageTags: true,
  download: false,
  delete: false,
});

export function normalizeWorkbenchActions(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    createKb: typeof src.createKb === 'boolean' ? src.createKb : DEFAULT_WORKBENCH_ACTIONS.createKb,
    addDoc: typeof src.addDoc === 'boolean' ? src.addDoc : DEFAULT_WORKBENCH_ACTIONS.addDoc,
    manageTags: typeof src.manageTags === 'boolean' ? src.manageTags : DEFAULT_WORKBENCH_ACTIONS.manageTags,
    download: typeof src.download === 'boolean' ? src.download : DEFAULT_WORKBENCH_ACTIONS.download,
    delete: typeof src.delete === 'boolean' ? src.delete : DEFAULT_WORKBENCH_ACTIONS.delete,
  };
}
const MAX_TOKEN_CHARS = 6_000;
const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif']);
const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store',
  'Content-Security-Policy': "sandbox; default-src 'none'",
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
};
const JSON_HEADERS = {
  ...PRIVATE_HEADERS,
  'Content-Type': 'application/json; charset=utf-8',
};

const MD_IMAGE_PATTERN = /(?<!\\)!\[((?:\\.|[^\]\\])*)\]\(\s*(?:<([^<>\r\n]+)>|((?:\\.|\([^()\s]*\)|[^()\s\\])+))(\s+(?:"[^"\r\n]*"|'[^'\r\n]*'|\([^()\r\n]*\)))?\s*\)/g;

export function maskSecret(secret) {
  if (typeof secret !== 'string' || !secret.trim()) return '';
  const trimmed = secret.trim();
  if (trimmed.length <= 8) return '••••••••';
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
}

export async function loadSavedSettings(credentials) {
  if (!credentials?.readRecord) return {};
  try {
    const record = await credentials.readRecord(SETTINGS_CREDENTIAL);
    if (record?.kind === 'grant' && record.payload && typeof record.payload === 'object') {
      return { ...record.payload };
    }
  } catch {
    // ignore storage read error
  }
  return {};
}

export async function saveSettings(credentials, patch) {
  let saved = {};
  await credentials.modifyRecord(SETTINGS_CREDENTIAL, current => {
    const prev = current?.kind === 'grant' && current.payload && typeof current.payload === 'object'
      ? current.payload
      : {};
    const next = { ...prev };
    if (typeof patch.baseUrl === 'string') next.baseUrl = patch.baseUrl.trim();
    if (patch.clearApiKey === true) {
      next.apiKey = '';
    } else if (typeof patch.apiKey === 'string' && patch.apiKey.trim()) {
      next.apiKey = patch.apiKey.trim();
    }
    if (typeof patch.apiKeyEnv === 'string' && /^[A-Za-z_][A-Za-z0-9_]*$/.test(patch.apiKeyEnv.trim())) {
      next.apiKeyEnv = patch.apiKeyEnv.trim();
    }
    if (typeof patch.tenantId === 'string') next.tenantId = patch.tenantId.trim();
    if (Array.isArray(patch.knowledgeBaseIds)) {
      next.knowledgeBaseIds = [...new Set(patch.knowledgeBaseIds.map(s => String(s).trim()).filter(Boolean))];
    }
    if (Array.isArray(patch.storageOrigins)) {
      next.storageOrigins = [...new Set(patch.storageOrigins.map(s => String(s).trim()).filter(Boolean))];
    }
    if (Number.isInteger(patch.defaultSearchCount) && patch.defaultSearchCount >= 1 && patch.defaultSearchCount <= 20) {
      next.defaultSearchCount = patch.defaultSearchCount;
    }
    if (Number.isInteger(patch.requestTimeoutMs) && patch.requestTimeoutMs >= 1_000 && patch.requestTimeoutMs <= 120_000) {
      next.requestTimeoutMs = patch.requestTimeoutMs;
    }
    if (Number.isInteger(patch.chatTimeoutMs) && patch.chatTimeoutMs >= 5_000 && patch.chatTimeoutMs <= 900_000) {
      next.chatTimeoutMs = patch.chatTimeoutMs;
    }
    if (Number.isInteger(patch.streamIdleTimeoutMs) && patch.streamIdleTimeoutMs >= 5_000 && patch.streamIdleTimeoutMs <= 300_000) {
      next.streamIdleTimeoutMs = patch.streamIdleTimeoutMs;
    }
    if (patch.defaultChatMode === 'knowledge' || patch.defaultChatMode === 'agent') {
      next.defaultChatMode = patch.defaultChatMode;
    }
    if (typeof patch.defaultAgentId === 'string') {
      next.defaultAgentId = patch.defaultAgentId.trim();
    }
    if (typeof patch.webSearchEnabled === 'boolean') {
      next.webSearchEnabled = patch.webSearchEnabled;
    }
    if (typeof patch.allowWrite === 'boolean') {
      next.allowWrite = patch.allowWrite;
    }
    if (patch.workbenchActions && typeof patch.workbenchActions === 'object') {
      next.workbenchActions = normalizeWorkbenchActions({
        ...(prev.workbenchActions && typeof prev.workbenchActions === 'object' ? prev.workbenchActions : {}),
        ...patch.workbenchActions,
      });
    }
    if (typeof patch.workbenchNotice === 'string') {
      next.workbenchNotice = patch.workbenchNotice.trim().slice(0, 300);
    }
    saved = next;
    return { kind: 'grant', payload: next };
  });
  return saved;
}

export function normalizeModeState(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const knowledgeBaseIds = Array.isArray(src.knowledgeBaseIds)
    ? [...new Set(src.knowledgeBaseIds.map(s => String(s).trim()).filter(Boolean))]
    : null;
  const chatMode = src.chatMode === 'knowledge' || src.chatMode === 'agent' ? src.chatMode : null;
  const agentId = typeof src.agentId === 'string' ? src.agentId.trim() : null;
  const webSearchEnabled = typeof src.webSearchEnabled === 'boolean' ? src.webSearchEnabled : null;
  const lastSaveKbId = typeof src.lastSaveKbId === 'string' ? src.lastSaveKbId.trim() : '';
  return {
    enabled: Boolean(src.enabled),
    knowledgeBaseIds,
    chatMode,
    agentId,
    webSearchEnabled,
    lastSaveKbId,
  };
}

function normalizeSessionEntry(raw, fallbackTime = 0) {
  const norm = normalizeModeState(raw);
  const updatedAt = typeof raw?.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
    ? raw.updatedAt
    : fallbackTime;
  return {
    enabled: norm.enabled,
    knowledgeBaseIds: norm.knowledgeBaseIds,
    chatMode: norm.chatMode,
    agentId: norm.agentId,
    webSearchEnabled: norm.webSearchEnabled,
    updatedAt,
  };
}

export function normalizeModeStore(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const lastSaveKbId = typeof src.lastSaveKbId === 'string' ? src.lastSaveKbId.trim() : '';
  const sessions = {};
  if (src.version === 2 && src.sessions && typeof src.sessions === 'object' && !Array.isArray(src.sessions)) {
    const entries = [];
    for (const [rawKey, rawVal] of Object.entries(src.sessions)) {
      const key = normalizeConversationKey(rawKey);
      if (!key || !rawVal || typeof rawVal !== 'object' || Array.isArray(rawVal)) continue;
      entries.push([key, normalizeSessionEntry(rawVal, 0)]);
    }
    entries.sort((a, b) => b[1].updatedAt - a[1].updatedAt);
    for (const [key, val] of entries.slice(0, MAX_MODE_SESSIONS)) {
      sessions[key] = val;
    }
  } else if (
    typeof src.enabled === 'boolean'
    || Array.isArray(src.knowledgeBaseIds)
    || src.chatMode === 'knowledge'
    || src.chatMode === 'agent'
    || typeof src.agentId === 'string'
    || typeof src.webSearchEnabled === 'boolean'
  ) {
    // Legacy v1 single-object payload: keep only under the fallback default slot so real conversations start clean.
    sessions[DEFAULT_MODE_SESSION_KEY] = normalizeSessionEntry(src, 0);
  }
  return {
    version: 2,
    lastSaveKbId,
    sessions,
  };
}

function resolveSessionStateFromStore(store, conversationId) {
  const key = normalizeConversationKey(conversationId);
  const entry = key && key !== DEFAULT_MODE_SESSION_KEY && Object.hasOwn(store.sessions, key)
    ? store.sessions[key]
    : null;
  return normalizeModeState({
    ...(entry || {}),
    lastSaveKbId: store?.lastSaveKbId || '',
  });
}

function applyModePatchToEntry(prev, input) {
  const next = { ...prev };
  if (input.resetOverrides === true) {
    next.knowledgeBaseIds = null;
    next.chatMode = null;
    next.agentId = null;
    next.webSearchEnabled = null;
  }
  if (typeof input.enabled === 'boolean') next.enabled = input.enabled;
  if (input.knowledgeBaseIds === null) {
    next.knowledgeBaseIds = null;
  } else if (Array.isArray(input.knowledgeBaseIds)) {
    next.knowledgeBaseIds = [...new Set(input.knowledgeBaseIds.map(s => String(s).trim()).filter(Boolean))];
  }
  if (input.chatMode === null || input.chatMode === '') {
    next.chatMode = null;
  } else if (input.chatMode === 'knowledge' || input.chatMode === 'agent') {
    next.chatMode = input.chatMode;
  }
  if (input.agentId === null) {
    next.agentId = null;
  } else if (typeof input.agentId === 'string') {
    next.agentId = input.agentId.trim();
  }
  if (input.webSearchEnabled === null) {
    next.webSearchEnabled = null;
  } else if (typeof input.webSearchEnabled === 'boolean') {
    next.webSearchEnabled = input.webSearchEnabled;
  }
  return normalizeSessionEntry(next, Date.now());
}

function pruneSessionsMap(sessions) {
  const keys = Object.keys(sessions);
  if (keys.length <= MAX_MODE_SESSIONS) return sessions;
  const sorted = keys
    .map(k => [k, sessions[k]?.updatedAt ?? 0])
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_MODE_SESSIONS);
  const kept = {};
  for (const [k] of sorted) kept[k] = sessions[k];
  return kept;
}

export async function loadModeStore(credentials) {
  if (!credentials?.readRecord) throw new Error('WeKnora mode storage is unavailable.');
  const record = await credentials.readRecord(MODE_CREDENTIAL);
  if (record?.kind === 'grant' && record.payload && typeof record.payload === 'object') {
    return normalizeModeStore(record.payload);
  }
  return normalizeModeStore(null);
}

export async function loadModeState(credentials, conversationId = '') {
  const store = await loadModeStore(credentials);
  return resolveSessionStateFromStore(store, conversationId);
}

export async function saveModeStorePatch(credentials, patch, conversationId = '') {
  const input = patch && typeof patch === 'object' && !Array.isArray(patch) ? patch : {};
  const explicitKey = normalizeConversationKey(conversationId)
    || normalizeConversationKey(input.conversationId)
    || normalizeConversationKey(input.sessionId);
  const hasSessionFields = input.resetOverrides === true
    || typeof input.enabled === 'boolean'
    || input.knowledgeBaseIds === null
    || Array.isArray(input.knowledgeBaseIds)
    || input.chatMode === null
    || input.chatMode === ''
    || input.chatMode === 'knowledge'
    || input.chatMode === 'agent'
    || input.agentId === null
    || typeof input.agentId === 'string'
    || input.webSearchEnabled === null
    || typeof input.webSearchEnabled === 'boolean';
  if (hasSessionFields && (!explicitKey || explicitKey === DEFAULT_MODE_SESSION_KEY)) {
    throw new Error('A valid session ID is required to save WeKnora mode.');
  }

  const applyToStore = (currentStore) => {
    const nextStore = {
      version: 2,
      lastSaveKbId: currentStore.lastSaveKbId,
      sessions: { ...currentStore.sessions },
    };
    if (typeof input.lastSaveKbId === 'string') {
      nextStore.lastSaveKbId = input.lastSaveKbId.trim();
    }
    if (input.clearAllWebSearch === true) {
      for (const [k, v] of Object.entries(nextStore.sessions)) {
        nextStore.sessions[k] = { ...v, webSearchEnabled: null };
      }
    }
    if (hasSessionFields) {
      const prevEntry = Object.hasOwn(nextStore.sessions, explicitKey)
        ? nextStore.sessions[explicitKey]
        : normalizeSessionEntry(null, 0);
      nextStore.sessions = pruneSessionsMap({
        ...nextStore.sessions,
        [explicitKey]: {
          ...applyModePatchToEntry(prevEntry, input),
          updatedAt: Date.now(),
        },
      });
    }
    return nextStore;
  };

  if (!credentials?.modifyRecord) {
    throw new Error('WeKnora mode storage is unavailable.');
  }

  let savedStore = normalizeModeStore(null);
  await credentials.modifyRecord(MODE_CREDENTIAL, current => {
    const prevStore = current?.kind === 'grant' && current.payload && typeof current.payload === 'object'
      ? normalizeModeStore(current.payload)
      : normalizeModeStore(null);
    savedStore = applyToStore(prevStore);
    return { kind: 'grant', payload: savedStore };
  });
  return {
    store: savedStore,
    state: resolveSessionStateFromStore(savedStore, explicitKey),
  };
}

export async function saveModeState(credentials, patch, conversationId = '') {
  const { state } = await saveModeStorePatch(credentials, patch, conversationId);
  return state;
}

export async function mediaKey(credentials, create = false) {
  const readKey = record => {
    const key = record?.payload?.key;
    return record?.kind === 'grant' && typeof key === 'string' && /^[a-f0-9]{64}$/.test(key)
      ? Buffer.from(key, 'hex')
      : undefined;
  };
  let key = readKey(await credentials.readRecord(MEDIA_CREDENTIAL));
  if (key || !create) return key;
  await credentials.modifyRecord(MEDIA_CREDENTIAL, current => {
    if (readKey(current)) return undefined;
    return { kind: 'grant', payload: { key: randomBytes(32).toString('hex') } };
  });
  return readKey(await credentials.readRecord(MEDIA_CREDENTIAL));
}

export function sealImage(key, scope, locator) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(scope));
  const bytes = Buffer.concat([cipher.update(JSON.stringify(locator), 'utf8'), cipher.final()]);
  const token = Buffer.concat([iv, cipher.getAuthTag(), bytes]).toString('base64url');
  return token.length <= MAX_TOKEN_CHARS ? token : undefined;
}

export function openImage(key, scope, token) {
  if (!key || !token || token.length > MAX_TOKEN_CHARS || !/^[\w-]+$/.test(token)) return undefined;
  try {
    const bytes = Buffer.from(token, 'base64url');
    if (bytes.length <= 28 || bytes.toString('base64url') !== token) return undefined;
    const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12));
    decipher.setAAD(Buffer.from(scope));
    decipher.setAuthTag(bytes.subarray(12, 28));
    return JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString('utf8'));
  } catch {
    return undefined;
  }
}

function sealableImage(locator) {
  if (!locator) return false;
  if (locator.kind === 'resource') return true;
  if (locator.kind !== 'public') return false;
  try {
    const url = new URL(locator.url);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export function stripCitationMarkup(text) {
  if (typeof text !== 'string') return text;
  return text
    .replace(/<think\b[^>]*>[\s\S]*?<\/think>/giu, '')
    .replace(/<think\b[^>]*>[\s\S]*$/giu, '')
    .replace(/<(?:kb|ref)\b[^>]*\/>/giu, '')
    .replace(/<ref\b[^>]*>([\s\S]*?)<\/ref>/giu, '$1')
    .replace(/<(?:kb|ref)\b[^>]*$/giu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+([，。！？；：,.!?;:])/g, '$1')
    .trim();
}

async function buildImageAliases(images, credentials, scope) {
  const sources = new Map();
  for (const image of images) {
    if (!image?.source) continue;
    const existing = sources.get(image.source);
    if (!existing || (!sealableImage(existing.locator) && sealableImage(image.locator))) {
      sources.set(image.source, image);
    }
  }
  const key = [...sources.values()].some(image => sealableImage(image.locator))
    ? await mediaKey(credentials, true).catch(() => undefined)
    : undefined;
  const aliases = new Map();
  for (const image of sources.values()) {
    const source = `weknora-image-${aliases.size + 1}`;
    const token = key && sealableImage(image.locator) ? sealImage(key, scope, image.locator) : undefined;
    aliases.set(image.source, { source, alt: image.alt, path: token ? `${IMAGE_ROUTE.slice(1)}?token=${token}` : '' });
  }
  return aliases;
}

function rewriteMarkdownImages(text, aliases) {
  if (typeof text !== 'string') return text;
  const replaced = text.replace(MD_IMAGE_PATTERN, (full, alt, angled, bare, title = '') => {
    const raw = angled ?? bare;
    const alias = aliases.get(raw);
    if (!alias) return full;
    return `![${alt}](${alias.source}${title})`;
  });
  return stripCitationMarkup(replaced);
}

function mapImageList(images, aliases) {
  return [...new Set((images ?? []).map(image => image.source))].flatMap(source => {
    const image = aliases.get(source);
    return image ? [image] : [];
  });
}

export async function prepareResult(result, credentials, scope) {
  const allImages = [
    ...(result.images ?? []),
    ...(result.references ?? []).flatMap(reference => reference.images ?? []),
  ];
  const aliases = await buildImageAliases(allImages, credentials, scope);
  return {
    version: 1,
    answer: rewriteMarkdownImages(result.answer, aliases),
    images: mapImageList(result.images, aliases),
    references: (result.references ?? []).map(reference => ({
      title: stripCitationMarkup(reference.title),
      excerpt: rewriteMarkdownImages(reference.excerpt, aliases),
      images: mapImageList(reference.images, aliases),
      ...(reference.knowledgeBaseName ? { knowledgeBaseName: reference.knowledgeBaseName } : {}),
    })),
    knowledgeBases: Array.isArray(result.knowledgeBases) ? result.knowledgeBases : [],
    ...(typeof result.sessionId === 'string' && result.sessionId ? { sessionId: result.sessionId } : {}),
    ...(result.mode === 'agent' || result.mode === 'knowledge' ? { mode: result.mode } : {}),
    ...(typeof result.agentId === 'string' && result.agentId ? { agentId: result.agentId } : {}),
    ...(result.webSearchEnabled === true ? { webSearchEnabled: true } : {}),
    ...(Array.isArray(result.tagIds) && result.tagIds.length ? { tagIds: result.tagIds } : {}),
    noMatch: result.noMatch,
    truncated: result.truncated,
  };
}

export async function prepareSearchResult(result, credentials, scope) {
  const allImages = (result.results ?? []).flatMap(item => item.images ?? []);
  const aliases = await buildImageAliases(allImages, credentials, scope);
  return {
    version: 1,
    kind: 'search',
    query: result.query,
    knowledgeBases: Array.isArray(result.knowledgeBases) ? result.knowledgeBases : [],
    ...(Array.isArray(result.tagIds) && result.tagIds.length ? { tagIds: result.tagIds } : {}),
    results: (result.results ?? []).map(item => ({
      title: stripCitationMarkup(item.title),
      excerpt: rewriteMarkdownImages(item.excerpt, aliases),
      score: item.score,
      knowledgeBaseId: item.knowledgeBaseId,
      knowledgeBaseName: item.knowledgeBaseName,
      images: mapImageList(item.images, aliases),
    })),
  };
}

export async function prepareChunksResult(result, credentials, scope) {
  const allImages = (result.chunks ?? []).flatMap(chunk => chunk.images ?? []);
  const aliases = await buildImageAliases(allImages, credentials, scope);
  return {
    ...result,
    chunks: (result.chunks ?? []).map(chunk => ({
      ...chunk,
      content: rewriteMarkdownImages(chunk.content, aliases),
      images: mapImageList(chunk.images, aliases),
    })),
  };
}

export async function prepareWikiPageResult(result, credentials, scope) {
  const page = result?.page;
  if (!page || typeof page !== 'object') return result;
  const aliases = await buildImageAliases(page.images ?? [], credentials, scope);
  return {
    ...result,
    page: {
      ...page,
      content: rewriteMarkdownImages(page.content, aliases),
      images: mapImageList(page.images, aliases),
    },
  };
}

function admitBrowser(connection, request) {
  // DSH 0.3.0 由 Connection 的 shared Fetch handler 在调用本 handler 之前
  // 完成 owner peer 鉴权（peer.principal.kind === 'owner'）。此处不应再用
  // peer 对象身份与 connection.browserPeer 比较：网络请求经 authentication
  // 认证后得到的是独立的 owner Peer，而非 browserPeer 单例，旧写法会把所有
  // 真实浏览器请求误判为 403，导致设置页保存失败。
  // 保留对 connection.admit 的调用以维持对受信任来源/已注销状态的检查。
  const admission = connection.admit({ headers: request.headers });
  if ('rejection' in admission) return admission.rejection;
  const peer = admission.peer;
  // DSH 0.3.0 的网络请求经 authentication 认证后得到独立的 owner Peer，
  // 不等于 browserPeer 单例；旧写法只认 browserPeer 会把真实浏览器请求误判
  // 为 403，导致设置页保存失败。这里同时接受：进程内 browserPeer，或任何
  // principal.kind === 'owner' 的认证 Peer。
  if (peer !== connection.browserPeer && peer?.principal?.kind !== 'owner') return 403;
  return null;
}

const memoryImageAliases = new Map();

function unpackAliasRecord(entry) {
  if (typeof entry === 'string') return { token: entry, ownerUserId: '' };
  if (entry && typeof entry === 'object' && typeof entry.token === 'string') {
    return {
      token: entry.token,
      ownerUserId: typeof entry.ownerUserId === 'string' ? entry.ownerUserId : '',
    };
  }
  return null;
}

export async function registerShortImageUrls(credentials, images, ownerUserId = '') {
  const list = Array.isArray(images) ? images : [];
  const cleanOwner = typeof ownerUserId === 'string' ? ownerUserId.trim() : '';
  const entries = [];
  for (const img of list) {
    if (!img?.path) continue;
    const match = /\btoken=([A-Za-z0-9_-]{1,6000})$/.exec(img.path);
    if (!match) continue;
    const token = match[1];
    let shortId;
    for (const [k, v] of memoryImageAliases) {
      const unpacked = unpackAliasRecord(v);
      if (unpacked && unpacked.token === token && unpacked.ownerUserId === cleanOwner) {
        shortId = k;
        break;
      }
    }
    if (!shortId) {
      shortId = randomBytes(4).toString('hex');
      const value = cleanOwner ? { token, ownerUserId: cleanOwner } : token;
      memoryImageAliases.set(shortId, value);
      entries.push([shortId, value]);
    }
    img.shortId = shortId;
    img.shortUrl = `${IMAGE_ROUTE}?id=${shortId}`;
  }
  if (entries.length > 0 && credentials?.modifyRecord) {
    try {
      await credentials.modifyRecord(ALIAS_CREDENTIAL, current => {
        const prev = current?.kind === 'grant' && current.payload && typeof current.payload === 'object'
          ? { ...current.payload }
          : {};
        for (const [k, v] of entries) prev[k] = v;
        const keys = Object.keys(prev);
        if (keys.length > MAX_IMAGE_ALIASES) {
          for (const drop of keys.slice(0, keys.length - MAX_IMAGE_ALIASES)) delete prev[drop];
        }
        return { kind: 'grant', payload: prev };
      });
    } catch {
      // keep in-memory alias even if persistence fails
    }
  }
  return list;
}

async function resolveShortImageToken(credentials, shortId, expectedOwnerUserId = '') {
  if (!SHORT_ID_RE.test(shortId)) return undefined;
  const cleanExpected = typeof expectedOwnerUserId === 'string' ? expectedOwnerUserId.trim() : '';
  const matchOwner = (unpacked) => {
    if (!unpacked) return undefined;
    if (cleanExpected && unpacked.ownerUserId && unpacked.ownerUserId !== cleanExpected) return undefined;
    return unpacked.token;
  };
  if (memoryImageAliases.has(shortId)) {
    return matchOwner(unpackAliasRecord(memoryImageAliases.get(shortId)));
  }
  if (!credentials?.readRecord) return undefined;
  try {
    const record = await credentials.readRecord(ALIAS_CREDENTIAL);
    const map = record?.kind === 'grant' && record.payload && typeof record.payload === 'object'
      ? record.payload
      : null;
    if (map && Object.hasOwn(map, shortId)) {
      const unpacked = unpackAliasRecord(map[shortId]);
      if (unpacked) {
        memoryImageAliases.set(shortId, map[shortId]);
        return matchOwner(unpacked);
      }
    }
  } catch {
    // ignore
  }
  return undefined;
}

function resolveTenantRequestGuard(resolvePolicy, request, { requireAdmin = false } = {}) {
  if (typeof resolvePolicy !== 'function') return { policy: null, errorStatus: 0, errorMessage: '' };
  const policy = resolvePolicy(request);
  if (!policy?.active) return { policy, errorStatus: 0, errorMessage: '' };
  if (!policy.authenticated) {
    return { policy, errorStatus: 401, errorMessage: '请先登录后再访问 WeKnora 知识库。' };
  }
  if (requireAdmin && !policy.isAdmin) {
    return { policy, errorStatus: 403, errorMessage: '仅系统管理员可查看或修改 WeKnora 插件设置。' };
  }
  if (!policy.isAdmin && !policy.pluginAllowed) {
    return { policy, errorStatus: 403, errorMessage: '当前账号未获授权使用 WeKnora 知识库插件。' };
  }
  return { policy, errorStatus: 0, errorMessage: '' };
}

export function createImageHandler({ connection, credentials, scope, getScope, makeClient, resolvePolicy }) {
  const fail = status => new Response(null, { status, headers: PRIVATE_HEADERS });
  return async request => {
    const rejected = admitBrowser(connection, request);
    if (rejected) return fail(rejected);
    const guard = resolveTenantRequestGuard(resolvePolicy, request);
    if (guard.errorStatus) return fail(guard.errorStatus);
    const userScopeId = guard.policy?.active ? (guard.policy.userId || '') : '';
    const params = new URL(request.url).searchParams;
    let token = params.get('token');
    if (!token) {
      const shortId = params.get('id');
      if (shortId) token = await resolveShortImageToken(credentials, shortId, userScopeId);
    }
    if (!token || token.length > MAX_TOKEN_CHARS) return fail(404);
    try {
      const activeScope = typeof getScope === 'function' ? await getScope(userScopeId) : scope;
      const locator = openImage(await mediaKey(credentials), activeScope, token);
      if (!locator) return fail(404);
      const client = await makeClient();
      const image = await client.fetchImage(locator, request.signal);
      if (!IMAGE_TYPES.has(image.mimeType)) return fail(415);
      return new Response(image.bytes, {
        headers: { ...PRIVATE_HEADERS, 'Content-Type': image.mimeType, 'Content-Length': String(image.bytes.byteLength) },
      });
    } catch (error) {
      if (error?.status === 403 || error?.status === 404 || error?.status === 413 || error?.status === 415) {
        return fail(error.status);
      }
      return fail(502);
    }
  };
}

export function createSettingsHandler({ connection, getPublicSettings, updateSettings, resolvePolicy }) {
  const jsonRes = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
  return async request => {
    try {
      const rejected = admitBrowser(connection, request);
      if (rejected) return jsonRes({ ok: false, error: 'Unauthorized' }, rejected);
      const guard = resolveTenantRequestGuard(resolvePolicy, request, { requireAdmin: true });
      if (guard.errorStatus) return jsonRes({ ok: false, error: guard.errorMessage }, guard.errorStatus);
      if (request.method === 'GET') {
        return jsonRes({ ok: true, settings: await getPublicSettings() });
      }
      if (request.method === 'POST') {
        let patch;
        try {
          patch = await request.json();
        } catch {
          return jsonRes({ ok: false, error: 'Invalid JSON body' }, 400);
        }
        if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
          return jsonRes({ ok: false, error: 'Invalid settings payload' }, 400);
        }
        const settings = await updateSettings(patch);
        return jsonRes({ ok: true, settings });
      }
      return jsonRes({ ok: false, error: 'Method not allowed' }, 405);
    } catch (error) {
      return jsonRes({ ok: false, error: error instanceof Error ? error.message : 'Failed to handle settings' }, 500);
    }
  };
}

export function createModeHandler({ connection, getMode, setMode, getModeState, updateModeState, resolvePolicy }) {
  const jsonRes = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
  return async request => {
    const rejected = admitBrowser(connection, request);
    if (rejected) return jsonRes({ ok: false, error: 'Unauthorized' }, rejected);
    const guard = resolveTenantRequestGuard(resolvePolicy, request);
    if (guard.errorStatus) return jsonRes({ ok: false, error: guard.errorMessage }, guard.errorStatus);
    try {
      if (request.method === 'GET') {
        if (typeof getModeState === 'function') {
          const url = new URL(request.url);
          const includeMeta = url.searchParams.get('meta') === '1' || url.searchParams.get('meta') === 'true';
          const conversationId = normalizeConversationKey(
            url.searchParams.get('conversationId') || url.searchParams.get('sessionId') || '',
          );
          const state = await getModeState({ conversationId, includeMeta, signal: request.signal, policy: guard.policy });
          return jsonRes({ ok: true, ...state });
        }
        return jsonRes({ ok: true, enabled: Boolean(getMode()) });
      }
      if (request.method === 'POST') {
        let body;
        try {
          body = await request.json();
        } catch {
          return jsonRes({ ok: false, error: 'Invalid JSON body' }, 400);
        }
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
          return jsonRes({ ok: false, error: 'Invalid mode payload' }, 400);
        }
        if (typeof updateModeState === 'function') {
          const url = new URL(request.url);
          const conversationId = normalizeConversationKey(
            body.conversationId || body.sessionId || url.searchParams.get('conversationId') || url.searchParams.get('sessionId') || '',
          );
          const state = await updateModeState(body, { conversationId, policy: guard.policy });
          return jsonRes({ ok: true, ...state });
        }
        const enabled = Boolean(body?.enabled);
        setMode(enabled);
        return jsonRes({ ok: true, enabled });
      }
      return jsonRes({ ok: false, error: 'Method not allowed' }, 405);
    } catch (error) {
      const status = error?.status === 403 ? 403 : 400;
      return jsonRes({ ok: false, error: error instanceof Error ? error.message : 'Mode update failed' }, status);
    }
  };
}

export function createTestHandler({ connection, testConnection, resolvePolicy }) {
  const jsonRes = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
  return async request => {
    try {
      const rejected = admitBrowser(connection, request);
      if (rejected) return jsonRes({ ok: false, error: 'Unauthorized' }, rejected);
      const guard = resolveTenantRequestGuard(resolvePolicy, request, { requireAdmin: true });
      if (guard.errorStatus) return jsonRes({ ok: false, error: guard.errorMessage }, guard.errorStatus);
      let draft = {};
      try {
        const parsed = await request.json();
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) draft = parsed;
      } catch {
        // empty body is allowed; tests current saved config
      }
      const result = await testConnection(draft, request.signal);
      return jsonRes(result, 200);
    } catch (error) {
      return jsonRes({ ok: false, error: error instanceof Error ? error.message : 'Connection test failed' }, 200);
    }
  };
}

export function createWorkbenchHandler({ connection, handlers, resolvePolicy }) {
  const jsonRes = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
  return async request => {
    const rejected = admitBrowser(connection, request);
    if (rejected) return jsonRes({ ok: false, error: 'Unauthorized' }, rejected);
    const guard = resolveTenantRequestGuard(resolvePolicy, request);
    if (guard.errorStatus) return jsonRes({ ok: false, error: guard.errorMessage }, guard.errorStatus);
    const policy = guard.policy;
    try {
      const url = new URL(request.url);
      const action = url.searchParams.get('action') || '';
      if (request.method === 'GET') {
        if (action === 'download' && typeof handlers.download === 'function') {
          const file = await handlers.download(url.searchParams, request.signal, policy);
          const inline = url.searchParams.get('inline') === '1' || url.searchParams.get('inline') === 'true';
          const requestedName = (url.searchParams.get('fileName') || '').replace(/[\r\n"\\/]+/gu, ' ').trim();
          let contentType = file.contentType || 'application/octet-stream';
          if (inline && requestedName.toLowerCase().endsWith('.pdf') && !contentType.toLowerCase().includes('pdf')) {
            contentType = 'application/pdf';
          }
          const headers = {
            ...PRIVATE_HEADERS,
            'Content-Type': contentType,
            'Content-Length': String(file.bytes.byteLength),
          };
          if (inline) {
            const safeName = requestedName || 'document.pdf';
            const asciiFallback = safeName.replace(/[^\x20-\x7E]/gu, '_').replace(/"/gu, '') || 'document.pdf';
            headers['Content-Disposition'] = `inline; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(safeName)}`;
          } else if (file.contentDisposition) {
            headers['Content-Disposition'] = file.contentDisposition;
          }
          return new Response(file.bytes, { status: 200, headers });
        }
        const result = await handlers.get(action, url.searchParams, request.signal, policy);
        return jsonRes({ ok: true, ...result }, 200);
      }
      if (request.method === 'DELETE') {
        const result = await handlers.del(action, url.searchParams, request.signal, policy);
        return jsonRes({ ok: true, ...result }, 200);
      }
      if (request.method === 'POST') {
        const contentType = request.headers.get('content-type') || '';
        if (contentType.toLowerCase().includes('multipart/form-data')) {
          const form = await request.formData();
          const result = await handlers.upload(form, request.signal, policy);
          return jsonRes({ ok: true, ...result }, 200);
        }
        let body = {};
        try {
          const parsed = await request.json();
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) body = parsed;
        } catch {
          return jsonRes({ ok: false, error: 'Invalid JSON body' }, 400);
        }
        const postAction = typeof body.action === 'string' && body.action ? body.action : action;
        const result = await handlers.post(postAction, body, request.signal, policy);
        return jsonRes({ ok: true, ...result }, 200);
      }
      return jsonRes({ ok: false, error: 'Method not allowed' }, 405);
    } catch (error) {
      const status = error?.status === 403 ? 403 : 200;
      return jsonRes({ ok: false, error: error instanceof Error ? error.message : 'Workbench request failed' }, status);
    }
  };
}
