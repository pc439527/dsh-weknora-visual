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
- `requestTimeoutMs` / `chatTimeoutMs` / `streamIdleTimeoutMs`：分别控制普通请求超时、问答总超时与流空闲超时。

配置完成后，可运行 `/weknora-status` 一键验证地址、鉴权与服务器连通性。

## 可用命令

| 命令 | 说明 | 示例 |
| :--- | :--- | :--- |
| `/weknora [--kb <ID或名称>] <问题>` | 向 WeKnora 提问，在会话中展示图文问答卡片（支持 Markdown 表格、代码块、可放大图片与富文本参考资料） | `/weknora --kb 运维手册 sap ecc 有哪些服务器？` |
| `/weknora-search [--kb <ID或名称>] [--top <数量>] <关键词>` | 秒级纯检索原文切片与配图，不走慢速模型生成，适合快速查表/查配置 | `/weknora-search --top 8 ss4 传输路线` |
| `/weknora-kbs` | 列出当前 API Key 可访问的全部知识库（名称、ID、类型、状态），支持一键插入指定库提问或检索命令 | `/weknora-kbs` |
| `/weknora-status` | 检查服务地址、鉴权来源、延迟与可见知识库数量 | `/weknora-status` |

输入框旁也提供 `WeKnora` 快捷按钮，点亮后会自动写入 `/weknora ` 前缀。

## Agent 工具（供 DSH 大模型主动调用）

当你希望由 DSH 主模型结合多轮上下文进行复杂分析时，无需加 `/weknora` 前缀，直接正常对话即可，模型可主动调用：

- `weknora_list_kbs`：查看可用知识库列表。
- `weknora_search`：检索原始知识库切片与出处，交由 DSH 主模型综合推理（速度快、不触发 WeKnora 后端小模型输出上限）。
- `weknora_ask`：直接向 WeKnora 提问（支持指定 `knowledgeBaseIds`）。

## 开发验证

```bash
npm test
```

单元测试覆盖配置校验、知识库缓存与按名称解析、跨库/单库混合检索、SSE 断流与空闲超时、错误脱敏、图片代理鉴权及引用/思考标签清理。
