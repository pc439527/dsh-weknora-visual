import { createHash } from 'node:crypto';
import Schema from '@deepseek-ai/schemastery';
import {
  createImageHandler,
  createModeHandler,
  createSettingsHandler,
  createTestHandler,
  createWorkbenchHandler,
  DEFAULT_MODE_SESSION_KEY,
  IMAGE_ROUTE,
  loadModeState,
  loadModeStore,
  loadSavedSettings,
  maskSecret,
  MODE_ROUTE,
  normalizeConversationKey,
  normalizeModeState,
  normalizeWorkbenchActions,
  prepareChunksResult,
  prepareResult,
  prepareSearchResult,
  prepareWikiPageResult,
  registerShortImageUrls,
  saveModeStorePatch,
  saveSettings,
  SETTINGS_ROUTE,
  TEST_ROUTE,
  WORKBENCH_ROUTE,
} from './host.js';
import { createWeknoraClient, normalizeBaseUrl, WeknoraError } from './weknora.js';
import { parseXlsxBuffer } from './xlsx-preview.js';

export const name = 'weknora-visual';
// connection.admit() 内部访问 connection.authentication 子服务；Cordis 要求
// 显式 inject 才能从本插件 fiber 读取该子服务，否则会在每次请求时报
// "cannot get property connection.authentication without inject"。
export const inject = ['commands', 'connection', 'connection.authentication', 'credentials', 'tools', 'systemPrompt'];

export const Config = Schema.object({
  baseUrl: Schema.string().default('').description('WeKnora 服务地址（可带或不带 /api/v1 后缀，例如 https://weknora.example.com）'),
  apiKey: Schema.string().role('secret').default('').description('WeKnora API Key（直接在此填写，留空则自动读取下方凭证引用）'),
  apiKeyEnv: Schema.string().pattern(/^[A-Za-z_][A-Za-z0-9_]*$/)
    .role('credential-ref').default('WEKNORA_API_KEY').description('DSH 凭证名称或环境变量名（上方 API Key 留空时生效）'),
  tenantId: Schema.string().default('').description('可选：WeKnora 租户 ID（X-Tenant-ID）'),
  knowledgeBaseIds: Schema.array(Schema.string()).default([]).description('可选：限定默认检索的知识库 ID 列表；留空则使用当前 Key 可见的全部知识库'),
  storageOrigins: Schema.array(Schema.string()).default([]).description('可选：允许加载外部公开图片的 HTTPS 源地址列表'),
  defaultSearchCount: Schema.number().step(1).min(1).max(20).default(6).description('纯检索（/weknora-search）默认返回切片数'),
  defaultChatMode: Schema.union(['knowledge', 'agent']).default('knowledge').description('默认问答模式：knowledge（标准 RAG）或 agent（智能体对话）'),
  defaultAgentId: Schema.string().default('').description('可选：默认使用的 WeKnora 智能体 ID（agent 模式生效）'),
  webSearchEnabled: Schema.boolean().default(false).description('默认开启联网搜索（需 WeKnora 服务端支持）'),
  allowWrite: Schema.boolean().default(false).description('允许写入知识库（只读保护开关，默认关闭；开启后才允许 /weknora-save 与写入类工具）'),
  requestTimeoutMs: Schema.number().step(1).min(1_000).max(120_000).default(30_000).description('普通接口请求超时（毫秒）'),
  chatTimeoutMs: Schema.number().step(1).min(5_000).max(900_000).default(180_000).description('知识库问答总超时（毫秒）'),
  streamIdleTimeoutMs: Schema.number().step(1).min(5_000).max(300_000).default(60_000).description('问答流无新数据空闲超时（毫秒）'),
});

const TOOL_IMAGE_ITEM = {
  type: 'object',
  properties: {
    source: { type: 'string' },
    alt: { type: 'string' },
    path: { type: 'string' },
    shortId: { type: 'string' },
    shortUrl: { type: 'string' },
    title: { type: 'string' },
  },
  required: ['source', 'alt', 'path'],
};

const TOOL_ASK_OUTPUT = {
  type: 'object',
  properties: {
    answer: { type: 'string' },
    sources: { type: 'array', items: { type: 'string' } },
    imageCount: { type: 'number' },
    images: { type: 'array', items: TOOL_IMAGE_ITEM },
    sessionId: { type: 'string' },
    mode: { type: 'string' },
    noMatch: { type: 'boolean' },
    truncated: { type: 'boolean' },
  },
  required: ['answer', 'sources', 'imageCount', 'noMatch', 'truncated'],
  additionalProperties: false,
};

const TOOL_SEARCH_OUTPUT = {
  type: 'object',
  properties: {
    query: { type: 'string' },
    knowledgeBases: { type: 'array', items: { type: 'string' } },
    results: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          excerpt: { type: 'string' },
          knowledgeBase: { type: 'string' },
          score: { type: 'number' },
          imageCount: { type: 'number' },
        },
        required: ['title', 'excerpt', 'knowledgeBase', 'imageCount'],
      },
    },
    images: { type: 'array', items: TOOL_IMAGE_ITEM },
  },
  required: ['query', 'results'],
  additionalProperties: false,
};

const TOOL_KBS_OUTPUT = {
  type: 'object',
  properties: {
    knowledgeBases: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          description: { type: 'string' },
          type: { type: 'string' },
        },
        required: ['id', 'name'],
      },
    },
  },
  required: ['knowledgeBases'],
  additionalProperties: false,
};

const TOOL_DOCS_OUTPUT = {
  type: 'object',
  properties: {
    knowledgeBase: { type: 'string' },
    knowledgeBaseId: { type: 'string' },
    isFaq: { type: 'boolean' },
    total: { type: 'number' },
    documents: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          type: { type: 'string' },
          parseStatus: { type: 'string' },
          chunkCount: { type: 'number' },
        },
        required: ['id', 'title'],
      },
    },
    tags: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
        },
        required: ['id', 'name'],
      },
    },
  },
  required: ['knowledgeBase', 'knowledgeBaseId', 'total', 'documents'],
  additionalProperties: false,
};

const TOOL_CHUNKS_OUTPUT = {
  type: 'object',
  properties: {
    knowledgeId: { type: 'string' },
    total: { type: 'number' },
    chunks: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          index: { type: 'number' },
          content: { type: 'string' },
        },
        required: ['id', 'index', 'content'],
      },
    },
    images: { type: 'array', items: TOOL_IMAGE_ITEM },
  },
  required: ['knowledgeId', 'total', 'chunks'],
  additionalProperties: false,
};

const TOOL_WIKI_LIST_OUTPUT = {
  type: 'object',
  properties: {
    knowledgeBase: { type: 'string' },
    knowledgeBaseId: { type: 'string' },
    total: { type: 'number' },
    pages: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          slug: { type: 'string' },
          title: { type: 'string' },
          pageType: { type: 'string' },
          folderName: { type: 'string' },
          summary: { type: 'string' },
        },
        required: ['slug', 'title'],
      },
    },
  },
  required: ['knowledgeBase', 'knowledgeBaseId', 'total', 'pages'],
  additionalProperties: false,
};

const TOOL_WIKI_READ_OUTPUT = {
  type: 'object',
  properties: {
    knowledgeBase: { type: 'string' },
    knowledgeBaseId: { type: 'string' },
    slug: { type: 'string' },
    title: { type: 'string' },
    pageType: { type: 'string' },
    content: { type: 'string' },
    truncated: { type: 'boolean' },
    outLinks: { type: 'array', items: { type: 'string' } },
    inLinks: { type: 'array', items: { type: 'string' } },
    images: { type: 'array', items: TOOL_IMAGE_ITEM },
  },
  required: ['knowledgeBase', 'knowledgeBaseId', 'slug', 'title', 'content', 'outLinks', 'inLinks'],
  additionalProperties: false,
};

const TOOL_GRAPH_SEARCH_OUTPUT = {
  type: 'object',
  properties: {
    knowledgeBase: { type: 'string' },
    knowledgeBaseId: { type: 'string' },
    query: { type: 'string' },
    nodeCount: { type: 'number' },
    edgeCount: { type: 'number' },
    nodes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          slug: { type: 'string' },
          title: { type: 'string' },
          pageType: { type: 'string' },
          group: { type: 'string' },
        },
        required: ['id', 'title'],
      },
    },
    edges: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          source: { type: 'string' },
          target: { type: 'string' },
          label: { type: 'string' },
        },
        required: ['source', 'target'],
      },
    },
  },
  required: ['knowledgeBase', 'knowledgeBaseId', 'nodeCount', 'edgeCount', 'nodes', 'edges'],
  additionalProperties: false,
};

const TOOL_SAVE_OUTPUT = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    title: { type: 'string' },
    type: { type: 'string' },
    knowledgeBase: { type: 'string' },
    knowledgeBaseId: { type: 'string' },
    parseStatus: { type: 'string' },
    url: { type: 'string' },
  },
  required: ['id', 'title', 'type', 'knowledgeBase', 'knowledgeBaseId', 'parseStatus'],
  additionalProperties: false,
};

const ERRORS = {
  MISSING_BASE_URL: '尚未配置 WeKnora 服务地址（baseUrl）。请打开 DSH「设置 → WeKnora 知识库」填写后重试。',
  MISSING_CREDENTIAL: '尚未配置 WeKnora API Key。请打开 DSH「设置 → WeKnora 知识库」填写 API Key，或在 DSH 凭证管理中配置 WEKNORA_API_KEY。',
  INVALID_CONFIG: 'WeKnora 配置无效，请检查服务地址、租户 ID 或外部图片源配置。',
  INVALID_QUERY: '请输入要查询的问题或关键词。',
  WRITE_DISABLED: '当前处于只读保护模式，未开启知识库写入权限。请打开 DSH「设置 → WeKnora 知识库」开启「允许写入知识库」开关后重试。',
  TENANT_PLUGIN_DENIED: '当前账号未获授权使用 WeKnora 知识库插件，请联系管理员在多租户控制台开通。',
  TENANT_NO_KB_AUTHORIZED: '当前账号尚未获授权访问任何 WeKnora 知识库空间，请联系管理员在多租户控制台分配。',
  TENANT_WRITE_DENIED: '当前账号仅有知识库只读权限，无权写入、上传或删除知识库内容。',
  TENANT_ADMIN_ONLY: '该操作仅限系统管理员执行。',
  MODE_DISABLED: '当前会话未开启 WeKnora 知识库开关。',
  MODE_SESSION_UNAVAILABLE: 'WeKnora 无法识别本次工具调用所属的会话。',
  UNAUTHORIZED_KNOWLEDGE_BASE: '指定的知识库不存在，或当前 API Key 无权访问。可先运行 /weknora-kbs 查看可用知识库。',
  NO_KNOWLEDGE_BASES: '当前 API Key 下没有可用的知识库。',
  NETWORK_ERROR: '无法连接到 WeKnora 服务器，请检查服务地址与网络状态。',
  INVALID_RESPONSE: 'WeKnora 返回了无法解析的响应格式。',
  CHAT_ERROR: 'WeKnora 无法完成此次回答，请检查服务端模型或检索配置。',
  INCOMPLETE_STREAM: 'WeKnora 回答流在完成前中断，请重试。',
  TIMEOUT: 'WeKnora 请求超时，请稍后重试或改用 /weknora-search 进行快速检索。',
  CANCELLED: 'WeKnora 查询已取消。',
};

function messageFor(error, signal) {
  if (signal?.aborted) return ERRORS.CANCELLED;
  if (error instanceof WeknoraError) {
    if (error.code === 'TENANT_PLUGIN_DENIED'
      || error.code === 'TENANT_NO_KB_AUTHORIZED'
      || error.code === 'TENANT_WRITE_DENIED'
      || error.code === 'TENANT_ADMIN_ONLY') {
      return error.detail || error.message || ERRORS[error.code];
    }
    if (error.code === 'UNAUTHORIZED_KNOWLEDGE_BASE' && error.status === 403 && error.message) {
      return error.message;
    }
    if (error.status === 401) return 'WeKnora 拒绝了当前 API Key（401），请检查设置中的密钥。';
    if (error.status === 403) return 'WeKnora 拒绝访问（403），请检查该 Key 是否具有检索与问答权限。';
    if (error.status === 429) return 'WeKnora 请求频率受限（429），请稍后再试。';
    const base = ERRORS[error.code] ?? 'WeKnora 请求失败。';
    return error.detail ? `${base}\n详情：${error.detail}` : base;
  }
  return 'WeKnora 插件无法完成此次查询。';
}

const PLUGIN_BRIDGE_SYMBOL = Symbol.for('dsh.plugin.bridge.v1');
const UNRESTRICTED_POLICY = Object.freeze({
  active: false,
  authenticated: true,
  userId: '',
  username: '',
  role: 'none',
  isAdmin: true,
  pluginAllowed: true,
  allowedKnowledgeBases: null,
  allowWrite: true,
});

