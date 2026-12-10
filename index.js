import { createHash } from 'node:crypto';
import Schema from '@deepseek-ai/schemastery';
import {
  createImageHandler,
  createSettingsHandler,
  createTestHandler,
  IMAGE_ROUTE,
  loadSavedSettings,
  maskSecret,
  prepareResult,
  prepareSearchResult,
  saveSettings,
  SETTINGS_ROUTE,
  TEST_ROUTE,
} from './host.js';
import { createWeknoraClient, normalizeBaseUrl, WeknoraError } from './weknora.js';

export const name = 'weknora-visual';
export const inject = ['commands', 'connection', 'credentials', 'tools'];

export const Config = Schema.object({
  baseUrl: Schema.string().default('').description('WeKnora 服务地址（可带或不带 /api/v1 后缀，例如 https://weknora.example.com）'),
  apiKey: Schema.string().role('secret').default('').description('WeKnora API Key（直接在此填写，留空则自动读取下方凭证引用）'),
  apiKeyEnv: Schema.string().pattern(/^[A-Za-z_][A-Za-z0-9_]*$/)
    .role('credential-ref').default('WEKNORA_API_KEY').description('DSH 凭证名称或环境变量名（上方 API Key 留空时生效）'),
  tenantId: Schema.string().default('').description('可选：WeKnora 租户 ID（X-Tenant-ID）'),
  knowledgeBaseIds: Schema.array(Schema.string()).default([]).description('可选：限定默认检索的知识库 ID 列表；留空则使用当前 Key 可见的全部知识库'),
  storageOrigins: Schema.array(Schema.string()).default([]).description('可选：允许加载外部公开图片的 HTTPS 源地址列表'),
  defaultSearchCount: Schema.number().step(1).min(1).max(20).default(6).description('纯检索（/weknora-search）默认返回切片数'),
  requestTimeoutMs: Schema.number().step(1).min(1_000).max(120_000).default(30_000).description('普通接口请求超时（毫秒）'),
  chatTimeoutMs: Schema.number().step(1).min(5_000).max(900_000).default(180_000).description('知识库问答总超时（毫秒）'),
  streamIdleTimeoutMs: Schema.number().step(1).min(5_000).max(300_000).default(60_000).description('问答流无新数据空闲超时（毫秒）'),
});

