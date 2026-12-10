import { createHash } from 'node:crypto';
import Schema from '@deepseek-ai/schemastery';
import { createImageHandler, IMAGE_ROUTE, prepareResult, prepareSearchResult } from './host.js';
import { createWeknoraClient, normalizeBaseUrl, WeknoraError } from './weknora.js';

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
  requestTimeoutMs: Schema.number().step(1_000).min(1_000).max(120_000).default(30_000).description('普通接口请求超时（毫秒）'),
  chatTimeoutMs: Schema.number().step(1_000).min(5_000).max(900_000).default(180_000).description('知识库问答总超时（毫秒）'),
  streamIdleTimeoutMs: Schema.number().step(1_000).min(5_000).max(300_000).default(60_000).description('问答流无新数据空闲超时（毫秒）'),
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
  MISSING_BASE_URL: '尚未配置 WeKnora 服务地址（baseUrl）。请前往插件设置填写后重试。',
  MISSING_CREDENTIAL: '尚未配置 WeKnora API Key。请在插件设置中直接填写 API Key，或在 DSH 凭证管理中配置对应凭证后重试。',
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
    if (error.status === 401) return 'WeKnora 拒绝了当前 API Key（401），请检查插件设置中的密钥。';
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

export function apply(ctx, config) {
  const directKey = typeof config.apiKey === 'string' ? config.apiKey.trim() : '';
  const keyFingerprint = directKey
    ? `direct:${createHash('sha256').update(directKey).digest('hex').slice(0, 16)}`
    : `env:${config.apiKeyEnv}`;
  const scope = JSON.stringify([
    'weknora-visual-image-v2',
    config.baseUrl ? (() => { try { return normalizeBaseUrl(config.baseUrl); } catch { return ''; } })() : '',
    config.tenantId ?? '',
    keyFingerprint,
    [...(config.knowledgeBaseIds ?? [])].sort(),
    [...(config.storageOrigins ?? [])].sort(),
  ]);

  let cachedClient = null;
  let cachedApiKey = null;

  const resolveApiKey = async () => {
    if (directKey) return { value: directKey, source: 'config' };
    const credential = await ctx.credentials.resolve(config.apiKeyEnv);
    if (credential?.value) return { value: credential.value, source: `credential:${config.apiKeyEnv}` };
    return { value: '', source: 'none' };
  };

  const makeClient = async () => {
    if (!config.baseUrl || !config.baseUrl.trim()) throw new WeknoraError('MISSING_BASE_URL');
    const { value: apiKey } = await resolveApiKey();
    if (!apiKey) throw new WeknoraError('MISSING_CREDENTIAL');
    if (cachedClient && cachedApiKey === apiKey) return cachedClient;
    cachedClient = createWeknoraClient({ ...config, apiKey });
    cachedApiKey = apiKey;
    return cachedClient;
  };

  const ask = async (question, signal, options = {}) => {
    if (typeof question !== 'string' || !question.trim()) throw new WeknoraError('INVALID_QUERY');
    const client = await makeClient();
    const result = await client.ask(question, signal, options);
    return prepareResult(result, ctx.credentials, scope);
  };

  const search = async (query, signal, options = {}) => {
    if (typeof query !== 'string' || !query.trim()) throw new WeknoraError('INVALID_QUERY');
    const client = await makeClient();
    const result = await client.search(query, signal, {
      matchCount: config.defaultSearchCount,
      ...options,
    });
    return prepareSearchResult(result, ctx.credentials, scope);
  };

  ctx.effect(() => ctx.connection.fetch.register({
    path: IMAGE_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: createImageHandler({ connection: ctx.connection, credentials: ctx.credentials, scope, makeClient }),
  }), 'WeKnora image route');

  ctx.effect(() => ctx.commands.register({
    definitionId: '@local/dsh-weknora-visual',
    name: 'weknora',
    description: '向 WeKnora 知识库提问并展示图文回答（支持 --kb <ID或名称> 指定知识库）',
    input: { hint: '[--kb <知识库>] <问题>' },
    async handler({ rawInput, signal }) {
      try {
        const { query, knowledgeBaseIds } = parseCommandArgs(rawInput);
        return { kind: 'success', text: JSON.stringify(await ask(query, signal, { knowledgeBaseIds })) };
      } catch (error) {
        return { kind: 'error', text: messageFor(error, signal) };
      }
    },
  }), 'WeKnora ask command');

  ctx.effect(() => ctx.commands.register({
    definitionId: '@local/dsh-weknora-visual',
    name: 'weknora-search',
    description: '快速检索 WeKnora 知识库原文切片与配图（不走慢速生成）',
    input: { hint: '[--kb <知识库>] [--top <数量>] <关键词>' },
    async handler({ rawInput, signal }) {
      try {
        const { query, knowledgeBaseIds, matchCount } = parseCommandArgs(rawInput);
        return { kind: 'success', text: JSON.stringify(await search(query, signal, { knowledgeBaseIds, matchCount })) };
      } catch (error) {
        return { kind: 'error', text: messageFor(error, signal) };
      }
    },
  }), 'WeKnora search command');

  ctx.effect(() => ctx.commands.register({
    definitionId: '@local/dsh-weknora-visual',
    name: 'weknora-kbs',
    description: '列出当前 WeKnora API Key 可访问的所有知识库',
    async handler({ signal }) {
      try {
        const client = await makeClient();
        const rows = await client.listKnowledgeBases(signal, { force: true });
        const configuredSet = new Set(config.knowledgeBaseIds ?? []);
        return {
          kind: 'success',
          text: JSON.stringify({
            version: 1,
            kind: 'kbs',
            configuredIds: config.knowledgeBaseIds ?? [],
            knowledgeBases: rows.map(row => summarizeKb(row, configuredSet)),
          }),
        };
      } catch (error) {
        return { kind: 'error', text: messageFor(error, signal) };
      }
    },
  }), 'WeKnora list knowledge bases command');

  ctx.effect(() => ctx.commands.register({
    definitionId: '@local/dsh-weknora-visual',
    name: 'weknora-status',
    description: '检查 WeKnora 插件配置、鉴权状态与服务器连通性',
    async handler({ signal }) {
      const configuredBaseUrl = typeof config.baseUrl === 'string' ? config.baseUrl.trim() : '';
      const keyInfo = await resolveApiKey();
      const basePayload = {
        version: 1,
        kind: 'status',
        baseUrl: configuredBaseUrl,
        authSource: keyInfo.source,
        configuredKbCount: (config.knowledgeBaseIds ?? []).length,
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
  }), 'WeKnora status command');

  ctx.effect(() => ctx.tools.register({
    name: 'weknora_list_kbs',
    description: 'List all WeKnora knowledge bases accessible to the configured API key.',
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
    timeoutMs: config.requestTimeoutMs + 5_000,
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
    description: 'Search WeKnora knowledge bases for raw matching document chunks (fast retrieval without slow upstream LLM generation). Prefer this when you need to inspect source details, tables, or synthesize complex multi-step answers yourself.',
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
    timeoutMs: config.requestTimeoutMs * 2 + 5_000,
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
    description: 'Ask the configured WeKnora knowledge bases a question and receive a synthesized answer with source titles.',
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
    timeoutMs: config.chatTimeoutMs + 2 * config.requestTimeoutMs + 5_000,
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
