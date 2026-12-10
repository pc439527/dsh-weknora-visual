# WeKnora 知识库问答插件

在 DeepSeek Harness（DSH）中通过 **API 地址 + API Key** 接入腾讯开源知识库 [WeKnora](https://github.com/Tencent/WeKnora)，支持图文并茂的知识问答、秒级纯检索、知识库浏览、状态诊断以及 DSH Agent 工具调用。

## 配置

在 DSH 当前 Profile 的插件管理中安装并启用本插件，随后在**插件设置**中配置：

- `baseUrl`：**必填**，WeKnora 服务地址（可带或不带 `/api/v1` 后缀，例如 `https://your-weknora.example.com`）。
- `apiKey`：**推荐**，直接填写 WeKnora API Key（密码脱敏存储）；如果留空，插件会自动回退读取下方的 `apiKeyEnv`。
- `apiKeyEnv`：可选，DSH 凭证名称或环境变量名，默认 `WEKNORA_API_KEY`（当 `apiKey` 留空时生效）。
- `tenantId`：可选，显式指定 WeKnora 租户 ID（`X-Tenant-ID`）。
- `knowledgeBaseIds`：可选，限定默认检索的知识库 ID 列表；留空时使用当前 Key 可见的全部知识库。
- `storageOrigins`：可选，允许加载外部公开图片的 HTTPS 源地址列表。
- `defaultSearchCount`：可选，`/weknora-search` 默认返回的切片数量（默认 `6`）。
- `defaultChatMode`：可选，默认问答模式，支持 `knowledge`（标准 RAG）或 `agent`（智能体对话）。
- `defaultAgentId`：可选，默认使用的 WeKnora 智能体 ID（在设置页点击「测试连接」后可下拉选择）。
- `webSearchEnabled`：可选，默认开启联网搜索（需 WeKnora 服务端支持）。
- `allowWrite`：只读保护开关，默认 `false`；开启后才允许 `/weknora-save` 及写入类 Agent 工具写入知识库。
- `requestTimeoutMs` / `chatTimeoutMs` / `streamIdleTimeoutMs`：分别控制普通请求超时、问答总超时与流空闲超时。

配置完成后，可运行 `/weknora-status` 一键验证地址、鉴权、服务器连通性、服务端能力与写入权限状态。

## 可用命令

| 命令 | 说明 | 示例 |
| :--- | :--- | :--- |
| `/weknora [--new] [--kb <库>] [--tag <标签>] [--agent <ID>] [--web] <问题>` | 向 WeKnora 提问，默认自动复用最近会话支持多轮追问（`--new` 开启新会话），卡片支持模式/联网徽章与快捷追问 | `/weknora --kb 运维手册 --web sap ecc 有哪些服务器？` |
| `/weknora-search [--kb <库>] [--tag <标签>] [--top <数量>] <关键词>` | 秒级纯检索原文切片与配图，不走慢速模型生成，适合快速查表/查配置 | `/weknora-search --top 8 --tag 网络 ss4 传输路线` |
| `/weknora-kbs` | 列出当前 API Key 可访问的全部知识库（名称、ID、类型、状态），支持一键插入提问、检索、查看文档命令 | `/weknora-kbs` |
| `/weknora-docs [--kb <库>] [关键词]` | 查看知识库内的文档或 FAQ 条目清单、ID、分块数与解析状态 | `/weknora-docs --kb 运维手册 SAP` |
| `/weknora-save --kb <库> [--title <标题>] [--tag <标签>] <URL 或笔记>` | 将网页 URL 或 Markdown 笔记一键沉淀写入 WeKnora 知识库（受 `allowWrite` 只读保护） | `/weknora-save --kb 运维手册 --title "排障记录" 结论...` |
| `/weknora-status` | 检查服务地址、鉴权来源、延迟、可见知识库、智能体数量、服务端能力与写入开关状态 | `/weknora-status` |

输入框旁也提供 `WeKnora` 快捷按钮，点亮后会自动写入 `/weknora ` 前缀。

## Agent 工具（供 DSH 大模型主动调用）

当你希望由 DSH 主模型结合多轮上下文进行复杂分析时，无需加 `/weknora` 前缀，直接正常对话即可，模型可主动调用：

- `weknora_list_kbs`：查看可用知识库列表。
- `weknora_search`：检索原始知识库切片与出处（支持 `knowledgeBaseIds`、`tagIds`、`matchCount`）。
- `weknora_ask`：直接向 WeKnora 提问（支持 `knowledgeBaseIds`、`tagIds`、`mode`、`agentId`、`webSearchEnabled`、`sessionId` 多轮追问）。
- `weknora_list_docs`：列出指定知识库内的文档或 FAQ 条目清单（含 `knowledge_id` 与解析状态）。
- `weknora_read_chunks`：按 `knowledge_id` 读取文档完整分块原文，解决检索切片上下文不全的问题。
- `weknora_save_note`：将 Markdown 笔记写入知识库（需开启 `allowWrite`）。
- `weknora_import_url`：抓取网页 URL 导入知识库（需开启 `allowWrite`）。

## 开发验证

```bash
npm test
```

单元测试覆盖配置校验、知识库缓存与按名称解析、跨库/单库混合检索、SSE 断流与空闲超时、错误脱敏、图片代理鉴权及引用/思考标签清理。