const TOOL_ASK_OUTPUT = {
  type: 'object',
  properties: {
    answer: { type: 'string' },
    sources: { type: 'array', items: { type: 'string' } },
    imageCount: { type: 'number' },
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

const ERRORS = {
  MISSING_BASE_URL: '尚未配置 WeKnora 服务地址（baseUrl）。请打开 DSH「设置 → WeKnora 知识库」填写后重试。',
  MISSING_CREDENTIAL: '尚未配置 WeKnora API Key。请打开 DSH「设置 → WeKnora 知识库」填写 API Key，或在 DSH 凭证管理中配置 WEKNORA_API_KEY。',
  INVALID_CONFIG: 'WeKnora 配置无效，请检查服务地址、租户 ID 或外部图片源配置。',
  INVALID_QUERY: '请输入要查询的问题或关键词。',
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
    if (error.status === 401) return 'WeKnora 拒绝了当前 API Key（401），请检查设置中的密钥。';
    if (error.status === 403) return 'WeKnora 拒绝访问（403），请检查该 Key 是否具有检索与问答权限。';
    if (error.status === 429) return 'WeKnora 请求频率受限（429），请稍后再试。';
    const base = ERRORS[error.code] ?? 'WeKnora 请求失败。';
    return error.detail ? `${base}\n详情：${error.detail}` : base;
  }
  return 'WeKnora 插件无法完成此次查询。';
}

export function parseCommandArgs(rawInput) {
  const input = typeof rawInput === 'string' ? rawInput.trim() : '';
  const knowledgeBaseIds = [];
  let matchCount;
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
    const topMatch = /^(?:--top|-n)(?:=|\s+)(\d+)(?:\s+|$)/u.exec(rest);
    if (topMatch) {
      matchCount = Math.min(20, Math.max(1, Number.parseInt(topMatch[1], 10)));
      rest = rest.slice(topMatch[0].length);
      continue;
    }
    break;
  }

  return {
    query: rest.trim(),
    knowledgeBaseIds: knowledgeBaseIds.length ? knowledgeBaseIds : undefined,
    matchCount,
  };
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

export function apply(ctx, config) {
  let savedOverrides = null;
  let cachedClient = null;
  let cachedClientKey = '';

  const loadOverrides = async () => {
    if (savedOverrides === null) {
      savedOverrides = await loadSavedSettings(ctx.credentials);
    }
    return savedOverrides;
  };

  const getEffectiveConfig = async () => {
    const saved = await loadOverrides();
    return {
      baseUrl: typeof saved.baseUrl === 'string' ? saved.baseUrl : (config.baseUrl ?? ''),
      apiKey: typeof saved.apiKey === 'string' ? saved.apiKey : (config.apiKey ?? ''),
      apiKeyEnv: typeof saved.apiKeyEnv === 'string' && saved.apiKeyEnv ? saved.apiKeyEnv : (config.apiKeyEnv || 'WEKNORA_API_KEY'),
      tenantId: typeof saved.tenantId === 'string' ? saved.tenantId : (config.tenantId ?? ''),
      knowledgeBaseIds: Array.isArray(saved.knowledgeBaseIds) ? saved.knowledgeBaseIds : (config.knowledgeBaseIds ?? []),
      storageOrigins: Array.isArray(saved.storageOrigins) ? saved.storageOrigins : (config.storageOrigins ?? []),
      defaultSearchCount: saved.defaultSearchCount ?? config.defaultSearchCount ?? 6,
      requestTimeoutMs: saved.requestTimeoutMs ?? config.requestTimeoutMs ?? 30_000,
      chatTimeoutMs: saved.chatTimeoutMs ?? config.chatTimeoutMs ?? 180_000,
      streamIdleTimeoutMs: saved.streamIdleTimeoutMs ?? config.streamIdleTimeoutMs ?? 60_000,
    };
  };

  const resolveApiKey = async (effective) => {
    const direct = typeof effective.apiKey === 'string' ? effective.apiKey.trim() : '';
    if (direct) return { value: direct, source: 'config' };
    const credential = await ctx.credentials.resolve(effective.apiKeyEnv);
    if (credential?.value) return { value: credential.value, source: `credential:${effective.apiKeyEnv}` };
    return { value: '', source: 'none' };
  };

  const computeScope = async () => {
    const effective = await getEffectiveConfig();
    const direct = typeof effective.apiKey === 'string' ? effective.apiKey.trim() : '';
    const keyFingerprint = direct
      ? `direct:${createHash('sha256').update(direct).digest('hex').slice(0, 16)}`
      : `env:${effective.apiKeyEnv}`;
    return JSON.stringify([
      'weknora-visual-image-v2',
      safeNormalizeUrl(effective.baseUrl),
      effective.tenantId ?? '',
      keyFingerprint,
      [...(effective.knowledgeBaseIds ?? [])].sort(),
      [...(effective.storageOrigins ?? [])].sort(),
    ]);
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
      const configuredSet = new Set(effective.knowledgeBaseIds ?? []);
      return {
        ok: true,
        baseUrl: status.baseUrl,
        latencyMs: status.latencyMs,
        knowledgeBases: status.knowledgeBases.map(row => summarizeKb(row, configuredSet)),
      };
    } catch (error) {
      return { ok: false, error: messageFor(error, signal) };
    }
  };

  const ask = async (question, signal, options = {}) => {
    if (typeof question !== 'string' || !question.trim()) throw new WeknoraError('INVALID_QUERY');
    const client = await makeClient();
    const result = await client.ask(question, signal, options);
    return prepareResult(result, ctx.credentials, await computeScope());
  };

  const search = async (query, signal, options = {}) => {
    if (typeof query !== 'string' || !query.trim()) throw new WeknoraError('INVALID_QUERY');
    const effective = await getEffectiveConfig();
    const client = await makeClient();
    const result = await client.search(query, signal, {
      matchCount: effective.defaultSearchCount,
      ...options,
    });
    return prepareSearchResult(result, ctx.credentials, await computeScope());
  };

  ctx.effect(() => ctx.connection.fetch.register({
    path: IMAGE_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: createImageHandler({ connection: ctx.connection, credentials: ctx.credentials, getScope: computeScope, makeClient }),
  }), 'WeKnora image route');

  ctx.effect(() => ctx.connection.fetch.register({
    path: SETTINGS_ROUTE,
    methods: ['GET', 'POST'],
    requestBody: 'buffered',
    fetch: createSettingsHandler({ connection: ctx.connection, getPublicSettings, updateSettings }),
  }), 'WeKnora settings route');

  ctx.effect(() => ctx.connection.fetch.register({
    path: TEST_ROUTE,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: createTestHandler({ connection: ctx.connection, testConnection }),
  }), 'WeKnora test route');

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
    description: '向 WeKnora 知识库提问并展示图文回答（支持 --kb <ID或名称> 指定知识库）',
    input: { hint: '<问题>' },
    async handler({ rawInput, signal }) {
      ctx.logger?.info?.(`[dsh-weknora-visual] /weknora invoked (${(rawInput || '').trim().length} chars)`);
      try {
        const { query, knowledgeBaseIds } = parseCommandArgs(rawInput);
        return { kind: 'success', text: JSON.stringify(await ask(query, signal, { knowledgeBaseIds })) };
      } catch (error) {
        return { kind: 'error', text: messageFor(error, signal) };
      }
    },
  }, 'WeKnora ask command');

  safeRegisterCommand({
    definitionId: '@local/dsh-weknora-visual/search',
    name: 'weknora-search',
    description: '快速检索 WeKnora 知识库原文切片与配图（不走慢速生成）',
    input: { hint: '<关键词>' },
    async handler({ rawInput, signal }) {
      ctx.logger?.info?.(`[dsh-weknora-visual] /weknora-search invoked`);
      try {
        const { query, knowledgeBaseIds, matchCount } = parseCommandArgs(rawInput);
        return { kind: 'success', text: JSON.stringify(await search(query, signal, { knowledgeBaseIds, matchCount })) };
      } catch (error) {
        return { kind: 'error', text: messageFor(error, signal) };
      }
    },
  }, 'WeKnora search command');

  safeRegisterCommand({
    definitionId: '@local/dsh-weknora-visual/kbs',
    name: 'weknora-kbs',
    description: '列出当前 WeKnora API Key 可访问的所有知识库',
    async handler({ signal }) {
      ctx.logger?.info?.(`[dsh-weknora-visual] /weknora-kbs invoked`);
      try {
        const effective = await getEffectiveConfig();
        const client = await makeClient();
        const rows = await client.listKnowledgeBases(signal, { force: true });
        const configuredSet = new Set(effective.knowledgeBaseIds ?? []);
        return {
          kind: 'success',
          text: JSON.stringify({
            version: 1,
            kind: 'kbs',
            configuredIds: effective.knowledgeBaseIds ?? [],
            knowledgeBases: rows.map(row => summarizeKb(row, configuredSet)),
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
    async handler({ signal }) {
      ctx.logger?.info?.(`[dsh-weknora-visual] /weknora-status invoked`);
      const effective = await getEffectiveConfig();
      const configuredBaseUrl = typeof effective.baseUrl === 'string' ? effective.baseUrl.trim() : '';
      const keyInfo = await resolveApiKey(effective);
      const basePayload = {
        version: 1,
        kind: 'status',
        baseUrl: configuredBaseUrl,
        authSource: keyInfo.source,
        configuredKbCount: (effective.knowledgeBaseIds ?? []).length,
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
        return {
          kind: 'success',
          text: JSON.stringify({
            ...basePayload,
            ok: true,
            baseUrl: status.baseUrl,
            latencyMs: status.latencyMs,
            accessibleKbCount: status.knowledgeBases.length,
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

  ctx.effect(() => ctx.tools.register({
    name: 'weknora_list_kbs',
    description: '列出用户配置的私有 WeKnora 知识库列表（包含名称、ID 与描述）。List all private WeKnora knowledge bases accessible to the user.',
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
    async execute(_args, { signal }) {
      try {
        const client = await makeClient();
        const rows = await client.listKnowledgeBases(signal);
        return {
          knowledgeBases: rows.map(row => ({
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
  }), 'WeKnora list KBs tool');

  ctx.effect(() => ctx.tools.register({
    name: 'weknora_search',
    description: '检索用户的私有 WeKnora 企业/个人知识库原文切片（秒级响应）。当用户询问公司内部系统、SAP/ERP、服务器 IP、传输路径、架构文档、运维手册、SOP 或任何私有专有术语时，必须优先调用此工具查阅知识库，不要仅凭通用常识猜测。Search the user’s private WeKnora knowledge bases for raw matching chunks (fast retrieval). ALWAYS call this first for internal systems, SAP, servers, runbooks, transport routes, SOPs, or domain-specific private docs.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query or keywords.' },
        knowledgeBaseIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional list of knowledge base IDs or names to narrow retrieval.',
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
        if (!value.results.length) return [{ type: 'text', text: `No matching chunks found in WeKnora for "${value.query}".` }];
        const blocks = value.results.map((item, idx) => {
          const score = item.score !== undefined ? ` | score: ${item.score.toFixed(3)}` : '';
          const imgs = item.imageCount ? ` | images: ${item.imageCount}` : '';
          return `[${idx + 1}] ${item.title || 'Untitled'} (${item.knowledgeBase}${score}${imgs})\n${item.excerpt}`;
        });
        return [{ type: 'text', text: blocks.join('\n\n---\n\n') }];
      },
    },
    timeoutMs: (config.requestTimeoutMs ?? 30_000) * 2 + 5_000,
    isConcurrencySafe: () => true,
    async execute(args, { signal }) {
      try {
        const result = await search(args?.query, signal, {
          knowledgeBaseIds: args?.knowledgeBaseIds,
          matchCount: args?.matchCount,
        });
        return {
          query: result.query,
          results: result.results.map(item => ({
            title: item.title,
            excerpt: item.excerpt,
            knowledgeBase: item.knowledgeBaseName ?? item.knowledgeBaseId ?? '',
            ...(item.score !== undefined ? { score: item.score } : {}),
            imageCount: item.images.length,
          })),
        };
      } catch (error) {
        throw new Error(messageFor(error, signal));
      }
    },
  }), 'WeKnora search tool');

  ctx.effect(() => ctx.tools.register({
    name: 'weknora_ask',
    description: '向用户的私有 WeKnora 知识库直接发起端到端 RAG 问答并返回综合回答与出处。Ask the user’s private WeKnora knowledge bases a question and receive a synthesized answer with sources. Prefer weknora_search first for fast raw chunk inspection.',
    parameters: {
      type: 'object',
      properties: {
        question: { type: 'string', description: 'Question to send to WeKnora.' },
        knowledgeBaseIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional list of knowledge base IDs or names to narrow the question.',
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
        return [{ type: 'text', text: `${state}${value.answer}${sources}${truncated}` }];
      },
    },
    timeoutMs: (config.chatTimeoutMs ?? 180_000) + 2 * (config.requestTimeoutMs ?? 30_000) + 5_000,
    isConcurrencySafe: () => true,
    async execute(args, { signal }) {
      try {
        const result = await ask(args?.question, signal, { knowledgeBaseIds: args?.knowledgeBaseIds });
        return {
          answer: result.answer,
          sources: result.references.map(reference => reference.title),
          imageCount: result.images.length,
          noMatch: result.noMatch,
          truncated: result.truncated,
        };
      } catch (error) {
        throw new Error(messageFor(error, signal));
      }
    },
  }), 'WeKnora ask tool');
}