export function parseCommandArgs(rawInput) {
  const input = typeof rawInput === 'string' ? rawInput.trim() : '';
  const knowledgeBaseIds = [];
  const tagIds = [];
  let matchCount;
  let forceNew = false;
  let sessionId;
  let mode;
  let agentId;
  let webSearchEnabled;
  let title;
  let rest = input;

  while (rest) {
    const kbMatch = /^(?:--kb|-k)(?:=|\s+)(?:"([^"]+)"|'([^']+)'|(\S+))(?:\s+|$)/u.exec(rest);
    if (kbMatch) {
      const value = kbMatch[1] ?? kbMatch[2] ?? kbMatch[3] ?? '';
      for (const item of value.split(',').map(s => s.trim()).filter(Boolean)) {
        knowledgeBaseIds.push(item);
      }
      rest = rest.slice(kbMatch[0].length);
      continue;
    }
    const tagMatch = /^(?:--tag|-t)(?:=|\s+)(?:"([^"]+)"|'([^']+)'|(\S+))(?:\s+|$)/u.exec(rest);
    if (tagMatch) {
      const value = tagMatch[1] ?? tagMatch[2] ?? tagMatch[3] ?? '';
      for (const item of value.split(',').map(s => s.trim()).filter(Boolean)) {
        tagIds.push(item);
      }
      rest = rest.slice(tagMatch[0].length);
      continue;
    }
    const topMatch = /^(?:--top|-n)(?:=|\s+)(\d+)(?:\s+|$)/u.exec(rest);
    if (topMatch) {
      matchCount = Math.min(20, Math.max(1, Number.parseInt(topMatch[1], 10)));
      rest = rest.slice(topMatch[0].length);
      continue;
    }
    const newMatch = /^--new(?:\s+|$)/u.exec(rest);
    if (newMatch) {
      forceNew = true;
      rest = rest.slice(newMatch[0].length);
      continue;
    }
    const sessionMatch = /^--session(?:=|\s+)(?:"([^"]+)"|'([^']+)'|(\S+))(?:\s+|$)/u.exec(rest);
    if (sessionMatch) {
      const value = (sessionMatch[1] ?? sessionMatch[2] ?? sessionMatch[3] ?? '').trim();
      if (value) sessionId = value;
      rest = rest.slice(sessionMatch[0].length);
      continue;
    }
    const webMatch = /^--web(?:\s+|$)/u.exec(rest);
    if (webMatch) {
      webSearchEnabled = true;
      rest = rest.slice(webMatch[0].length);
      continue;
    }
    const noWebMatch = /^--no-web(?:\s+|$)/u.exec(rest);
    if (noWebMatch) {
      webSearchEnabled = false;
      rest = rest.slice(noWebMatch[0].length);
      continue;
    }
    const modeMatch = /^--mode(?:=|\s+)(knowledge|agent)(?:\s+|$)/iu.exec(rest);
    if (modeMatch) {
      mode = modeMatch[1].toLowerCase();
      rest = rest.slice(modeMatch[0].length);
      continue;
    }
    const agentMatch = /^--agent(?:=|\s+)(?:"([^"]+)"|'([^']+)'|(\S+))(?:\s+|$)/u.exec(rest);
    if (agentMatch) {
      const value = (agentMatch[1] ?? agentMatch[2] ?? agentMatch[3] ?? '').trim();
      if (value) {
        agentId = value;
        mode = 'agent';
      }
      rest = rest.slice(agentMatch[0].length);
      continue;
    }
    const titleMatch = /^--title(?:=|\s+)(?:"([^"]+)"|'([^']+)'|(\S+))(?:\s+|$)/u.exec(rest);
    if (titleMatch) {
      const value = (titleMatch[1] ?? titleMatch[2] ?? titleMatch[3] ?? '').trim();
      if (value) title = value;
      rest = rest.slice(titleMatch[0].length);
      continue;
    }
    break;
  }

  return {
    query: rest.trim(),
    knowledgeBaseIds: knowledgeBaseIds.length ? knowledgeBaseIds : undefined,
    matchCount,
    tagIds: tagIds.length ? tagIds : undefined,
    forceNew,
    sessionId,
    mode,
    agentId,
    webSearchEnabled,
    title,
  };
}

function formatImageLabel(img, index = 0) {
  const raw = (img?.alt || img?.title || `知识库配图${index + 1}`).replace(/[\r\n|]/g, ' ').trim();
  return (raw || `知识库配图${index + 1}`).slice(0, 80);
}

