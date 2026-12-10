import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export const IMAGE_ROUTE = '/api/weknora-visual/image';
const MEDIA_CREDENTIAL = 'weknora-visual/image-tokens';
const MAX_TOKEN_CHARS = 6_000;
const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif']);
const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store',
  'Content-Security-Policy': "sandbox; default-src 'none'",
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
};

const MD_IMAGE_PATTERN = /(?<!\\)!\[((?:\\.|[^\]\\])*)\]\(\s*(?:<([^<>\r\n]+)>|((?:\\.|\([^()\s]*\)|[^()\s\\])+))(\s+(?:"[^"\r\n]*"|'[^'\r\n]*'|\([^()\r\n]*\)))?\s*\)/g;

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

// WeKnora embeds inline citation markers in the answer stream as HTML-like tags:
//   <kb doc="..." chunk_id="..." kb_id="..." />   (self-closing, document chunk)
//   <ref id="chunk...">...</ref>                  (paired, chunk reference)
// Some models also emit <think>...</think> reasoning blocks into answer text.
// Strip these cleanly while avoiding stray double spaces.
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

export function createImageHandler({ connection, credentials, scope, makeClient }) {
  const fail = status => new Response(null, { status, headers: PRIVATE_HEADERS });
  return async request => {
    const admission = connection.admit({ headers: request.headers });
    if ('rejection' in admission) return fail(admission.rejection);
    if (admission.peer !== connection.browserPeer) return fail(403);
    const token = new URL(request.url).searchParams.get('token');
    if (!token || token.length > MAX_TOKEN_CHARS) return fail(404);
    try {
      const locator = openImage(await mediaKey(credentials), scope, token);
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
