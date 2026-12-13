# dsh-weknora-visual · WeKnora 知识库工作台插件

[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-Plugin-16a34a?style=flat-square)](https://github.com/pc439527/dsh-weknora-visual)
[![WeKnora API](https://img.shields.io/badge/WeKnora-API%20v1-3b82f6?style=flat-square)](https://github.com/Tencent/WeKnora)
[![Version](https://img.shields.io/badge/version-0.6.0-22c55e?style=flat-square)](#)
[![DSH](https://img.shields.io/badge/DeepSeek%20Harness-%3E%3D0.3.0--rc.1-16a34a?style=flat-square)](#)
[![Tests](https://img.shields.io/badge/tests-43%20passed-22c55e?style=flat-square)](#开发与测试)

> 适配 DSH `^0.3.0-rc.1`：使用 React 19 客户端、动态 Client 包与 Cordis 插槽/服务（无需为旧版做迁移）。

在 **DeepSeek Harness（DSH）** 中无缝接入腾讯开源知识库 [WeKnora](https://github.com/Tencent/WeKnora) —— 将 **侧边栏知识库工作台（文档 / Wiki / 知识图谱）**、**正文高清图文问答**、**多轮与 Agent 对话**、**一键沉淀入库** 以及 **输入框按需开关** 融为一体。

---

## 界面预览

### 1. 左侧栏「WeKnora 知识库」工作台（文档 · Wiki · 图谱）

参照原版 WeKnora 界面构建，支持切换/新建知识库、拖拽上传多文件、网页与笔记入库、点击行内全文/分块预览、原文件下载、Wiki 目录树与双向链阅读，以及交互式 SVG 知识图谱。

![WeKnora 知识库工作台预览](docs/workbench-preview.svg)

### 2. 对话内图文问答 & 输入框一键开关

输入框左侧提供 **WeKnora 开关按钮**（绿点亮起即启用知识库工具，关闭时动态注销工具不干扰普通对话）；回答支持 Markdown 表格、代码块、正文内嵌知识库原图（点击灯箱放大）以及多轮追问快捷操作。

![WeKnora 图文问答与开关预览](docs/chat-preview.svg)

---

## 核心特性

| 模块 | 能力亮点 |
| :--- | :--- |
| **侧边栏知识工作台** | 左侧栏独立入口「WeKnora 知识库」，支持切换/新建知识库、文档搜索与分页、解析中自动轮询进度、批量打标/批量删除、完整标签管理（新建/重命名/删除）、FAQ 问答对增删改、拖拽上传多文件与网页/笔记导入 |
| **工作台 ↔ 对话双向联动** | 文档预览抽屉、Wiki 页面与图谱详情均支持一键复制 `/weknora` 提问命令；对话卡片与工具卡片的来源徽章支持一键定位到侧边栏工作台对应文档/Wiki/图谱 |
| **文档点击预览 & 下载** | 点击任意文档行即展开预览面板，支持「全文预览 / 分块视图」切换、内嵌图片点击放大、长文档翻页以及「下载原文件」 |
| **Wiki & 知识图谱** | 顶栏 `文档 / Wiki / 图谱` 三页签：Wiki 支持索引页、知识/摘要双栏、目录树、服务端搜索、`[[双向链接]]` 跳转、阅读历史前进/后退、TOC 大纲定位与正文安全代理原图；图谱支持类型图例筛选、自动适配视图（Fit）、1跳/2跳邻域聚焦、实体检索与一键跳转 Wiki |
| **正文图文并茂** | 基于 `AES-256-GCM` 密封令牌与浏览器会话鉴权的图片安全代理，支持 `/weknora` 卡片与普通对话回复正文（`weknora-image` 块）高清内嵌渲染，永不暴露上游 API Key |
| **多轮 · Agent · 联网 · 标签** | `/weknora` 按会话隔离复用上下文（支持 `--new` 开新会话、`--session <ID>` 精准续接），支持 `--agent <ID>`、`--web`、`--tag <标签>`，回答卡片支持一键「存入知识库」 |
| **快捷控制面板 & 状态持久化** | 输入框 `WeKnora` 按钮持久化开关状态并附带 `▾` 快捷面板，可随时勾选当前检索知识库、切换 `RAG / Agent` 模式与联网搜索；默认开启「只读保护（`allowWrite: false`）」 |

---

## 架构概览

```mermaid
flowchart LR
  subgraph DSH["DeepSeek Harness (DSH)"]
    UI["左侧栏工作台<br/>文档 · Wiki · 图谱"]
    Chat["对话界面<br/>WeKnora 开关 · 卡片 · 原图渲染"]
    Settings["DSH 原生设置页<br/>热保存 · 测试连接"]
  end

  subgraph Plugin["dsh-weknora-visual (Host)"]
    Routes["安全路由 (浏览器会话鉴权)<br/>/workbench · /image · /mode · /settings · /test"]
    Cmds["斜杠命令 & Agent 工具<br/>/weknora* · weknora_*"]
    Seal["AES-256-GCM 图片令牌 & 脱敏层"]
  end

  subgraph WK["WeKnora Server (/api/v1)"]
    RAG["knowledge-chat · agent-chat<br/>knowledge-search · hybrid-search"]
    Docs["knowledge-bases · knowledge/file<br/>manual · url · chunks · download · faq"]
    WG["wiki/pages · wiki/index<br/>wiki/graph · graph-search"]
  end

  UI --> Routes
  Chat --> Routes
  Chat --> Cmds
  Settings --> Routes
  Routes --> Seal --> WK
  Cmds --> Seal
```

---

## 快速配置

在 DSH 当前 Profile 中安装并启用本插件后，打开 **设置 → WeKnora 知识库**（保存后立即生效，无需重启）：

| 配置项 | 说明 | 默认值 |
| :--- | :--- | :--- |
| `baseUrl` | **必填**，WeKnora 服务地址（可带或不带 `/api/v1` 后缀，例如 `https://your-weknora.example.com`） | `""` |
| `apiKey` | **推荐**，WeKnora API Key（脱敏存储）；留空则回退读取 `apiKeyEnv` | `""` |
| `apiKeyEnv` | DSH 凭证名称或环境变量名（`apiKey` 留空时生效） | `WEKNORA_API_KEY` |
| `tenantId` | 可选，租户 ID（`X-Tenant-ID`） | `""` |
| `knowledgeBaseIds` | 可选，默认检索的知识库 ID 列表（点击「测试连接」可直接勾选）；留空表示全部可见知识库 | `[]` |
| `defaultChatMode` | 默认问答模式：`knowledge`（标准 RAG）或 `agent`（智能体对话） | `knowledge` |
| `defaultAgentId` | 可选，默认使用的 WeKnora 智能体 ID（测试连接自动拉取列表） | `""` |
| `webSearchEnabled` | 默认开启联网搜索（需 WeKnora 服务端支持） | `false` |
| `allowWrite` | **只读保护开关**：开启后才允许 `/weknora-save` 及写入类 Agent 工具写入知识库 | `false` |
| `defaultSearchCount` | `/weknora-search` 默认返回切片数（1–20） | `6` |
| `storageOrigins` | 可选，允许加载外部公开图片的 HTTPS 源列表 | `[]` |
| `requestTimeoutMs` / `chatTimeoutMs` / `streamIdleTimeoutMs` | 普通请求 / 问答总超时 / 流空闲超时（毫秒） | `30000` / `180000` / `60000` |

> 点击设置页 **「测试连接并拉取知识库」** 可一次校验连通性、延迟、可见知识库、可用智能体及服务端能力（VLM / Agent / WebSearch / FAQ）。

---

## 斜杠命令

| 命令 | 说明 | 示例 |
| :--- | :--- | :--- |
| `/weknora [--new] [--session <ID>] [--kb <库>] [--tag <标签>] [--agent <ID>] [--web] <问题>` | 发起图文知识库问答，按对话隔离复用会话（`--new` 开新会话，`--session` 指定会话），卡片支持一键存入知识库 | `/weknora --kb 运维知识库 --web SS4 传输路径？` |
| `/weknora-search [--kb <库>] [--tag <标签>] [--top <数量>] <关键词>` | 秒级纯检索原文切片与配图（不走慢速生成，自动降级至单库混合检索） | `/weknora-search --top 8 --tag 架构 端口` |
| `/weknora-kbs` | 列出当前 API Key 可访问的全部知识库，支持一键插入提问 / 检索 / 文档命令 | `/weknora-kbs` |
| `/weknora-docs [--kb <库>] [关键词]` | 列出知识库内的文档或 FAQ 清单、ID、分块数与解析状态 | `/weknora-docs --kb 运维知识库 SAP` |
| `/weknora-save --kb <库> [--title <标题>] [--tag <标签>] <URL 或笔记>` | 将网页 URL 或 Markdown 笔记沉淀写入知识库（受 `allowWrite` 保护） | `/weknora-save --kb 运维知识库 --title "排障结论" ...` |
| `/weknora-status` | 诊断服务地址、鉴权来源、延迟、知识库/智能体数量、服务端能力与写入权限 | `/weknora-status` |

---

## Agent 工具（供 DSH 大模型按需调用）

点亮输入框旁的 **`WeKnora`** 按钮后，以下 10 个工具将动态注册供大模型自主调用（关闭按钮即刻注销；开关与快捷面板作用域持久化保存，重启自动恢复）：

| 工具名 | 用途 |
| :--- | :--- |
| `weknora_list_kbs` | 获取可用知识库列表（名称、ID、类型、描述） |
| `weknora_search` | 快速检索知识库原文切片与配图（支持 `knowledgeBaseIds`、`tagIds`、`matchCount`） |
| `weknora_ask` | 端到端 RAG / Agent 问答（支持 `mode`、`agentId`、`webSearchEnabled`、`sessionId` 多轮追问） |
| `weknora_list_docs` | 列出指定知识库内的文档或 FAQ 清单（含 `knowledge_id`、状态与可用标签列表） |
| `weknora_read_chunks` | 按 `knowledge_id` 读取文档完整分块与内嵌原图，补全检索切片上下文并支持正文出图 |
| `weknora_wiki_list` | 列出指定知识库的 Wiki 页面与摘要目录，获取 `slug` 供进一步阅读 |
| `weknora_wiki_read` | 阅读指定 Wiki 索引页或具体页面全文，并返回双向链接（`outLinks` / `inLinks`） |
| `weknora_graph_search` | 按实体检索知识图谱关系，或留空 `query` 拉取全库 Wiki 关系图谱概览 |
| `weknora_save_note` | 将排障总结或 Markdown 笔记写入知识库（需开启 `allowWrite`） |
| `weknora_import_url` | 抓取网页 URL 导入知识库（需开启 `allowWrite`） |

---

## 开发与测试

客户端代码按领域拆分为 `src/client-helpers.js` 与 `src/client/*.js`（12 个模块），通过零依赖构建脚本编译打包为 `client.js`：

```bash
npm run build:client
node --check index.js && node --check host.js && node --check weknora.js && node --check xlsx-preview.js && node --check client.js
npm test
```

当前包含 **43 项单元测试**，覆盖配置与 URL 校验、知识库缓存与按名称解析、模式开关与快捷作用域持久化、多会话 LRU 隔离与 `--session`/404 重建、Agent/联网/标签过滤与增删改、文档批量改标/分块原图/FAQ 增删改/文件上传/删除、PDF 内联可读文件名代理、零依赖 `.xlsx` 多工作表解析、DOCX 呼出框 Markdown 与分块重叠去重、Wiki 索引概览与知识图谱非重叠聚类布局、只读保护拦截、SSE 断流与空闲超时、错误脱敏及加密图片代理鉴权。