function annotateInlineImageRefs(text, images) {
  if (typeof text !== 'string' || !text) return text;
  const imgs = Array.isArray(images) ? images.filter(img => img?.source && img?.shortId) : [];
  if (!imgs.length) return text;
  const bySource = new Map(imgs.map((img, i) => [img.source, { img, index: i }]));
  return text.replace(
    /(?<!\\)!\[((?:\\.|[^\]\\])*)\]\(\s*(?:<([^<>\r\n]+)>|((?:\\.|\([^()\s]*\)|[^()\s\\])+))(?:\s+(?:"[^"\r\n]*"|'[^'\r\n]*'|\([^()\r\n]*\)))?\s*\)/g,
    (full, alt, angled, bare) => {
      const entry = bySource.get(angled ?? bare);
      if (!entry) return full;
      const cleanAlt = typeof alt === 'string' ? alt.replace(/[\r\n|]/g, ' ').trim() : '';
      const label = formatImageLabel({ ...entry.img, alt: entry.img.alt || cleanAlt }, entry.index);
      return `\n\`\`\`weknora-image\nweknora-image:${entry.img.shortId} | ${label}\n\`\`\`\n`;
    },
  );
}

function formatInlineImageNote(images) {
  const imgs = Array.isArray(images) ? images.filter(img => img?.shortId) : [];
  if (!imgs.length) return '';
  const blocks = imgs.map((img, i) => {
    const label = formatImageLabel(img, i);
    return `\`\`\`weknora-image\nweknora-image:${img.shortId} | ${label}\n\`\`\``;
  }).join('\n');
  return [
    '',
    '',
    '[图文并茂回答要求 / Illustrated Reply Requirement — 必须遵守]',
    '工具调用面板默认折叠，用户看不到工具内部的缩略图。为了让用户在正文中直接看到图文并茂的回答：',
    '1. 只要下方知识库原图与回答内容相关，**必须**精选最相关的 1~6 张原图，直接插入到回答正文对应步骤或段落之后（严禁仅在文字中写“见截图/如图”而不嵌图）。',
    '2. 嵌图**必须**使用下方的 `weknora-image` 代码块格式（前端会自动将其渲染为正文高清原图并支持点击放大），可将 `|` 后面的图注改写为简明中文说明。',
    '3. **严禁**使用 Markdown `![]()` 语法（会被系统拦截无法预览），**严禁**执行 curl/shell 命令下载图片。',
    '',
    '可用知识库原图清单：',
    blocks,
  ].join('\n');
}

function summarizeKb(row, configuredSet) {
  return {
    id: row.id,
    name: typeof row.name === 'string' && row.name.trim() ? row.name.trim() : row.id,
    description: typeof row.description === 'string' ? row.description.trim() : '',
    type: typeof row.type === 'string' ? row.type : '',
    knowledgeCount: typeof row.knowledge_count === 'number' ? row.knowledge_count
      : (typeof row.document_count === 'number' ? row.document_count : undefined),
    chunkCount: typeof row.chunk_count === 'number' ? row.chunk_count : undefined,
    selected: configuredSet.size === 0 || configuredSet.has(row.id),
  };
}

function safeNormalizeUrl(value) {
  if (!value) return '';
  try {
    return normalizeBaseUrl(value);
  } catch {
    return '';
  }
}

function extractConversationKey(source) {
  if (!source || typeof source !== 'object') return '';
  const raw = source.agent?.id
    || source.conversationId
    || source.convId
    || source.sessionId
    || source.threadId
    || source.chatId
    || source.conversation?.id
    || source.session?.id
    || source.thread?.id
    || source.chat?.id
    || source.context?.conversationId
    || source.context?.sessionId
    || source.context?.id
    || source.meta?.conversationId
    || source.meta?.sessionId
    || '';
  return normalizeConversationKey(raw);
}

export function apply(ctx, config) {
  let savedOverrides = null;
  let cachedClient = null;
  let cachedClientKey = '';
  const MAX_TRACKED_SESSIONS = 50;
  const sessionsByConversation = new Map();
  let cachedCapabilities = undefined;
  let cachedModeStore = null;
  let cachedEffectiveConfig = null;
  const kbNameById = new Map();
  const docKbById = new Map();
  const kbEnabledConversations = new Set();
  let disposed = false;
  let activeToolDisposers = [];

  const getMultiTenancyBridge = () => {
    let candidate;
    try {
      candidate = (typeof ctx.get === 'function' ? ctx.get('multiTenancy') : undefined)
        ?? globalThis[PLUGIN_BRIDGE_SYMBOL]?.multiTenancy;
    } catch {
      candidate = globalThis[PLUGIN_BRIDGE_SYMBOL]?.multiTenancy;
    }
    if (!candidate || typeof candidate.isEnabled !== 'function') return null;
    try {
      return candidate.isEnabled() ? candidate : null;
    } catch {
      return null;
    }
  };

  const normalizeTenantPolicy = (raw) => {
    if (!raw || typeof raw !== 'object' || !raw.active) return UNRESTRICTED_POLICY;
    return {
      active: true,
      authenticated: Boolean(raw.authenticated),
      userId: typeof raw.userId === 'string' ? raw.userId : '',
      username: typeof raw.username === 'string' ? raw.username : '',
      role: raw.role === 'admin' || raw.role === 'user' ? raw.role : 'none',
      isAdmin: Boolean(raw.isAdmin),
      pluginAllowed: Boolean(raw.pluginAllowed),
      allowedKnowledgeBases: raw.allowedKnowledgeBases === null
        ? null
        : (Array.isArray(raw.allowedKnowledgeBases)
          ? [...new Set(raw.allowedKnowledgeBases.map(s => String(s ?? '').trim()).filter(Boolean))]
          : []),
      allowWrite: Boolean(raw.allowWrite),
    };
  };

  const resolveRequestTenantPolicy = (request) => {
    const bridge = getMultiTenancyBridge();
    if (!bridge || typeof bridge.getKnowledgePolicyForRequest !== 'function') return UNRESTRICTED_POLICY;
    try {
      return normalizeTenantPolicy(bridge.getKnowledgePolicyForRequest(request));
    } catch {
      return UNRESTRICTED_POLICY;
    }
  };

  const resolveSessionTenantPolicy = (convKey) => {
    const bridge = getMultiTenancyBridge();
    if (!bridge || typeof bridge.getKnowledgePolicyForSession !== 'function') return UNRESTRICTED_POLICY;
    try {
      return normalizeTenantPolicy(bridge.getKnowledgePolicyForSession(convKey || ''));
    } catch {
      return UNRESTRICTED_POLICY;
    }
  };

  const getAllowedKbSet = (policy) => {
    if (!policy?.active || policy.allowedKnowledgeBases === null) return null;
    return new Set(policy.allowedKnowledgeBases);
  };

  const assertTenantPluginAllowed = (policy) => {
    if (!policy?.active) return;
    if (!policy.authenticated || !policy.pluginAllowed) {
      throw new WeknoraError('TENANT_PLUGIN_DENIED', ERRORS.TENANT_PLUGIN_DENIED, 403);
    }
  };

  const assertTenantWriteAllowed = (policy, { requireAdmin = false } = {}) => {
    if (!policy?.active) return;
    assertTenantPluginAllowed(policy);
    if (requireAdmin && !policy.isAdmin) {
      throw new WeknoraError('TENANT_ADMIN_ONLY', ERRORS.TENANT_ADMIN_ONLY, 403);
    }
    if (!policy.isAdmin && !policy.allowWrite) {
      throw new WeknoraError('TENANT_WRITE_DENIED', ERRORS.TENANT_WRITE_DENIED, 403);
    }
  };

  const filterKbRowsForPolicy = (rows, policy) => {
    const list = Array.isArray(rows) ? rows : [];
    const allowedSet = getAllowedKbSet(policy);
    if (allowedSet === null) return list;
    return list.filter(row => row && allowedSet.has(row.id));
  };

  const rememberDocKb = (docId, kbId) => {
    const cleanDoc = typeof docId === 'string' ? docId.trim() : '';
    const cleanKb = typeof kbId === 'string' ? kbId.trim() : '';
    if (!cleanDoc || !cleanKb) return;
    docKbById.delete(cleanDoc);
    docKbById.set(cleanDoc, cleanKb);
    if (docKbById.size > 2_000) {
      const oldest = docKbById.keys().next().value;
      docKbById.delete(oldest);
    }
  };

  const userScopeFor = (policy) => (policy?.active && policy.userId ? policy.userId : '');

  const rememberKbRows = (rows) => {
    if (!Array.isArray(rows)) return;
    for (const row of rows) {
      if (row && typeof row.id === 'string' && row.id.trim()) {
        const label = typeof row.name === 'string' && row.name.trim() ? row.name.trim() : row.id.trim();
        kbNameById.set(row.id.trim(), label);
      }
    }
  };

  const trackEnabledConversation = (convKey) => {
    if (!convKey) return;
    kbEnabledConversations.delete(convKey);
    kbEnabledConversations.add(convKey);
    if (kbEnabledConversations.size > 200) {
      const oldest = kbEnabledConversations.values().next().value;
      kbEnabledConversations.delete(oldest);
    }
  };

  const rememberSession = (convKey, sessionId) => {
    if (!sessionId) return;
    const key = convKey || 'default';
    sessionsByConversation.delete(key);
    sessionsByConversation.set(key, sessionId);
    if (sessionsByConversation.size > MAX_TRACKED_SESSIONS) {
      const oldestKey = sessionsByConversation.keys().next().value;
      sessionsByConversation.delete(oldestKey);
    }
  };

  const getSessionModeState = (convKey) => loadModeState(ctx.credentials, convKey);

  const unregisterKbTools = () => {
    for (const dispose of activeToolDisposers) {
      try {
        if (typeof dispose === 'function') dispose();
      } catch {
        // ignore disposer errors
      }
    }
    activeToolDisposers = [];
  };

  const loadOverrides = async () => {
    if (savedOverrides === null) {
      savedOverrides = await loadSavedSettings(ctx.credentials);
    }
    return savedOverrides;
  };

  const getEffectiveConfig = async () => {
    const saved = await loadOverrides();
    const effective = {
      baseUrl: typeof saved.baseUrl === 'string' ? saved.baseUrl : (config.baseUrl ?? ''),
      apiKey: typeof saved.apiKey === 'string' ? saved.apiKey : (config.apiKey ?? ''),
      apiKeyEnv: typeof saved.apiKeyEnv === 'string' && saved.apiKeyEnv ? saved.apiKeyEnv : (config.apiKeyEnv || 'WEKNORA_API_KEY'),
      tenantId: typeof saved.tenantId === 'string' ? saved.tenantId : (config.tenantId ?? ''),
      knowledgeBaseIds: Array.isArray(saved.knowledgeBaseIds) ? saved.knowledgeBaseIds : (config.knowledgeBaseIds ?? []),
      storageOrigins: Array.isArray(saved.storageOrigins) ? saved.storageOrigins : (config.storageOrigins ?? []),
      defaultSearchCount: saved.defaultSearchCount ?? config.defaultSearchCount ?? 6,
      defaultChatMode: saved.defaultChatMode === 'agent' || saved.defaultChatMode === 'knowledge'
        ? saved.defaultChatMode
        : (config.defaultChatMode === 'agent' ? 'agent' : 'knowledge'),
      defaultAgentId: typeof saved.defaultAgentId === 'string' ? saved.defaultAgentId : (config.defaultAgentId ?? ''),
      webSearchEnabled: typeof saved.webSearchEnabled === 'boolean' ? saved.webSearchEnabled : Boolean(config.webSearchEnabled),
      allowWrite: typeof saved.allowWrite === 'boolean' ? saved.allowWrite : Boolean(config.allowWrite),
      workbenchActions: normalizeWorkbenchActions(saved.workbenchActions),
      workbenchNotice: typeof saved.workbenchNotice === 'string' ? saved.workbenchNotice : '',
      requestTimeoutMs: saved.requestTimeoutMs ?? config.requestTimeoutMs ?? 30_000,
      chatTimeoutMs: saved.chatTimeoutMs ?? config.chatTimeoutMs ?? 180_000,
      streamIdleTimeoutMs: saved.streamIdleTimeoutMs ?? config.streamIdleTimeoutMs ?? 60_000,
    };
    cachedEffectiveConfig = effective;
    return effective;
  };

  const resolveApiKey = async (effective) => {
    const direct = typeof effective.apiKey === 'string' ? effective.apiKey.trim() : '';
    if (direct) return { value: direct, source: 'config' };
    const credential = await ctx.credentials.resolve(effective.apiKeyEnv);
    if (credential?.value) return { value: credential.value, source: `credential:${effective.apiKeyEnv}` };
    return { value: '', source: 'none' };
  };

  const computeScope = async (userScopeId = '') => {
    const effective = await getEffectiveConfig();
    const direct = typeof effective.apiKey === 'string' ? effective.apiKey.trim() : '';
    const keyFingerprint = direct
      ? `direct:${createHash('sha256').update(direct).digest('hex').slice(0, 16)}`
      : `env:${effective.apiKeyEnv}`;
    const baseScope = [
      'weknora-visual-image-v2',
      safeNormalizeUrl(effective.baseUrl),
      effective.tenantId ?? '',
      keyFingerprint,
      [...(effective.knowledgeBaseIds ?? [])].sort(),
      [...(effective.storageOrigins ?? [])].sort(),
    ];
    if (typeof userScopeId === 'string' && userScopeId.trim()) {
      baseScope.push(`tenant:${userScopeId.trim()}`);
    }
    return JSON.stringify(baseScope);
  };

  const makeClient = async () => {
    const effective = await getEffectiveConfig();
    if (!effective.baseUrl || !effective.baseUrl.trim()) throw new WeknoraError('MISSING_BASE_URL');
    const { value: apiKey } = await resolveApiKey(effective);
    if (!apiKey) throw new WeknoraError('MISSING_CREDENTIAL');
    const cacheKey = JSON.stringify([
      effective.baseUrl,
      createHash('sha256').update(apiKey).digest('hex').slice(0, 16),
      effective.tenantId,
      effective.knowledgeBaseIds,
      effective.storageOrigins,
      effective.requestTimeoutMs,
      effective.chatTimeoutMs,
      effective.streamIdleTimeoutMs,
    ]);
    if (cachedClient && cachedClientKey === cacheKey) return cachedClient;
    cachedClient = createWeknoraClient({ ...effective, apiKey });
    cachedClientKey = cacheKey;
    return cachedClient;
  };

  const getPublicSettings = async () => {
    const effective = await getEffectiveConfig();
    const keyInfo = await resolveApiKey(effective);
    return {
      baseUrl: effective.baseUrl,
      apiKeyConfigured: Boolean(keyInfo.value),
      apiKeyMasked: maskSecret(keyInfo.value),
      directKeySet: Boolean(effective.apiKey && effective.apiKey.trim()),
      authSource: keyInfo.source,
      apiKeyEnv: effective.apiKeyEnv,
      tenantId: effective.tenantId,
      knowledgeBaseIds: effective.knowledgeBaseIds,
      storageOrigins: effective.storageOrigins,
      defaultSearchCount: effective.defaultSearchCount,
      defaultChatMode: effective.defaultChatMode,
      defaultAgentId: effective.defaultAgentId,
      webSearchEnabled: effective.webSearchEnabled,
      allowWrite: effective.allowWrite,
      workbenchActions: effective.workbenchActions,
      workbenchNotice: effective.workbenchNotice,
      requestTimeoutMs: effective.requestTimeoutMs,
      chatTimeoutMs: effective.chatTimeoutMs,
      streamIdleTimeoutMs: effective.streamIdleTimeoutMs,
    };
  };

  const updateSettings = async (patch) => {
    if (typeof patch.baseUrl === 'string' && patch.baseUrl.trim()) {
      normalizeBaseUrl(patch.baseUrl.trim());
    }
    savedOverrides = await saveSettings(ctx.credentials, patch);
    cachedClient = null;
    cachedClientKey = '';
    cachedCapabilities = undefined;
    sessionsByConversation.clear();
    if (patch.webSearchEnabled === false) {
      const updated = await saveModeStorePatch(ctx.credentials, { clearAllWebSearch: true });
      cachedModeStore = updated.store;
    }
    return getPublicSettings();
  };

  const testConnection = async (draft = {}, signal) => {
    const effective = await getEffectiveConfig();
    const merged = {
      ...effective,
      baseUrl: typeof draft.baseUrl === 'string' && draft.baseUrl.trim() ? draft.baseUrl.trim() : effective.baseUrl,
      apiKey: typeof draft.apiKey === 'string' && draft.apiKey.trim() ? draft.apiKey.trim() : effective.apiKey,
      apiKeyEnv: typeof draft.apiKeyEnv === 'string' && draft.apiKeyEnv.trim() ? draft.apiKeyEnv.trim() : effective.apiKeyEnv,
      tenantId: typeof draft.tenantId === 'string' ? draft.tenantId.trim() : effective.tenantId,
    };
    if (!merged.baseUrl || !merged.baseUrl.trim()) {
      return { ok: false, error: ERRORS.MISSING_BASE_URL };
    }
    const keyInfo = await resolveApiKey(merged);
    if (!keyInfo.value) {
      return { ok: false, error: ERRORS.MISSING_CREDENTIAL };
    }
    try {
      const tempClient = createWeknoraClient({ ...merged, apiKey: keyInfo.value, knowledgeBaseIds: [] });
      const status = await tempClient.checkConnection(signal);
      rememberKbRows(status.knowledgeBases);
      const configuredSet = new Set(effective.knowledgeBaseIds ?? []);
      return {
        ok: true,
        baseUrl: status.baseUrl,
        latencyMs: status.latencyMs,
        knowledgeBases: status.knowledgeBases.map(row => summarizeKb(row, configuredSet)),
        agents: Array.isArray(status.agents) ? status.agents : [],
        capabilities: status.capabilities ?? null,
      };
    } catch (error) {
      return { ok: false, error: messageFor(error, signal) };
    }
  };

  const resolveRuntimeOptions = async (explicit = {}, effective, convKey = '') => {
    const state = await getSessionModeState(convKey);
    const explicitKbs = Array.isArray(explicit.knowledgeBaseIds) && explicit.knowledgeBaseIds.length
      ? explicit.knowledgeBaseIds
      : undefined;
    const runtimeKbs = Array.isArray(state.knowledgeBaseIds) && state.knowledgeBaseIds.length
      ? state.knowledgeBaseIds
      : undefined;
    const knowledgeBaseIds = explicitKbs ?? runtimeKbs;
    const mode = explicit.mode ?? (explicit.agentId ? 'agent' : (state.chatMode ?? effective.defaultChatMode));
    const effectiveAgentId = state.agentId !== null ? state.agentId : effective.defaultAgentId;
    const agentId = explicit.agentId ?? (mode === 'agent' && effectiveAgentId ? effectiveAgentId : undefined);
    const webSearchEnabled = explicit.webSearchEnabled ?? (state.webSearchEnabled !== null ? state.webSearchEnabled : effective.webSearchEnabled);
    return { knowledgeBaseIds, mode, agentId, webSearchEnabled };
  };

  const resolveDefaultSingleKb = async (explicitKbTarget, convKey = '') => {
    if (typeof explicitKbTarget === 'string' && explicitKbTarget.trim()) return explicitKbTarget.trim();
    const state = await getSessionModeState(convKey);
    if (Array.isArray(state.knowledgeBaseIds) && state.knowledgeBaseIds.length > 0) {
      return state.knowledgeBaseIds[0];
    }
    const effective = await getEffectiveConfig();
    return effective.knowledgeBaseIds?.[0] || '';
  };

  const ensureSessionKbEnabled = async (toolCtx) => {
    const convKey = normalizeConversationKey(toolCtx?.agent?.id) || extractConversationKey(toolCtx);
    if (!convKey || convKey === DEFAULT_MODE_SESSION_KEY) {
      throw new WeknoraError('MODE_SESSION_UNAVAILABLE');
    }
    const state = await getSessionModeState(convKey);
    if (!state.enabled) {
      throw new WeknoraError('MODE_DISABLED');
    }
    return { convKey, state };
  };

  const resolveAuthorizedKbIds = async (requestedTargets, policy, signal) => {
    assertTenantPluginAllowed(policy);
    const allowedSet = getAllowedKbSet(policy);
    if (allowedSet === null) return requestedTargets;
    if (allowedSet.size === 0) {
      throw new WeknoraError('TENANT_NO_KB_AUTHORIZED', ERRORS.TENANT_NO_KB_AUTHORIZED, 403);
    }
    const list = Array.isArray(requestedTargets)
      ? requestedTargets.map(s => String(s ?? '').trim()).filter(Boolean)
      : [];
    if (!list.length) return [...allowedSet];

    const client = await makeClient();
    const allKbs = await client.listKnowledgeBases(signal);
    rememberKbRows(allKbs);
    const resolvedIds = [];
    for (const target of list) {
      const lower = target.toLowerCase();
      const matched = allKbs.find(kb => kb.id === target)
        ?? allKbs.find(kb => typeof kb.name === 'string' && kb.name.trim().toLowerCase() === lower);
      if (!matched || !allowedSet.has(matched.id)) {
        throw new WeknoraError('UNAUTHORIZED_KNOWLEDGE_BASE', `无权访问知识库 "${target}"，请联系管理员在多租户控制台授权。`, 403);
      }
      resolvedIds.push(matched.id);
    }
    return [...new Set(resolvedIds)];
  };

  const resolveAuthorizedSingleKb = async (explicitKbTarget, convKey = '', policy = UNRESTRICTED_POLICY, signal) => {
    assertTenantPluginAllowed(policy);
    const allowedSet = getAllowedKbSet(policy);
    if (allowedSet === null) {
      return resolveDefaultSingleKb(explicitKbTarget, convKey);
    }
    if (allowedSet.size === 0) {
      throw new WeknoraError('TENANT_NO_KB_AUTHORIZED', ERRORS.TENANT_NO_KB_AUTHORIZED, 403);
    }
    const cleanExplicit = typeof explicitKbTarget === 'string' ? explicitKbTarget.trim() : '';
    if (cleanExplicit) {
      const resolved = await resolveAuthorizedKbIds([cleanExplicit], policy, signal);
      return resolved[0];
    }
    const state = await getSessionModeState(convKey);
    const firstSessionAllowed = Array.isArray(state.knowledgeBaseIds)
      ? state.knowledgeBaseIds.find(id => allowedSet.has(id))
      : '';
    if (firstSessionAllowed) return firstSessionAllowed;
    const effective = await getEffectiveConfig();
    const firstDefaultAllowed = Array.isArray(effective.knowledgeBaseIds)
      ? effective.knowledgeBaseIds.find(id => allowedSet.has(id))
      : '';
    return firstDefaultAllowed || [...allowedSet][0];
  };

  const assertKnowledgeDocAuthorized = async (knowledgeId, hintKbId, policy, signal) => {
    assertTenantPluginAllowed(policy);
    const allowedSet = getAllowedKbSet(policy);
    if (allowedSet === null) return;
    if (allowedSet.size === 0) {
      throw new WeknoraError('TENANT_NO_KB_AUTHORIZED', ERRORS.TENANT_NO_KB_AUTHORIZED, 403);
    }
    const cleanDocId = typeof knowledgeId === 'string' ? knowledgeId.trim() : '';
    if (!cleanDocId) {
      throw new WeknoraError('INVALID_QUERY', 'Enter a valid document ID.');
    }
    const cleanHint = typeof hintKbId === 'string' ? hintKbId.trim() : '';
    if (cleanHint && !allowedSet.has(cleanHint)) {
      throw new WeknoraError('UNAUTHORIZED_KNOWLEDGE_BASE', '无权访问该知识库空间下的文档。', 403);
    }
    let ownerKbId = docKbById.get(cleanDocId) || '';
    if (!ownerKbId) {
      try {
        const client = await makeClient();
        const info = await client.getKnowledge(cleanDocId, signal);
        if (info?.knowledgeBaseId) {
          ownerKbId = info.knowledgeBaseId;
          rememberDocKb(cleanDocId, ownerKbId);
        }
      } catch {
        ownerKbId = '';
      }
    }
    if (!ownerKbId || !allowedSet.has(ownerKbId)) {
      throw new WeknoraError('UNAUTHORIZED_KNOWLEDGE_BASE', '无权访问该文档（不属于当前账号已授权的知识库空间）。', 403);
    }
  };

  const ask = async (question, signal, options = {}) => {
    if (typeof question !== 'string' || !question.trim()) throw new WeknoraError('INVALID_QUERY');
    const policy = options.policy ?? resolveSessionTenantPolicy(options.convKey);
    assertTenantPluginAllowed(policy);
    const effective = await getEffectiveConfig();
    const client = await makeClient();
    const runtime = await resolveRuntimeOptions(options, effective, options.convKey);
    const authorizedKbIds = await resolveAuthorizedKbIds(runtime.knowledgeBaseIds, policy, signal);
    const result = await client.ask(question, signal, {
      ...options,
      knowledgeBaseIds: authorizedKbIds,
      mode: runtime.mode,
      agentId: runtime.agentId,
      webSearchEnabled: runtime.webSearchEnabled,
    });
    return prepareResult(result, ctx.credentials, await computeScope(userScopeFor(policy)));
  };

  const search = async (query, signal, options = {}) => {
    if (typeof query !== 'string' || !query.trim()) throw new WeknoraError('INVALID_QUERY');
    const policy = options.policy ?? resolveSessionTenantPolicy(options.convKey);
    assertTenantPluginAllowed(policy);
    const effective = await getEffectiveConfig();
    const client = await makeClient();
    const runtime = await resolveRuntimeOptions(options, effective, options.convKey);
    const authorizedKbIds = await resolveAuthorizedKbIds(runtime.knowledgeBaseIds, policy, signal);
    const result = await client.search(query, signal, {
      matchCount: effective.defaultSearchCount,
      ...options,
      knowledgeBaseIds: authorizedKbIds,
    });
    return prepareSearchResult(result, ctx.credentials, await computeScope(userScopeFor(policy)));
  };

  const listDocsOrFaq = async (kbTarget, signal, { keyword = '', tagId = '', page = 1, pageSize = 20, policy = UNRESTRICTED_POLICY } = {}) => {
    assertTenantPluginAllowed(policy);
    const allowedSet = getAllowedKbSet(policy);
    const client = await makeClient();
    const allKbs = await client.listKnowledgeBases(signal);
    rememberKbRows(allKbs);
    const effective = await getEffectiveConfig();
    const pool = allowedSet === null ? allKbs : allKbs.filter(kb => allowedSet.has(kb.id));
    if (allowedSet !== null && allowedSet.size === 0) {
      throw new WeknoraError('TENANT_NO_KB_AUTHORIZED', ERRORS.TENANT_NO_KB_AUTHORIZED, 403);
    }
    const targetNameOrId = kbTarget
      || (allowedSet === null ? (effective.knowledgeBaseIds?.[0] || '') : (pool[0]?.id || ''));
    const matchedKb = targetNameOrId
      ? pool.find(kb => kb.id === targetNameOrId
        || (typeof kb.name === 'string' && kb.name.trim().toLowerCase() === targetNameOrId.trim().toLowerCase()))
      : pool[0];
    if (allowedSet !== null && !matchedKb) {
      throw new WeknoraError('UNAUTHORIZED_KNOWLEDGE_BASE', '无权访问指定的知识库空间。', 403);
    }
    const effectiveKbTarget = matchedKb?.id || kbTarget;
    if (matchedKb?.type === 'faq') {
      try {
        const faq = await client.listFaq(matchedKb.id, signal, { keyword, page, pageSize });
        return {
          knowledgeBase: faq.knowledgeBase,
          isFaq: true,
          total: faq.total,
          page: faq.page,
          pageSize: faq.pageSize,
          documents: faq.entries.map(entry => ({
            id: entry.id,
            title: entry.question,
            type: 'faq',
            parseStatus: entry.isEnabled ? 'completed' : 'disabled',
            chunkCount: entry.answers.length,
            answerPreview: entry.answers[0] ?? '',
          })),
        };
      } catch (error) {
        if (!(error instanceof WeknoraError) || ![404, 405, 501].includes(error.status)) throw error;
      }
    }
    const docs = await client.listDocuments(effectiveKbTarget, signal, { keyword, tagId, page, pageSize });
    for (const doc of (docs.documents ?? [])) {
      if (doc?.id && docs.knowledgeBase?.id) rememberDocKb(doc.id, docs.knowledgeBase.id);
    }
    return { ...docs, isFaq: false };
  };

  const ensureWriteAllowed = async (policy = UNRESTRICTED_POLICY) => {
    const effective = await getEffectiveConfig();
    if (!effective.allowWrite) {
      throw new WeknoraError('WRITE_DISABLED', ERRORS.WRITE_DISABLED);
    }
    assertTenantWriteAllowed(policy);
  };

  ctx.effect(() => ctx.connection.fetch.register({
    path: IMAGE_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: createImageHandler({
      connection: ctx.connection,
      credentials: ctx.credentials,
      getScope: computeScope,
      makeClient,
      resolvePolicy: resolveRequestTenantPolicy,
    }),
  }), 'WeKnora image route');

  ctx.effect(() => ctx.connection.fetch.register({
    path: SETTINGS_ROUTE,
    methods: ['GET', 'POST'],
    requestBody: 'buffered',
    fetch: createSettingsHandler({
      connection: ctx.connection,
      getPublicSettings,
      updateSettings,
      resolvePolicy: resolveRequestTenantPolicy,
    }),
  }), 'WeKnora settings route');

  ctx.effect(() => ctx.connection.fetch.register({
    path: TEST_ROUTE,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: createTestHandler({
      connection: ctx.connection,
      testConnection,
      resolvePolicy: resolveRequestTenantPolicy,
    }),
  }), 'WeKnora test route');

  ctx.effect(() => ctx.connection.fetch.register({
    path: WORKBENCH_ROUTE,
    methods: ['GET', 'POST', 'DELETE'],
    requestBody: 'buffered',
    fetch: createWorkbenchHandler({
      connection: ctx.connection,
      resolvePolicy: resolveRequestTenantPolicy,
      handlers: {
        async get(action, params, signal, policy = UNRESTRICTED_POLICY) {
          assertTenantPluginAllowed(policy);
          const client = await makeClient();
          if (action === 'kbs') {
            const effective = await getEffectiveConfig();
            const rows = await client.listKnowledgeBases(signal, { force: true });
            rememberKbRows(rows);
            const visibleRows = filterKbRowsForPolicy(rows, policy);
            const configuredSet = new Set(effective.knowledgeBaseIds ?? []);
            const effectiveActions = policy.active && !policy.isAdmin
              ? {
                ...effective.workbenchActions,
                createKb: false,
                ...(policy.allowWrite ? {} : { addDoc: false, manageTags: false, delete: false }),
              }
              : effective.workbenchActions;
            return {
              knowledgeBases: visibleRows.map(row => summarizeKb(row, configuredSet)),
              workbenchActions: effectiveActions,
              workbenchNotice: effective.workbenchNotice,
              tenantPolicy: {
                active: Boolean(policy.active),
                isAdmin: Boolean(policy.isAdmin),
                allowWrite: Boolean(policy.allowWrite),
                allowedCount: policy.allowedKnowledgeBases === null ? null : policy.allowedKnowledgeBases.length,
              },
            };
          }
          if (action === 'docs') {
            const rawKbId = params.get('kbId') || '';
            const kbId = await resolveAuthorizedSingleKb(rawKbId, '', policy, signal);
            const keyword = params.get('keyword') || '';
            const tagId = params.get('tagId') || '';
            const page = Math.max(1, Number.parseInt(params.get('page') || '1', 10) || 1);
            const pageSize = Math.min(100, Math.max(1, Number.parseInt(params.get('pageSize') || '50', 10) || 50));
            const res = await listDocsOrFaq(kbId, signal, { keyword, tagId, page, pageSize, policy });
            let tags = [];
            try {
              tags = await client.listTags(res.knowledgeBase.id, signal);
            } catch {
              tags = [];
            }
            return { ...res, tags };
          }
          if (action === 'chunks') {
            const knowledgeId = params.get('knowledgeId') || '';
            const kbId = params.get('kbId') || '';
            await assertKnowledgeDocAuthorized(knowledgeId, kbId, policy, signal);
            const page = Math.max(1, Number.parseInt(params.get('page') || '1', 10) || 1);
            const pageSize = Math.min(100, Math.max(1, Number.parseInt(params.get('pageSize') || '30', 10) || 30));
            const raw = await client.listChunks(knowledgeId, signal, { kbId, page, pageSize });
            return prepareChunksResult(raw, ctx.credentials, await computeScope(userScopeFor(policy)));
          }
          if (action === 'wiki-pages') {
            const kbId = await resolveAuthorizedSingleKb(params.get('kbId') || '', '', policy, signal);
            const keyword = params.get('keyword') || '';
            const pageType = params.get('pageType') || '';
            return client.listWikiPages(kbId, signal, { keyword, pageType });
          }
          if (action === 'wiki-index') {
            const kbId = await resolveAuthorizedSingleKb(params.get('kbId') || '', '', policy, signal);
            const raw = await client.getWikiIndex(kbId, signal);
            return prepareWikiPageResult(raw, ctx.credentials, await computeScope(userScopeFor(policy)));
          }
          if (action === 'wiki-page') {
            const kbId = await resolveAuthorizedSingleKb(params.get('kbId') || '', '', policy, signal);
            const slug = params.get('slug') || '';
            const raw = await client.getWikiPage(kbId, slug, signal);
            return prepareWikiPageResult(raw, ctx.credentials, await computeScope(userScopeFor(policy)));
          }
          if (action === 'wiki-graph') {
            const kbId = await resolveAuthorizedSingleKb(params.get('kbId') || '', '', policy, signal);
            return client.getWikiGraph(kbId, signal);
          }
          if (action === 'graph-search') {
            const kbId = await resolveAuthorizedSingleKb(params.get('kbId') || '', '', policy, signal);
            const query = params.get('query') || '';
            return client.searchGraph(kbId, query, signal);
          }
          if (action === 'search') {
            const kbId = params.get('kbId') || '';
            const query = (params.get('query') || '').trim();
            const tagId = (params.get('tagId') || '').trim();
            const matchCount = Math.min(20, Math.max(1, Number.parseInt(params.get('matchCount') || '8', 10) || 8));
            if (!query) throw new Error('Query is required.');
            return search(query, signal, {
              knowledgeBaseIds: kbId ? [kbId] : undefined,
              tagIds: tagId ? [tagId] : undefined,
              matchCount,
              policy,
            });
          }
          if (action === 'xlsx-preview') {
            const knowledgeId = params.get('knowledgeId') || '';
            const kbId = params.get('kbId') || '';
            await assertKnowledgeDocAuthorized(knowledgeId, kbId, policy, signal);
            const file = await client.downloadKnowledgeFile(knowledgeId, signal);
            return parseXlsxBuffer(file.bytes);
          }
          throw new Error('Unknown workbench action.');
        },
        async download(params, signal, policy = UNRESTRICTED_POLICY) {
          assertTenantPluginAllowed(policy);
          const client = await makeClient();
          const knowledgeId = params.get('knowledgeId') || '';
          const kbId = params.get('kbId') || '';
          await assertKnowledgeDocAuthorized(knowledgeId, kbId, policy, signal);
          return client.downloadKnowledgeFile(knowledgeId, signal);
        },
        async post(action, body, signal, policy = UNRESTRICTED_POLICY) {
          assertTenantPluginAllowed(policy);
          const client = await makeClient();
          if (action === 'create-kb') {
            assertTenantWriteAllowed(policy, { requireAdmin: true });
            const kb = await client.createKnowledgeBase({
              name: body.name,
              description: body.description,
              type: body.type,
            }, signal);
            return { knowledgeBase: kb };
          }
          assertTenantWriteAllowed(policy);
          if (action === 'save-manual') {
            const kbId = await resolveAuthorizedSingleKb(body.kbId, '', policy, signal);
            const doc = await client.saveManualKnowledge(kbId, {
              title: body.title,
              content: body.content,
              tagIds: Array.isArray(body.tagIds) ? body.tagIds : undefined,
            }, signal);
            if (doc?.id && doc?.knowledgeBase?.id) rememberDocKb(doc.id, doc.knowledgeBase.id);
            if (doc?.knowledgeBase?.id) {
              const updated = await saveModeStorePatch(ctx.credentials, { lastSaveKbId: doc.knowledgeBase.id });
              cachedModeStore = updated.store;
            }
            return { document: doc };
          }
          if (action === 'import-url') {
            const kbId = await resolveAuthorizedSingleKb(body.kbId, '', policy, signal);
            const doc = await client.importUrlKnowledge(kbId, {
              url: body.url,
              title: body.title,
              tagIds: Array.isArray(body.tagIds) ? body.tagIds : undefined,
            }, signal);
            if (doc?.id && doc?.knowledgeBase?.id) rememberDocKb(doc.id, doc.knowledgeBase.id);
            return { document: doc };
          }
          if (action === 'create-tag') {
            const kbId = await resolveAuthorizedSingleKb(body.kbId, '', policy, signal);
            const tag = await client.createTag(kbId, body.name, signal);
            return { tag };
          }
          if (action === 'update-tag') {
            const kbId = await resolveAuthorizedSingleKb(body.kbId, '', policy, signal);
            const tag = await client.updateTag(kbId, body.tagId, body.name, signal);
            return { tag };
          }
          if (action === 'delete-tag') {
            const kbId = await resolveAuthorizedSingleKb(body.kbId, '', policy, signal);
            return client.deleteTag(kbId, body.tagId, signal);
          }
          if (action === 'assign-tag') {
            const rawIds = Array.isArray(body.knowledgeIds)
              ? body.knowledgeIds
              : (body.knowledgeId ? [body.knowledgeId] : []);
            for (const docId of rawIds) {
              await assertKnowledgeDocAuthorized(docId, body.kbId, policy, signal);
            }
            return client.assignKnowledgeTag(body.knowledgeIds ?? body.knowledgeId, body.tagId ?? '', signal);
          }
          if (action === 'batch-delete-docs') {
            const ids = Array.isArray(body.knowledgeIds)
              ? [...new Set(body.knowledgeIds.map(v => String(v ?? '').trim()).filter(Boolean))]
              : [];
            if (!ids.length) throw new Error('Select at least one document to delete.');
            for (const id of ids) {
              await assertKnowledgeDocAuthorized(id, body.kbId, policy, signal);
            }
            const deletedIds = [];
            for (const id of ids) {
              await client.deleteKnowledge(id, signal);
              deletedIds.push(id);
            }
            return { deleted: deletedIds.length, ids: deletedIds };
          }
          if (action === 'create-faq') {
            const kbId = await resolveAuthorizedSingleKb(body.kbId, '', policy, signal);
            const entry = await client.createFaqEntry(kbId, {
              question: body.question,
              answer: body.answer,
              similarQuestions: body.similarQuestions,
            }, signal);
            return { entry };
          }
          if (action === 'update-faq') {
            const kbId = await resolveAuthorizedSingleKb(body.kbId, '', policy, signal);
            return client.updateFaqEntry(kbId, body.entryId, {
              question: body.question,
              answer: body.answer,
              similarQuestions: body.similarQuestions,
              isEnabled: body.isEnabled,
            }, signal);
          }
          if (action === 'delete-faq') {
            const kbId = await resolveAuthorizedSingleKb(body.kbId, '', policy, signal);
            return client.deleteFaqEntry(kbId, body.entryId, signal);
          }
          if (action === 'delete-doc') {
            await assertKnowledgeDocAuthorized(body.knowledgeId, body.kbId, policy, signal);
            return client.deleteKnowledge(body.knowledgeId, signal);
          }
          throw new Error('Unknown workbench action.');
        },
        async upload(form, signal, policy = UNRESTRICTED_POLICY) {
          assertTenantWriteAllowed(policy);
          const client = await makeClient();
          const rawKbId = String(form.get('kbId') || '').trim();
          const kbId = await resolveAuthorizedSingleKb(rawKbId, '', policy, signal);
          const file = form.get('file');
          const rawTagId = String(form.get('tagId') || '').trim();
          if (!file || typeof file.arrayBuffer !== 'function') {
            throw new Error('Missing uploaded file.');
          }
          const bytes = new Uint8Array(await file.arrayBuffer());
          const doc = await client.uploadFileKnowledge(kbId, {
            fileName: file.name || 'upload.bin',
            mimeType: file.type || 'application/octet-stream',
            bytes,
            tagIds: rawTagId ? [rawTagId] : undefined,
          }, signal);
          if (doc?.id && doc?.knowledgeBase?.id) rememberDocKb(doc.id, doc.knowledgeBase.id);
          return { document: doc };
        },
        async del(action, params, signal, policy = UNRESTRICTED_POLICY) {
          assertTenantWriteAllowed(policy);
          const client = await makeClient();
          if (action === 'doc') {
            const knowledgeId = params.get('knowledgeId') || '';
            await assertKnowledgeDocAuthorized(knowledgeId, params.get('kbId') || '', policy, signal);
            return client.deleteKnowledge(knowledgeId, signal);
          }
          throw new Error('Unknown workbench delete action.');
        },
      },
    }),
  }), 'WeKnora workbench route');

  const buildModePayload = async ({ conversationId = '', includeMeta = false, signal, policy = UNRESTRICTED_POLICY } = {}) => {
    const convKey = normalizeConversationKey(conversationId);
    const state = await getSessionModeState(convKey);
    const effective = await getEffectiveConfig();
    const allowedSet = getAllowedKbSet(policy);
    const filterIds = (ids) => {
      if (!Array.isArray(ids)) return ids;
      return allowedSet === null ? ids : ids.filter(id => allowedSet.has(id));
    };
    const filteredOverrideKbs = state.knowledgeBaseIds === null ? null : filterIds(state.knowledgeBaseIds);
    const filteredDefaultKbs = allowedSet === null
      ? effective.knowledgeBaseIds
      : (effective.knowledgeBaseIds.length > 0
        ? effective.knowledgeBaseIds.filter(id => allowedSet.has(id))
        : [...allowedSet]);
    const effectiveKbs = Array.isArray(filteredOverrideKbs) && filteredOverrideKbs.length > 0
      ? filteredOverrideKbs
      : filteredDefaultKbs;
    const effectiveChatMode = state.chatMode ?? effective.defaultChatMode;
    const effectiveAgentId = state.agentId !== null ? state.agentId : effective.defaultAgentId;
    let knowledgeBases = [];
    let agents = [];
    if (includeMeta) {
      try {
        const client = await makeClient();
        const [kbRows, agentRows, capRows] = await Promise.allSettled([
          client.listKnowledgeBases(signal),
          client.listAgents(signal),
          client.getCapabilities(signal),
        ]);
        const selectedSet = new Set(effectiveKbs ?? []);
        if (kbRows.status === 'fulfilled') {
          rememberKbRows(kbRows.value);
          knowledgeBases = filterKbRowsForPolicy(kbRows.value, policy).map(row => summarizeKb(row, selectedSet));
        }
        if (agentRows.status === 'fulfilled') {
          agents = agentRows.value;
        }
        if (capRows.status === 'fulfilled') {
          cachedCapabilities = capRows.value;
        }
      } catch {
        // tolerate unconfigured or offline WeKnora when opening popover
      }
    }
    const webSearchAvailable = Boolean(effective.webSearchEnabled) && cachedCapabilities?.webSearch !== false;
    const effectiveWebSearch = webSearchAvailable
      ? (state.webSearchEnabled !== null ? state.webSearchEnabled : effective.webSearchEnabled)
      : false;
    const noAuthorizedKbs = allowedSet !== null && allowedSet.size === 0;
    const payload = {
      conversationId: convKey,
      enabled: noAuthorizedKbs ? false : state.enabled,
      webSearchAvailable,
      overrides: {
        knowledgeBaseIds: filteredOverrideKbs,
        chatMode: state.chatMode,
        agentId: state.agentId,
        webSearchEnabled: state.webSearchEnabled,
      },
      effective: {
        knowledgeBaseIds: effectiveKbs,
        chatMode: effectiveChatMode,
        agentId: effectiveAgentId,
        webSearchEnabled: effectiveWebSearch,
      },
      defaults: {
        knowledgeBaseIds: filteredDefaultKbs,
        chatMode: effective.defaultChatMode,
        agentId: effective.defaultAgentId,
        webSearchEnabled: webSearchAvailable ? effective.webSearchEnabled : false,
      },
      lastSaveKbId: state.lastSaveKbId && (allowedSet === null || allowedSet.has(state.lastSaveKbId))
        ? state.lastSaveKbId
        : '',
      ...(policy?.active ? {
        tenantRestricted: !policy.isAdmin,
        tenantAllowedCount: allowedSet === null ? null : allowedSet.size,
      } : {}),
    };
    if (includeMeta) {
      payload.knowledgeBases = knowledgeBases;
      payload.agents = agents;
      payload.capabilities = cachedCapabilities ?? null;
    }
    return payload;
  };

  ctx.effect(() => ctx.connection.fetch.register({
    path: MODE_ROUTE,
    methods: ['GET', 'POST'],
    requestBody: 'buffered',
    fetch: createModeHandler({
      connection: ctx.connection,
      resolvePolicy: resolveRequestTenantPolicy,
      getModeState: buildModePayload,
      updateModeState: async (patch, { conversationId = '', policy = UNRESTRICTED_POLICY } = {}) => {
        const allowedSet = getAllowedKbSet(policy);
        if (allowedSet !== null) {
          if (patch.enabled === true && allowedSet.size === 0) {
            throw new WeknoraError('TENANT_NO_KB_AUTHORIZED', ERRORS.TENANT_NO_KB_AUTHORIZED, 403);
          }
          if (Array.isArray(patch.knowledgeBaseIds)) {
            const invalid = patch.knowledgeBaseIds.filter(id => !allowedSet.has(String(id ?? '').trim()));
            if (invalid.length > 0) {
              throw new WeknoraError('UNAUTHORIZED_KNOWLEDGE_BASE', '无权访问所选知识库空间，请联系管理员授权。', 403);
            }
          }
        }
        const updated = await saveModeStorePatch(ctx.credentials, patch, conversationId);
        cachedModeStore = updated.store;
        return buildModePayload({ conversationId, includeMeta: false, policy });
      },
    }),
  }), 'WeKnora mode route');

  const safeRegisterCommand = (definition, label) => {
    ctx.effect(() => {
      try {
        return ctx.commands.register(definition);
      } catch (error) {
        ctx.logger?.warn?.(`[dsh-weknora-visual] failed to register /${definition.name}: ${error?.message ?? error}`);
        return undefined;
      }
    }, label);
  };

  safeRegisterCommand({
    definitionId: '@local/dsh-weknora-visual',
    name: 'weknora',
    description: '向 WeKnora 知识库提问并展示图文回答（支持多轮追问、--new、--kb、--tag、--agent、--web）',
    input: { hint: '<问题>' },
    async handler(event) {
      const { rawInput, signal } = event ?? {};
      ctx.logger?.info?.(`[dsh-weknora-visual] /weknora invoked (${(rawInput || '').trim().length} chars)`);
      try {
        const {
          query, knowledgeBaseIds, tagIds, forceNew, sessionId: explicitSessionId, mode, agentId, webSearchEnabled,
        } = parseCommandArgs(rawInput);
        const convKey = extractConversationKey(event);
        const sessionId = explicitSessionId ?? (forceNew ? undefined : sessionsByConversation.get(convKey || 'default'));
        const result = await ask(query, signal, {
          convKey, knowledgeBaseIds, tagIds, sessionId, mode, agentId, webSearchEnabled,
        });
        if (result.sessionId) rememberSession(convKey || 'default', result.sessionId);
        return { kind: 'success', text: JSON.stringify(result) };
      } catch (error) {
        return { kind: 'error', text: messageFor(error, signal) };
      }
    },
  }, 'WeKnora ask command');

  safeRegisterCommand({
    definitionId: '@local/dsh-weknora-visual/search',
    name: 'weknora-search',
    description: '快速检索 WeKnora 知识库原文切片与配图（支持 --kb、--tag、--top）',
    input: { hint: '<关键词>' },
    async handler(event) {
      const { rawInput, signal } = event ?? {};
      ctx.logger?.info?.(`[dsh-weknora-visual] /weknora-search invoked`);
      try {
        const convKey = extractConversationKey(event);
        const { query, knowledgeBaseIds, matchCount, tagIds } = parseCommandArgs(rawInput);
        return { kind: 'success', text: JSON.stringify(await search(query, signal, { convKey, knowledgeBaseIds, matchCount, tagIds })) };
      } catch (error) {
        return { kind: 'error', text: messageFor(error, signal) };
      }
    },
  }, 'WeKnora search command');

  safeRegisterCommand({
    definitionId: '@local/dsh-weknora-visual/kbs',
    name: 'weknora-kbs',
    description: '列出当前 WeKnora API Key 可访问的所有知识库',
    async handler(event) {
      const { signal } = event ?? {};
      ctx.logger?.info?.(`[dsh-weknora-visual] /weknora-kbs invoked`);
      try {
        const convKey = extractConversationKey(event);
        const policy = resolveSessionTenantPolicy(convKey);
        assertTenantPluginAllowed(policy);
        const effective = await getEffectiveConfig();
        const client = await makeClient();
        const rows = await client.listKnowledgeBases(signal, { force: true });
        rememberKbRows(rows);
        const visibleRows = filterKbRowsForPolicy(rows, policy);
        const configuredSet = new Set(effective.knowledgeBaseIds ?? []);
        return {
          kind: 'success',
          text: JSON.stringify({
            version: 1,
            kind: 'kbs',
            configuredIds: effective.knowledgeBaseIds ?? [],
            knowledgeBases: visibleRows.map(row => summarizeKb(row, configuredSet)),
          }),
        };
      } catch (error) {
        return { kind: 'error', text: messageFor(error, signal) };
      }
    },
  }, 'WeKnora list knowledge bases command');

  safeRegisterCommand({
    definitionId: '@local/dsh-weknora-visual/status',
    name: 'weknora-status',
    description: '检查 WeKnora 插件配置、鉴权状态与服务器连通性',
    async handler(event) {
      const { signal } = event ?? {};
      ctx.logger?.info?.(`[dsh-weknora-visual] /weknora-status invoked`);
      const convKey = extractConversationKey(event);
      const policy = resolveSessionTenantPolicy(convKey);
      try {
        assertTenantPluginAllowed(policy);
      } catch (error) {
        return { kind: 'error', text: messageFor(error, signal) };
      }
      const effective = await getEffectiveConfig();
      const configuredBaseUrl = typeof effective.baseUrl === 'string' ? effective.baseUrl.trim() : '';
      const keyInfo = await resolveApiKey(effective);
      const basePayload = {
        version: 1,
        kind: 'status',
        baseUrl: policy.active && !policy.isAdmin ? '(管理员已配置)' : configuredBaseUrl,
        authSource: policy.active && !policy.isAdmin ? 'config' : keyInfo.source,
        configuredKbCount: policy.active && policy.allowedKnowledgeBases !== null
          ? policy.allowedKnowledgeBases.length
          : (effective.knowledgeBaseIds ?? []).length,
      };
      if (!configuredBaseUrl) {
        return { kind: 'success', text: JSON.stringify({ ...basePayload, ok: false, error: ERRORS.MISSING_BASE_URL }) };
      }
      if (!keyInfo.value) {
        return { kind: 'success', text: JSON.stringify({ ...basePayload, ok: false, error: ERRORS.MISSING_CREDENTIAL }) };
      }
      try {
        const client = await makeClient();
        const status = await client.checkConnection(signal);
        rememberKbRows(status.knowledgeBases);
        const visibleKbs = filterKbRowsForPolicy(status.knowledgeBases, policy);
        return {
          kind: 'success',
          text: JSON.stringify({
            ...basePayload,
            ok: true,
            baseUrl: policy.active && !policy.isAdmin ? '(管理员已配置)' : status.baseUrl,
            latencyMs: status.latencyMs,
            accessibleKbCount: visibleKbs.length,
            agentCount: Array.isArray(status.agents) ? status.agents.length : 0,
            capabilities: status.capabilities ?? null,
            defaultChatMode: effective.defaultChatMode,
            allowWrite: effective.allowWrite && policy.allowWrite,
          }),
        };
      } catch (error) {
        return {
          kind: 'success',
          text: JSON.stringify({
            ...basePayload,
            ok: false,
            error: messageFor(error, signal),
          }),
        };
      }
    },
  }, 'WeKnora status command');

  safeRegisterCommand({
    definitionId: '@local/dsh-weknora-visual/docs',
    name: 'weknora-docs',
    description: '查看 WeKnora 知识库内的文档或 FAQ 清单及解析状态（支持 --kb <库> [关键词]）',
    input: { hint: '[--kb <库>] [关键词]' },
    async handler(event) {
      const { rawInput, signal } = event ?? {};
      ctx.logger?.info?.(`[dsh-weknora-visual] /weknora-docs invoked`);
      try {
        const convKey = extractConversationKey(event);
        const policy = resolveSessionTenantPolicy(convKey);
        const { query, knowledgeBaseIds, matchCount } = parseCommandArgs(rawInput);
        const kbTarget = await resolveAuthorizedSingleKb(knowledgeBaseIds?.[0], convKey, policy, signal);
        const res = await listDocsOrFaq(kbTarget, signal, { keyword: query, pageSize: matchCount ?? 20, policy });
        return {
          kind: 'success',
          text: JSON.stringify({
            version: 1,
            kind: 'docs',
            keyword: query,
            ...res,
          }),
        };
      } catch (error) {
        return { kind: 'error', text: messageFor(error, signal) };
      }
    },
  }, 'WeKnora docs command');

  safeRegisterCommand({
    definitionId: '@local/dsh-weknora-visual/save',
    name: 'weknora-save',
    description: '将网页 URL 或 Markdown 笔记一键沉淀写入 WeKnora 知识库（需先在设置中开启写入权限）',
    input: { hint: '--kb <库> [--title <标题>] <URL 或笔记内容>' },
    async handler(event) {
      const { rawInput, signal } = event ?? {};
      ctx.logger?.info?.(`[dsh-weknora-visual] /weknora-save invoked`);
      try {
        const convKey = extractConversationKey(event);
        const policy = resolveSessionTenantPolicy(convKey);
        await ensureWriteAllowed(policy);
        const { query, knowledgeBaseIds, tagIds, title } = parseCommandArgs(rawInput);
        if (!query) throw new WeknoraError('INVALID_QUERY', '请输入要保存的网页 URL 或 Markdown 笔记内容。');
        const kbTarget = await resolveAuthorizedSingleKb(knowledgeBaseIds?.[0], convKey, policy, signal);
        const client = await makeClient();
        const isUrl = /^https?:\/\/\S+$/i.test(query);
        const saved = isUrl
          ? await client.importUrlKnowledge(kbTarget, { url: query, title, tagIds }, signal)
          : await client.saveManualKnowledge(kbTarget, { title, content: query, tagIds }, signal);
        return {
          kind: 'success',
          text: JSON.stringify({
            version: 1,
            kind: 'save',
            ...saved,
          }),
        };
      } catch (error) {
        return { kind: 'error', text: messageFor(error, signal) };
      }
    },
  }, 'WeKnora save command');

  const kbToolDefinitions = [
    {
      name: 'weknora_list_kbs',
      description: '列出当前配置的私有 WeKnora 知识库列表（包含名称、ID 与描述）。仅在当前会话已开启 WeKnora 知识库开关时生效；若提示未开启则按普通对话回答。List private WeKnora knowledge bases when WeKnora KB mode is enabled for this conversation.',
      parameters: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      output: {
        schema: TOOL_KBS_OUTPUT,
        render(_args, value) {
          if (!value.knowledgeBases.length) return [{ type: 'text', text: 'No accessible WeKnora knowledge bases.' }];
          const lines = value.knowledgeBases.map(kb => `- ${kb.name} (id: ${kb.id}${kb.type ? `, type: ${kb.type}` : ''})${kb.description ? `: ${kb.description}` : ''}`);
          return [{ type: 'text', text: lines.join('\n') }];
        },
      },
      timeoutMs: (config.requestTimeoutMs ?? 30_000) + 5_000,
      isConcurrencySafe: () => true,
      async execute(_args, toolCtx = {}) {
        const { signal } = toolCtx;
        try {
          const { convKey } = await ensureSessionKbEnabled(toolCtx);
          const policy = resolveSessionTenantPolicy(convKey);
          assertTenantPluginAllowed(policy);
          const client = await makeClient();
          const rows = await client.listKnowledgeBases(signal);
          rememberKbRows(rows);
          const visibleRows = filterKbRowsForPolicy(rows, policy);
          return {
            knowledgeBases: visibleRows.map(row => ({
              id: row.id,
              name: typeof row.name === 'string' && row.name ? row.name : row.id,
              description: typeof row.description === 'string' ? row.description : '',
              type: typeof row.type === 'string' ? row.type : '',
            })),
          };
        } catch (error) {
          throw new Error(messageFor(error, signal));
        }
      },
    },
    {
      name: 'weknora_search',
      description: '检索私有 WeKnora 知识库原文切片与配图。当 runtime-context 显示「WeKnora 知识库模式：已开启」或用户明确要求查询知识库时，必须优先调用本工具检索知识库（即使问题包含 .docx/.pdf/.xlsx 等文件名也先在知识库中查找）；若工具返回提示当前会话未开启知识库开关，则直接按普通对话回答，勿重复调用。【图文并茂】若返回结果包含知识库原图（weknora-image 代码块），必须在回答正文对应段落直接嵌入相关原图代码块，切勿把图片留在默认折叠的工具调用面板里。Search private WeKnora knowledge bases (prioritize whenever runtime-context indicates WeKnora KB mode is enabled for the current conversation) and embed relevant `weknora-image` blocks inline in your reply.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query or keywords.' },
          knowledgeBaseIds: {
            type: 'array',
            items: { type: 'string' },
            description: 'Optional list of knowledge base IDs or names to narrow retrieval.',
          },
          tagIds: {
            type: 'array',
            items: { type: 'string' },
            description: 'Optional list of tag IDs or tag names to filter chunks.',
          },
          matchCount: {
            type: 'number',
            description: 'Maximum number of matching chunks to return (1-20).',
          },
        },
        required: ['query'],
        additionalProperties: false,
      },
      output: {
        schema: TOOL_SEARCH_OUTPUT,
        render(_args, value) {
          const kbNames = Array.isArray(value.knowledgeBases) ? value.knowledgeBases.filter(Boolean) : [];
          const kbNote = kbNames.length ? ` (${kbNames.join(', ')})` : '';
          if (!value.results.length) return [{ type: 'text', text: `No matching chunks found in WeKnora${kbNote} for "${value.query}".` }];
          const blocks = value.results.map((item, idx) => {
            const score = item.score !== undefined ? ` | score: ${item.score.toFixed(3)}` : '';
            const imgs = item.imageCount ? ` | images: ${item.imageCount}` : '';
            const excerpt = annotateInlineImageRefs(item.excerpt, value.images);
            return `[${idx + 1}] ${item.title || 'Untitled'} (${item.knowledgeBase}${score}${imgs})\n${excerpt}`;
          });
          return [{ type: 'text', text: `${blocks.join('\n\n---\n\n')}${formatInlineImageNote(value.images)}` }];
        },
        presentationMeta(_args, value) {
          const results = Array.isArray(value?.results) ? value.results : [];
          const images = Array.isArray(value?.images) ? value.images.filter(img => img?.path) : [];
          const kbNames = Array.isArray(value?.knowledgeBases) && value.knowledgeBases.length
            ? value.knowledgeBases.filter(Boolean)
            : [...new Set(results.map(r => r?.knowledgeBase).filter(Boolean))];
          return {
            kind: 'weknora_search',
            query: typeof value?.query === 'string' ? value.query : '',
            knowledgeBase: kbNames.slice(0, 3).join(' / '),
            resultCount: results.length,
            sources: [...new Set(results.map(r => r?.title).filter(Boolean))].slice(0, 6),
            images,
          };
        },
      },
      timeoutMs: (config.requestTimeoutMs ?? 30_000) * 2 + 5_000,
      isConcurrencySafe: () => true,
      async execute(args, toolCtx = {}) {
        const { signal } = toolCtx;
        try {
          const { convKey } = await ensureSessionKbEnabled(toolCtx);
          const policy = resolveSessionTenantPolicy(convKey);
          const result = await search(args?.query, signal, {
            convKey,
            policy,
            knowledgeBaseIds: args?.knowledgeBaseIds,
            tagIds: args?.tagIds,
            matchCount: args?.matchCount,
          });
          const seenPaths = new Set();
          const images = [];
          for (const item of result.results) {
            for (const img of (item.images ?? [])) {
              if (!img?.path || seenPaths.has(img.path)) continue;
              seenPaths.add(img.path);
              images.push({
                source: img.source,
                alt: img.alt || '',
                path: img.path,
                ...(item.title ? { title: item.title } : {}),
              });
            }
          }
          await registerShortImageUrls(ctx.credentials, images, userScopeFor(policy));
          const searchedKbs = Array.isArray(result.knowledgeBases)
            ? result.knowledgeBases.map(kb => kb?.name || kb?.id).filter(Boolean)
            : [];
          return {
            query: result.query,
            ...(searchedKbs.length ? { knowledgeBases: searchedKbs } : {}),
            results: result.results.map(item => ({
              title: item.title,
              excerpt: item.excerpt,
              knowledgeBase: item.knowledgeBaseName ?? item.knowledgeBaseId ?? '',
              ...(item.score !== undefined ? { score: item.score } : {}),
              imageCount: item.images.length,
            })),
            images,
          };
        } catch (error) {
          throw new Error(messageFor(error, signal));
        }
      },
    },
    {
      name: 'weknora_ask',
      description: '向私有 WeKnora 知识库发起端到端问答并返回综合回答与出处（仅在当前会话已开启 WeKnora 知识库开关时生效）。建议先调用 weknora_search 快速获取原文切片，必要时再调用本工具。【图文并茂】若返回结果包含 weknora-image 代码块，必须在回答正文对应段落直接嵌入相关原图。Ask private WeKnora knowledge bases when enabled for this conversation and embed returned `weknora-image` blocks inline in your reply.',
      parameters: {
        type: 'object',
        properties: {
          question: { type: 'string', description: 'Question to send to WeKnora.' },
          knowledgeBaseIds: {
            type: 'array',
            items: { type: 'string' },
            description: 'Optional list of knowledge base IDs or names to narrow the question.',
          },
          tagIds: {
            type: 'array',
            items: { type: 'string' },
            description: 'Optional list of tag IDs or tag names to filter knowledge.',
          },
          mode: {
            type: 'string',
            enum: ['knowledge', 'agent'],
            description: 'Optional chat mode: knowledge (standard RAG) or agent (WeKnora agent chat).',
          },
          agentId: {
            type: 'string',
            description: 'Optional WeKnora agent ID when using agent mode.',
          },
          webSearchEnabled: {
            type: 'boolean',
            description: 'Optional flag to enable web search in WeKnora.',
          },
          sessionId: {
            type: 'string',
            description: 'Optional WeKnora session ID returned from an earlier weknora_ask call for multi-turn follow-up.',
          },
        },
        required: ['question'],
        additionalProperties: false,
      },
      output: {
        schema: TOOL_ASK_OUTPUT,
        render(_args, value) {
          const sources = value.sources.length ? `\n\nSources:\n${value.sources.map(title => `- ${title}`).join('\n')}` : '';
          const state = value.noMatch ? 'WeKnora returned no matching source.\n' : '';
          const truncated = value.truncated ? '\n\nWeKnora returned a shortened answer.' : '';
          const answer = annotateInlineImageRefs(value.answer, value.images);
          return [{ type: 'text', text: `${state}${answer}${sources}${truncated}${formatInlineImageNote(value.images)}` }];
        },
        presentationMeta(_args, value) {
          const images = Array.isArray(value?.images) ? value.images.filter(img => img?.path) : [];
          return {
            kind: 'weknora_ask',
            sources: Array.isArray(value?.sources) ? value.sources.filter(Boolean).slice(0, 6) : [],
            images,
          };
        },
      },
      timeoutMs: (config.chatTimeoutMs ?? 180_000) + 2 * (config.requestTimeoutMs ?? 30_000) + 5_000,
      isConcurrencySafe: () => true,
      async execute(args, toolCtx = {}) {
        const { signal } = toolCtx;
        try {
          const { convKey } = await ensureSessionKbEnabled(toolCtx);
          const policy = resolveSessionTenantPolicy(convKey);
          const result = await ask(args?.question, signal, {
            convKey,
            policy,
            knowledgeBaseIds: args?.knowledgeBaseIds,
            tagIds: args?.tagIds,
            mode: args?.mode,
            agentId: args?.agentId,
            webSearchEnabled: args?.webSearchEnabled,
            sessionId: args?.sessionId,
          });
          const seenPaths = new Set();
          const images = [];
          for (const img of [...(result.images ?? []), ...(result.references ?? []).flatMap(r => (r.images ?? []).map(i => ({ ...i, title: r.title })))]) {
            if (!img?.path || seenPaths.has(img.path)) continue;
            seenPaths.add(img.path);
            images.push({
              source: img.source,
              alt: img.alt || '',
              path: img.path,
              ...(img.title ? { title: img.title } : {}),
            });
          }
          await registerShortImageUrls(ctx.credentials, images, userScopeFor(policy));
          return {
            answer: result.answer,
            sources: result.references.map(reference => reference.title),
            imageCount: images.length,
            images,
            ...(result.sessionId ? { sessionId: result.sessionId } : {}),
            ...(result.mode ? { mode: result.mode } : {}),
            noMatch: result.noMatch,
            truncated: result.truncated,
          };
        } catch (error) {
          throw new Error(messageFor(error, signal));
        }
      },
    },
    {
      name: 'weknora_list_docs',
      description: '列出指定 WeKnora 知识库内的文档或 FAQ 清单（含 knowledge_id、标题与解析状态；仅在当前会话已开启 WeKnora 开关时生效）。List documents or FAQ entries inside a WeKnora knowledge base when enabled for this conversation.',
      parameters: {
        type: 'object',
        properties: {
          knowledgeBaseId: { type: 'string', description: 'Optional knowledge base ID or name (defaults to first accessible base).' },
          keyword: { type: 'string', description: 'Optional title/filename keyword filter.' },
          page: { type: 'number', description: 'Optional page number (default 1).' },
          pageSize: { type: 'number', description: 'Optional page size (1-100, default 20).' },
        },
        additionalProperties: false,
      },
      output: {
        schema: TOOL_DOCS_OUTPUT,
        render(_args, value) {
          const tagNote = Array.isArray(value.tags) && value.tags.length
            ? `\nTags: ${value.tags.map(t => `${t.name} (${t.id})`).join(', ')}`
            : '';
          if (!value.documents.length) return [{ type: 'text', text: `No documents found in "${value.knowledgeBase}".${tagNote}` }];
          const lines = value.documents.map(doc => `- ${doc.title || 'Untitled'} (id: ${doc.id}${doc.parseStatus ? `, status: ${doc.parseStatus}` : ''}${doc.chunkCount !== undefined ? `, chunks: ${doc.chunkCount}` : ''})`);
          return [{ type: 'text', text: `${value.knowledgeBase} (${value.total} total):\n${lines.join('\n')}${tagNote}` }];
        },
      },
      timeoutMs: (config.requestTimeoutMs ?? 30_000) + 5_000,
      isConcurrencySafe: () => true,
      async execute(args, toolCtx = {}) {
        const { signal } = toolCtx;
        try {
          const { convKey } = await ensureSessionKbEnabled(toolCtx);
          const policy = resolveSessionTenantPolicy(convKey);
          const kbTarget = await resolveAuthorizedSingleKb(args?.knowledgeBaseId, convKey, policy, signal);
          const res = await listDocsOrFaq(kbTarget, signal, {
            keyword: args?.keyword,
            page: args?.page,
            pageSize: args?.pageSize,
            policy,
          });
          let tags = [];
          try {
            const client = await makeClient();
            const rawTags = await client.listTags(res.knowledgeBase.id, signal);
            tags = rawTags.slice(0, 50).map(t => ({ id: t.id, name: t.name }));
          } catch {
            tags = [];
          }
          return {
            knowledgeBase: res.knowledgeBase.name,
            knowledgeBaseId: res.knowledgeBase.id,
            isFaq: res.isFaq,
            total: res.total,
            documents: res.documents.map(doc => ({
              id: doc.id,
              title: doc.title,
              ...(doc.type ? { type: doc.type } : {}),
              ...(doc.parseStatus ? { parseStatus: doc.parseStatus } : {}),
              ...(doc.chunkCount !== undefined ? { chunkCount: doc.chunkCount } : {}),
            })),
            ...(tags.length ? { tags } : {}),
          };
        } catch (error) {
          throw new Error(messageFor(error, signal));
        }
      },
    },
    {
      name: 'weknora_read_chunks',
      description: '按 knowledgeId 读取 WeKnora 文档的完整分块原文与内嵌原图，解决检索切片上下文不全的问题（仅在当前会话已开启 WeKnora 开关时生效）。【图文并茂】若返回结果包含 weknora-image 代码块，回答时必须将相关原图直接嵌入正文对应段落。Read ordered chunks and embedded images of a WeKnora document when enabled for this conversation.',
      parameters: {
        type: 'object',
        properties: {
          knowledgeId: { type: 'string', description: 'Document knowledge_id from weknora_list_docs.' },
          knowledgeBaseId: { type: 'string', description: 'Optional knowledge base ID (improves image resource resolution when chunk metadata omits it).' },
          page: { type: 'number', description: 'Optional page number (default 1).' },
          pageSize: { type: 'number', description: 'Optional chunks per page (1-100, default 20).' },
        },
        required: ['knowledgeId'],
        additionalProperties: false,
      },
      output: {
        schema: TOOL_CHUNKS_OUTPUT,
        render(_args, value) {
          if (!value.chunks.length) return [{ type: 'text', text: `No chunks found for document ${value.knowledgeId}.` }];
          const blocks = value.chunks.map(chunk => `[#${chunk.index}] ${annotateInlineImageRefs(chunk.content, value.images)}`);
          return [{ type: 'text', text: `${blocks.join('\n\n---\n\n')}${formatInlineImageNote(value.images)}` }];
        },
        presentationMeta(_args, value) {
          const chunks = Array.isArray(value?.chunks) ? value.chunks : [];
          const images = Array.isArray(value?.images) ? value.images.filter(img => img?.path) : [];
          return {
            kind: 'weknora_chunks',
            knowledgeId: typeof value?.knowledgeId === 'string' ? value.knowledgeId : '',
            resultCount: chunks.length,
            total: typeof value?.total === 'number' ? value.total : chunks.length,
            images,
          };
        },
      },
      timeoutMs: (config.requestTimeoutMs ?? 30_000) + 5_000,
      isConcurrencySafe: () => true,
      async execute(args, toolCtx = {}) {
        const { signal } = toolCtx;
        try {
          const { convKey } = await ensureSessionKbEnabled(toolCtx);
          const policy = resolveSessionTenantPolicy(convKey);
          const kbId = await resolveAuthorizedSingleKb(args?.knowledgeBaseId, convKey, policy, signal);
          await assertKnowledgeDocAuthorized(args?.knowledgeId, kbId, policy, signal);
          const client = await makeClient();
          const raw = await client.listChunks(args?.knowledgeId, signal, {
            kbId: kbId || undefined,
            page: args?.page,
            pageSize: args?.pageSize,
          });
          const res = await prepareChunksResult(raw, ctx.credentials, await computeScope(userScopeFor(policy)));
          const seenPaths = new Set();
          const images = [];
          for (const chunk of (res.chunks ?? [])) {
            for (const img of (chunk.images ?? [])) {
              if (!img?.path || seenPaths.has(img.path)) continue;
              seenPaths.add(img.path);
              images.push({
                source: img.source,
                alt: img.alt || '',
                path: img.path,
              });
            }
          }
          await registerShortImageUrls(ctx.credentials, images, userScopeFor(policy));
          return {
            knowledgeId: res.knowledgeId,
            total: res.total,
            chunks: res.chunks.map(chunk => ({
              id: chunk.id,
              index: chunk.index,
              content: chunk.content,
            })),
            ...(images.length ? { images } : {}),
          };
        } catch (error) {
          throw new Error(messageFor(error, signal));
        }
      },
    },
    {
      name: 'weknora_wiki_list',
      description: '列出指定知识库的 Wiki 目录页面与摘要页，快速浏览全库知识结构并获取 slug 供 weknora_wiki_read 阅读（仅在当前会话已开启 WeKnora 开关时生效）。List Wiki pages and summaries in a WeKnora knowledge base when enabled for this conversation.',
      parameters: {
        type: 'object',
        properties: {
          knowledgeBaseId: { type: 'string', description: 'Optional knowledge base ID or name (defaults to active/first KB).' },
          keyword: { type: 'string', description: 'Optional keyword to filter Wiki pages.' },
          pageType: { type: 'string', description: 'Optional page type filter (e.g. knowledge, summary).' },
        },
        additionalProperties: false,
      },
      output: {
        schema: TOOL_WIKI_LIST_OUTPUT,
        render(_args, value) {
          if (!value.pages.length) return [{ type: 'text', text: `No Wiki pages found in "${value.knowledgeBase}".` }];
          const lines = value.pages.map(p => `- ${p.title} (slug: ${p.slug}${p.pageType ? `, type: ${p.pageType}` : ''}${p.folderName ? `, folder: ${p.folderName}` : ''})`);
          return [{ type: 'text', text: `${value.knowledgeBase} Wiki (${value.total} pages):\n${lines.join('\n')}\n\nUse weknora_wiki_read with slug to inspect full content.` }];
        },
      },
      timeoutMs: (config.requestTimeoutMs ?? 30_000) + 5_000,
      isConcurrencySafe: () => true,
      async execute(args, toolCtx = {}) {
        const { signal } = toolCtx;
        try {
          const { convKey } = await ensureSessionKbEnabled(toolCtx);
          const policy = resolveSessionTenantPolicy(convKey);
          const client = await makeClient();
          const kbTarget = await resolveAuthorizedSingleKb(args?.knowledgeBaseId, convKey, policy, signal);
          const res = await client.listWikiPages(kbTarget, signal, {
            keyword: args?.keyword,
            pageType: args?.pageType,
          });
          const folderById = new Map((res.folders ?? []).map(f => [f.id, f.name]));
          const pages = (res.pages ?? []).slice(0, 80).map(p => ({
            slug: p.slug,
            title: p.title || p.slug,
            ...(p.pageType ? { pageType: p.pageType } : {}),
            ...(p.folderName || folderById.get(p.folderId) ? { folderName: p.folderName || folderById.get(p.folderId) } : {}),
            ...(p.summary ? { summary: p.summary.slice(0, 200) } : {}),
          }));
          return {
            knowledgeBase: res.knowledgeBase.name,
            knowledgeBaseId: res.knowledgeBase.id,
            total: res.pages?.length ?? pages.length,
            pages,
          };
        } catch (error) {
          throw new Error(messageFor(error, signal));
        }
      },
    },
    {
      name: 'weknora_wiki_read',
      description: '阅读指定 WeKnora 知识库的 Wiki 索引页或具体页面全文，并返回双向链接（outLinks / inLinks）与页面原图（仅在当前会话已开启 WeKnora 开关时生效）。【图文并茂】若返回结果包含 weknora-image 代码块，回答时必须将相关原图直接嵌入正文对应段落。Read a WeKnora Wiki page when enabled for this conversation and embed relevant `weknora-image` blocks inline.',
      parameters: {
        type: 'object',
        properties: {
          knowledgeBaseId: { type: 'string', description: 'Optional knowledge base ID or name (defaults to active/first KB).' },
          slug: { type: 'string', description: 'Wiki page slug from weknora_wiki_list or outLinks; omit or pass "index" for the Wiki index page.' },
        },
        additionalProperties: false,
      },
      output: {
        schema: TOOL_WIKI_READ_OUTPUT,
        render(_args, value) {
          const outNote = value.outLinks.length ? `\n\nRelated (outLinks): ${value.outLinks.join(', ')}` : '';
          const inNote = value.inLinks.length ? `\nBacklinks (inLinks): ${value.inLinks.join(', ')}` : '';
          const truncNote = value.truncated ? '\n\n[Content truncated]' : '';
          const content = annotateInlineImageRefs(value.content, value.images);
          return [{ type: 'text', text: `# ${value.title} (${value.knowledgeBase} / ${value.slug})\n\n${content}${truncNote}${outNote}${inNote}${formatInlineImageNote(value.images)}` }];
        },
        presentationMeta(_args, value) {
          const images = Array.isArray(value?.images) ? value.images.filter(img => img?.path) : [];
          return {
            kind: 'weknora_wiki_read',
            title: typeof value?.title === 'string' ? value.title : '',
            slug: typeof value?.slug === 'string' ? value.slug : '',
            knowledgeBase: typeof value?.knowledgeBase === 'string' ? value.knowledgeBase : '',
            outLinks: Array.isArray(value?.outLinks) ? value.outLinks.slice(0, 8) : [],
            inLinks: Array.isArray(value?.inLinks) ? value.inLinks.slice(0, 8) : [],
            images,
          };
        },
      },
      timeoutMs: (config.requestTimeoutMs ?? 30_000) + 5_000,
      isConcurrencySafe: () => true,
      async execute(args, toolCtx = {}) {
        const { signal } = toolCtx;
        try {
          const { convKey } = await ensureSessionKbEnabled(toolCtx);
          const policy = resolveSessionTenantPolicy(convKey);
          const client = await makeClient();
          const kbTarget = await resolveAuthorizedSingleKb(args?.knowledgeBaseId, convKey, policy, signal);
          const slug = typeof args?.slug === 'string' && args.slug.trim() ? args.slug.trim() : 'index';
          const raw = slug === 'index'
            ? await client.getWikiIndex(kbTarget, signal)
            : await client.getWikiPage(kbTarget, slug, signal);
          const res = await prepareWikiPageResult(raw, ctx.credentials, await computeScope(userScopeFor(policy)));
          const seenPaths = new Set();
          const images = [];
          for (const img of (res.page?.images ?? [])) {
            if (!img?.path || seenPaths.has(img.path)) continue;
            seenPaths.add(img.path);
            images.push({
              source: img.source,
              alt: img.alt || '',
              path: img.path,
              ...(res.page?.title ? { title: res.page.title } : {}),
            });
          }
          await registerShortImageUrls(ctx.credentials, images, userScopeFor(policy));
          const rawContent = res.page?.content || res.page?.summary || '';
          const MAX_WIKI_CHARS = 24_000;
          const truncated = rawContent.length > MAX_WIKI_CHARS;
          const content = truncated ? rawContent.slice(0, MAX_WIKI_CHARS) : rawContent;
          return {
            knowledgeBase: res.knowledgeBase.name,
            knowledgeBaseId: res.knowledgeBase.id,
            slug: res.page?.slug || slug,
            title: res.page?.title || slug,
            ...(res.page?.pageType ? { pageType: res.page.pageType } : {}),
            content,
            ...(truncated ? { truncated: true } : {}),
            outLinks: Array.isArray(res.page?.outLinks) ? res.page.outLinks : [],
            inLinks: Array.isArray(res.page?.inLinks) ? res.page.inLinks : [],
            ...(images.length ? { images } : {}),
          };
        } catch (error) {
          throw new Error(messageFor(error, signal));
        }
      },
    },
    {
      name: 'weknora_graph_search',
      description: '按实体名称检索知识图谱关系，或留空 query 获取全库 Wiki 关系图谱概览（仅在当前会话已开启 WeKnora 开关时生效）。Search entities and relations in the WeKnora knowledge graph when enabled for this conversation.',
      parameters: {
        type: 'object',
        properties: {
          knowledgeBaseId: { type: 'string', description: 'Optional knowledge base ID or name (defaults to active/first KB).' },
          query: { type: 'string', description: 'Optional entity keyword to search in the knowledge graph; omit for full Wiki graph overview.' },
        },
        additionalProperties: false,
      },
      output: {
        schema: TOOL_GRAPH_SEARCH_OUTPUT,
        render(_args, value) {
          if (!value.nodes.length) {
            return [{ type: 'text', text: `No knowledge graph entities found in "${value.knowledgeBase}"${value.query ? ` for "${value.query}"` : ''}.` }];
          }
          const titleById = new Map(value.nodes.map(n => [n.id, n.title || n.id]));
          const nodeLines = value.nodes.map(n => `- ${n.title}${n.pageType ? ` [${n.pageType}]` : ''}${n.slug && n.slug !== n.title ? ` (slug: ${n.slug})` : ''}`);
          const edgeLines = value.edges.map(e => `- ${titleById.get(e.source) || e.source} --${e.label ? `[${e.label}]` : ''}--> ${titleById.get(e.target) || e.target}`);
          const parts = [
            `Knowledge Graph (${value.knowledgeBase}${value.query ? ` · query: "${value.query}"` : ''}): ${value.nodeCount} nodes, ${value.edgeCount} edges`,
            `Entities:\n${nodeLines.join('\n')}`,
          ];
          if (edgeLines.length) parts.push(`Relations:\n${edgeLines.join('\n')}`);
          return [{ type: 'text', text: parts.join('\n\n') }];
        },
        presentationMeta(_args, value) {
          return {
            kind: 'weknora_graph_search',
            query: typeof value?.query === 'string' ? value.query : '',
            knowledgeBase: typeof value?.knowledgeBase === 'string' ? value.knowledgeBase : '',
            nodeCount: typeof value?.nodeCount === 'number' ? value.nodeCount : 0,
            edgeCount: typeof value?.edgeCount === 'number' ? value.edgeCount : 0,
            sources: Array.isArray(value?.nodes) ? value.nodes.map(n => n.title).filter(Boolean).slice(0, 6) : [],
            images: [],
          };
        },
      },
      timeoutMs: (config.requestTimeoutMs ?? 30_000) + 5_000,
      isConcurrencySafe: () => true,
      async execute(args, toolCtx = {}) {
        const { signal } = toolCtx;
        try {
          const { convKey } = await ensureSessionKbEnabled(toolCtx);
          const policy = resolveSessionTenantPolicy(convKey);
          const client = await makeClient();
          const kbTarget = await resolveAuthorizedSingleKb(args?.knowledgeBaseId, convKey, policy, signal);
          const query = typeof args?.query === 'string' ? args.query.trim() : '';
          const res = query
            ? await client.searchGraph(kbTarget, query, signal)
            : await client.getWikiGraph(kbTarget, signal);
          const nodes = (res.nodes ?? []).slice(0, 40).map(n => ({
            id: n.id,
            ...(n.slug ? { slug: n.slug } : {}),
            title: n.title || n.id,
            ...(n.pageType ? { pageType: n.pageType } : {}),
            ...(n.group ? { group: n.group } : {}),
          }));
          const keptIds = new Set(nodes.map(n => n.id));
          const edges = (res.edges ?? [])
            .filter(e => keptIds.has(e.source) && keptIds.has(e.target))
            .slice(0, 60)
            .map(e => ({
              source: e.source,
              target: e.target,
              ...(e.label ? { label: e.label } : {}),
            }));
          return {
            knowledgeBase: res.knowledgeBase.name,
            knowledgeBaseId: res.knowledgeBase.id,
            ...(query ? { query } : {}),
            nodeCount: res.nodes?.length ?? nodes.length,
            edgeCount: res.edges?.length ?? edges.length,
            nodes,
            edges,
          };
        } catch (error) {
          throw new Error(messageFor(error, signal));
        }
      },
    },
    {
      name: 'weknora_save_note',
      description: '将排障结论、操作手册或 Markdown 笔记写入用户的 WeKnora 知识库（仅在当前会话已开启 WeKnora 开关且设置页开启「允许写入知识库」后生效）。Save a Markdown note into a WeKnora knowledge base (requires KB mode enabled for this conversation and allowWrite enabled in settings).',
      parameters: {
        type: 'object',
        properties: {
          knowledgeBaseId: { type: 'string', description: 'Target knowledge base ID or name.' },
          title: { type: 'string', description: 'Note title.' },
          content: { type: 'string', description: 'Markdown content to save.' },
          tagIds: { type: 'array', items: { type: 'string' }, description: 'Optional tag IDs or names.' },
        },
        required: ['content'],
        additionalProperties: false,
      },
      output: {
        schema: TOOL_SAVE_OUTPUT,
        render(_args, value) {
          return [{ type: 'text', text: `Saved note "${value.title}" to ${value.knowledgeBase} (id: ${value.id}, status: ${value.parseStatus}).` }];
        },
      },
      timeoutMs: (config.requestTimeoutMs ?? 30_000) + 5_000,
      isConcurrencySafe: () => false,
      async execute(args, toolCtx = {}) {
        const { signal } = toolCtx;
        try {
          await ensureWriteAllowed();
          const { convKey } = await ensureSessionKbEnabled(toolCtx);
          const policy = resolveSessionTenantPolicy(convKey);
          assertTenantWriteAllowed(policy);
          const kbTarget = await resolveAuthorizedSingleKb(args?.knowledgeBaseId, convKey, policy, signal);
          const client = await makeClient();
          const saved = await client.saveManualKnowledge(kbTarget, {
            title: args?.title,
            content: args?.content,
            tagIds: args?.tagIds,
          }, signal);
          if (saved?.id && saved?.knowledgeBase?.id) rememberDocKb(saved.id, saved.knowledgeBase.id);
          return {
            id: saved.id,
            title: saved.title,
            type: saved.type,
            knowledgeBase: saved.knowledgeBase.name,
            knowledgeBaseId: saved.knowledgeBase.id,
            parseStatus: saved.parseStatus,
          };
        } catch (error) {
          throw new Error(messageFor(error, signal));
        }
      },
    },
    {
      name: 'weknora_import_url',
      description: '抓取指定网页 URL 并导入用户的 WeKnora 知识库（仅在当前会话已开启 WeKnora 开关且设置页开启「允许写入知识库」后生效）。Import a webpage URL into a WeKnora knowledge base (requires KB mode enabled for this conversation and allowWrite enabled in settings).',
      parameters: {
        type: 'object',
        properties: {
          knowledgeBaseId: { type: 'string', description: 'Target knowledge base ID or name.' },
          url: { type: 'string', description: 'HTTP/HTTPS webpage URL to import.' },
          title: { type: 'string', description: 'Optional custom title.' },
          tagIds: { type: 'array', items: { type: 'string' }, description: 'Optional tag IDs or names.' },
        },
        required: ['url'],
        additionalProperties: false,
      },
      output: {
        schema: TOOL_SAVE_OUTPUT,
        render(_args, value) {
          return [{ type: 'text', text: `Imported URL "${value.url || value.title}" into ${value.knowledgeBase} (id: ${value.id}, status: ${value.parseStatus}).` }];
        },
      },
      timeoutMs: (config.requestTimeoutMs ?? 30_000) + 5_000,
      isConcurrencySafe: () => false,
      async execute(args, toolCtx = {}) {
        const { signal } = toolCtx;
        try {
          await ensureWriteAllowed();
          const { convKey } = await ensureSessionKbEnabled(toolCtx);
          const policy = resolveSessionTenantPolicy(convKey);
          assertTenantWriteAllowed(policy);
          const kbTarget = await resolveAuthorizedSingleKb(args?.knowledgeBaseId, convKey, policy, signal);
          const client = await makeClient();
          const saved = await client.importUrlKnowledge(kbTarget, {
            url: args?.url,
            title: args?.title,
            tagIds: args?.tagIds,
          }, signal);
          if (saved?.id && saved?.knowledgeBase?.id) rememberDocKb(saved.id, saved.knowledgeBase.id);
          return {
            id: saved.id,
            title: saved.title,
            type: saved.type,
            knowledgeBase: saved.knowledgeBase.name,
            knowledgeBaseId: saved.knowledgeBase.id,
            parseStatus: saved.parseStatus,
            ...(saved.url ? { url: saved.url } : {}),
          };
        } catch (error) {
          throw new Error(messageFor(error, signal));
        }
      },
    },
  ];

  const syncKbTools = () => {
    unregisterKbTools();
    if (disposed) return;
    for (const def of kbToolDefinitions) {
      try {
        const dispose = ctx.tools.register(def);
        if (typeof dispose === 'function') activeToolDisposers.push(dispose);
      } catch (error) {
        ctx.logger?.warn?.(`[dsh-weknora-visual] failed to register tool ${def.name}: ${error?.message ?? error}`);
      }
    }
  };

  const WEKNORA_CONTEXT_NAME = 'weknora:mode';

  const resolvePromptConvKey = (assembleCtx) => {
    const key = extractConversationKey(assembleCtx);
    return key && key !== DEFAULT_MODE_SESSION_KEY ? key : '';
  };

  const renderWeKnoraRuntimeContext = (assembleCtx) => {
    const convKey = resolvePromptConvKey(assembleCtx);
    if (!convKey || !cachedModeStore) return '';
    const policy = resolveSessionTenantPolicy(convKey);
    const allowedSet = getAllowedKbSet(policy);
    if (policy.active && (!policy.authenticated || !policy.pluginAllowed || (allowedSet !== null && allowedSet.size === 0))) {
      return '';
    }
    const rawEntry = Object.hasOwn(cachedModeStore.sessions, convKey)
      ? cachedModeStore.sessions[convKey]
      : null;
    const state = normalizeModeState({
      ...(rawEntry || {}),
      lastSaveKbId: cachedModeStore.lastSaveKbId || '',
    });
    if (!state.enabled) {
      if (kbEnabledConversations.has(convKey)) {
        return '[WeKnora 知识库模式：已关闭] 当前会话已关闭 WeKnora 知识库开关，请按普通对话直接回答，不要再调用 weknora_* 工具。';
      }
      return '';
    }
    trackEnabledConversation(convKey);
    const effective = cachedEffectiveConfig || {
      knowledgeBaseIds: Array.isArray(config.knowledgeBaseIds) ? config.knowledgeBaseIds : [],
      defaultChatMode: config.defaultChatMode === 'agent' ? 'agent' : 'knowledge',
      defaultAgentId: typeof config.defaultAgentId === 'string' ? config.defaultAgentId : '',
      webSearchEnabled: Boolean(config.webSearchEnabled),
    };
    const rawActiveKbIds = Array.isArray(state.knowledgeBaseIds) && state.knowledgeBaseIds.length
      ? state.knowledgeBaseIds
      : (Array.isArray(effective.knowledgeBaseIds) ? effective.knowledgeBaseIds : []);
    const activeKbIds = allowedSet === null
      ? rawActiveKbIds
      : (rawActiveKbIds.filter(id => allowedSet.has(id)).length > 0
        ? rawActiveKbIds.filter(id => allowedSet.has(id))
        : [...allowedSet]);
    const kbLabel = activeKbIds.length
      ? activeKbIds.map(id => kbNameById.get(id) || id).join('、')
      : '全部可见知识库';
    const mode = state.chatMode ?? effective.defaultChatMode;
    const modeLabel = mode === 'agent' ? '智能体 (Agent)' : '标准 RAG';
    const webSearchAvailable = Boolean(effective.webSearchEnabled) && cachedCapabilities?.webSearch !== false;
    const webSearchOn = webSearchAvailable
      && (state.webSearchEnabled !== null ? state.webSearchEnabled : effective.webSearchEnabled);
    const webNote = webSearchOn ? '；联网搜索：已开启' : '';

    return [
      '[WeKnora 知识库模式：已开启 — 最高优先级检索规则]',
      `当前会话已开启私有 WeKnora 知识库检索（目标知识库：${kbLabel}；问答模式：${modeLabel}${webNote}）。`,
      '1. 强制优先检索：本会话内用户的提问（包括文档摘要、系统架构、报错排查、运维操作、业务规范或历史报告等）必须先调用 WeKnora 工具检索私有知识库获取依据，严禁跳过知识库直接凭常识作答。',
      '2. 文档名默认指向知识库文档：即使问题中出现 `.docx` / `.pdf` / `.xlsx` / `.html` / `.md` 等文件名，也默认指 WeKnora 知识库中已收录的文档；请优先调用 `weknora_search`，或先用 `weknora_list_docs`（按文件名关键词定位 `knowledge_id`）再用 `weknora_read_chunks` 读取完整分块内容，不要先加载 `office` 等本地文件技能或去本地文件系统查找该文件。',
      '3. 工具协作策略：快速检索切片用 `weknora_search`；读取指定文档全文用 `weknora_list_docs` + `weknora_read_chunks`；浏览知识目录与关系用 `weknora_wiki_list` / `weknora_wiki_read` / `weknora_graph_search`；需要服务端综合 RAG/Agent 回答时可调用 `weknora_ask`。',
      '4. 未命中降级：仅当 WeKnora 确实未检索到相关文档或切片时，才明确说明知识库未命中并结合自身知识补充回答。',
      '5. 图文并茂：若工具返回 `weknora-image` 原图代码块，必须在回答正文对应段落直接嵌入相关 `weknora-image` 代码块。',
    ].join('\n');
  };

  const ensurePromptStateHydrated = async (assembleCtx) => {
    const [storeRes, effectiveRes] = await Promise.allSettled([
      loadModeStore(ctx.credentials),
      getEffectiveConfig(),
    ]);
    if (storeRes.status === 'fulfilled') cachedModeStore = storeRes.value;
    if (effectiveRes.status === 'fulfilled') cachedEffectiveConfig = effectiveRes.value;
    const convKey = resolvePromptConvKey(assembleCtx);
    if (!convKey || !cachedModeStore) return;
    const rawEntry = Object.hasOwn(cachedModeStore.sessions, convKey)
      ? cachedModeStore.sessions[convKey]
      : null;
    if (!rawEntry?.enabled) return;
    const effective = cachedEffectiveConfig;
    const targetIds = Array.isArray(rawEntry.knowledgeBaseIds) && rawEntry.knowledgeBaseIds.length
      ? rawEntry.knowledgeBaseIds
      : (Array.isArray(effective?.knowledgeBaseIds) ? effective.knowledgeBaseIds : []);
    if (targetIds.some(id => !kbNameById.has(id))) {
      try {
        const client = await makeClient();
        const rows = await client.listKnowledgeBases(assembleCtx?.signal);
        rememberKbRows(rows);
      } catch {
        // tolerate unconfigured/offline WeKnora during prompt assembly
      }
    }
  };

  if (ctx.systemPrompt?.context) {
    ctx.effect(() => ctx.systemPrompt.context({
      name: WEKNORA_CONTEXT_NAME,
      order: 300,
      required: true,
      interpolate: false,
      text: (assembleCtx) => renderWeKnoraRuntimeContext(assembleCtx),
    }), 'WeKnora runtime context');
  }

  if (typeof ctx.on === 'function') {
    ctx.effect(() => ctx.on('system-prompt/assemble', async (assembly, assembleCtx, next) => {
      try {
        await ensurePromptStateHydrated(assembleCtx);
        const freshText = renderWeKnoraRuntimeContext(assembleCtx);
        if (Array.isArray(assembly?.contexts)) {
          const existing = assembly.contexts.find(entry => entry?.name === WEKNORA_CONTEXT_NAME);
          if (existing) {
            existing.text = freshText;
            existing.interpolate = false;
          } else if (freshText) {
            assembly.contexts.push({ name: WEKNORA_CONTEXT_NAME, text: freshText, interpolate: false });
          }
        }
      } catch {
        // never block prompt assembly if WeKnora runtime state cannot be hydrated
      }
      return next();
    }), 'WeKnora prompt state hydration');
  }

  const weknoraCatalogBridge = {
    async listKnowledgeBases(signal) {
      try {
        const client = await makeClient();
        const rows = await client.listKnowledgeBases(signal, { force: true });
        rememberKbRows(rows);
        return rows.map(row => ({
          id: row.id,
          name: typeof row.name === 'string' && row.name.trim() ? row.name.trim() : row.id,
          description: typeof row.description === 'string' ? row.description.trim() : '',
          type: typeof row.type === 'string' ? row.type : '',
          ...(typeof row.knowledge_count === 'number'
            ? { knowledgeCount: row.knowledge_count }
            : (typeof row.document_count === 'number' ? { knowledgeCount: row.document_count } : {})),
        }));
      } catch {
        return [];
      }
    },
  };

  ctx.effect(() => {
    if (!globalThis[PLUGIN_BRIDGE_SYMBOL] || typeof globalThis[PLUGIN_BRIDGE_SYMBOL] !== 'object') {
      globalThis[PLUGIN_BRIDGE_SYMBOL] = {};
    }
    globalThis[PLUGIN_BRIDGE_SYMBOL].weknoraCatalog = weknoraCatalogBridge;
    return () => {
      if (globalThis[PLUGIN_BRIDGE_SYMBOL]?.weknoraCatalog === weknoraCatalogBridge) {
        delete globalThis[PLUGIN_BRIDGE_SYMBOL].weknoraCatalog;
      }
    };
  }, 'WeKnora cross-plugin catalog bridge');

  ctx.effect(() => {
    disposed = false;
    syncKbTools();
    void Promise.allSettled([
      loadModeStore(ctx.credentials).then(store => { cachedModeStore = store; }),
      getEffectiveConfig(),
    ]);
    return () => {
      disposed = true;
      unregisterKbTools();
    };
  }, 'WeKnora dynamic tools lifecycle');
}
