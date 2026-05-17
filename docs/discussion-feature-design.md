# AiArticle 多 AI 讨论功能 技术方案 v2.0

> 状态: **已确认** | 待开发

---

## 1. 产品定位

一个**多 AI 协作辩论系统**，支持 3+ 个 AI 模型/角色围绕同一话题进行结构化讨论。核心特性：

- **多 Agent 实时辩论** — Round 1 并行输出，后续轮次串行回应
- **分叉时间线** — 讨论可随时分叉，用户在不同时间点注入想法，从该点重新开始
- **讨论树可视化** — 独立页面展示完整讨论树，含所有分支和分叉点
- **持久化 + 回放** — 所有对话存本地 SQLite，支持历史查看和回放
- **模板系统** — 保存/复用角色+模型配置
- **导出** — Markdown 导出 + 一键转为写作素材

---

## 2. 核心机制

### 2.1 讨论流程

```
┌─────────────────────────────────────────────────────────┐
│                    Step 1: 选择模板/新建                  │
│  用户从模板库选择或创建新配置                             │
├─────────────────────────────────────────────────────────┤
│                    Step 2: 配置讨论                       │
│  话题 + 参与角色 + 模型绑定 + 停止条件                    │
├─────────────────────────────────────────────────────────┤
│                    Step 3: 实时讨论                       │
│  Round 1: 所有 Agent 并行输出（各自独立分析）              │
│  Round 2+: Agent 串行回应（A→B→C→D→...）                │
│  用户可随时: 发送消息介入 / 分叉 / 停止                   │
├─────────────────────────────────────────────────────────┤
│                    Step 4: 结果输出                       │
│  最终总结 + 历史回放 + 分叉树                             │
└─────────────────────────────────────────────────────────┘
```

### 2.2 发言顺序

```
Round 1 (并行):     A1 A2 A3 A4 A5   ← 同时开始，各自分析话题
         ↓
Round 2 (串行):     A1 → A2 → A3 → A4 → A5  ← 逐个回应，看到前面所有发言
         ↓
Round 3 (串行):     A1 → A2 → A3 → A4 → A5
         ↓
       ...
         ↓
Final:  总结者 综合所有观点输出结论
```

### 2.3 预定义角色

| 角色 | 职责 | 典型场景 |
|------|------|---------|
| **产品经理** | 定义需求、优先级、用户场景 | 需求讨论 |
| **前端工程师** | UI/UX 可行性、交互方案、性能 | 技术评审 |
| **后端工程师** | API 设计、数据库、架构 | 技术评审 |
| **架构师 / CTO** | 全局架构、技术选型、成本 | 架构决策 |
| **安全专家** | 漏洞分析、安全合规 | 安全审查 |
| **QA 测试** | 边界情况、异常流程、测试策略 | 质量评审 |
| **质疑者** | 批判性思考、找漏洞 | 通用 |
| **总结者** | 归纳、共识提炼 | 结束阶段 |
| **自定义** | 用户完全自定义 | 任意 |

### 2.4 模板系统

```
DiscussionTemplate
  ├─ name: "技术方案评审（标准版）"
  ├─ participants: [
  │    { role: "CTO",          model_id: 1, sort_order: 1 },
  │    { role: "前端工程师",    model_id: 1, sort_order: 2 },
  │    { role: "后端工程师",    model_id: 2, sort_order: 3 },
  │    { role: "QA 测试",       model_id: 3, sort_order: 4 },
  │    { role: "总结者",        model_id: 1, sort_order: 5 },
  │  ]
  ├─ stop_condition: { type: "rounds", value: 3 }
  └─ is_default: false
```

---

## 3. 分叉时间线系统

### 3.1 概念

讨论可以像 Git 分支一样在任意消息节点分叉。用户点击某条消息 → "从这里分叉" → 加入自己的思考 → 从该点创建新的讨论分支。

```
原始讨论:   R1-A1 → R1-A2 → R1-A3 → R2-A1 → R2-A2 → R2-A3 → Final
                                    │
                    用户在这里分叉: "我觉得 A2 的观点有误"
                                    │
                    分叉讨论:       R2-A1' → R2-A2' → R2-A3' → Final'
                                            │
                            用户再次分叉: "试试另一个方案"
                                            │
                            分叉讨论2:     R2-A2'' → R2-A3'' → Final''
```

### 3.2 数据模型

```sql
-- 讨论会话（树节点）
discussions
  id                  INTEGER PK
  user_id             INTEGER FK → users
  parent_discussion_id INTEGER FK → discussions (null = root)
  fork_at_message_id  INTEGER FK → discussion_messages (null = root)
  fork_label          TEXT        -- 用户分叉时的说明
  template_id         INTEGER FK → discussion_templates
  title               TEXT
  topic               TEXT
  constraints         TEXT
  status              TEXT        -- 'running' | 'completed' | 'stopped'
  total_rounds        INTEGER
  max_rounds          INTEGER
  stop_condition      TEXT        -- 'rounds' | 'consensus' | 'token_budget' | 'manual'
  total_tokens        INTEGER
  created_at          DATETIME
  updated_at          DATETIME

-- 讨论消息（每个 Agent 的发言 + 用户消息）
discussion_messages
  id                  INTEGER PK
  discussion_id       INTEGER FK → discussions
  participant_id      INTEGER FK → discussion_participants (null = user message)
  round               INTEGER
  role_type           TEXT
  role_label          TEXT
  model_name          TEXT
  content             TEXT
  is_user_message     BOOLEAN     -- true = 用户介入
  tokens              INTEGER
  created_at          DATETIME

-- 参与者配置
discussion_participants
  id                  INTEGER PK
  discussion_id       INTEGER FK → discussions
  model_id            INTEGER FK → models
  role_type           TEXT
  role_label          TEXT
  system_prompt       TEXT        -- 自定义覆盖
  sort_order          INTEGER
  is_synthesizer      BOOLEAN     -- 是否为总结者

-- 讨论模板
discussion_templates
  id                  INTEGER PK
  user_id             INTEGER FK → users
  name                TEXT
  is_default          BOOLEAN
  created_at          DATETIME

-- 模板参与者
discussion_template_participants
  id                  INTEGER PK
  template_id         INTEGER FK → discussion_templates
  model_id            INTEGER FK → models
  role_type           TEXT
  role_label          TEXT
  system_prompt       TEXT
  sort_order          INTEGER
  is_synthesizer      BOOLEAN
```

### 3.3 分叉操作流程

```
用户点击消息 → "从这里分叉"
  ├─ 弹出输入框："请说明为何分叉 + 你的想法或纠正"
  ├─ 创建新 Discussion:
  │   parent_discussion_id = 当前讨论 ID
  │   fork_at_message_id   = 点击的消息 ID
  │   fork_label           = 用户输入的说明
  │   复制参与者配置 + 话题 + 约束
  ├─ 将用户输入作为第一轮的第一条消息写入
  ├─ 继承父讨论中 fork_at_message_id 之前的所有历史
  └─ 启动新讨论
```

### 3.4 时间线页面（讨论树可视化）

新页面 `DiscussionTree.vue`：

```
┌──────────────────────────────────────────────────────────┐
│  🌲 讨论树: 微服务架构选型                                │
│                                                          │
│  主分支 ──────────────────────────────────────►          │
│  │                                                       │
│  ├─ ● R1-PM  "建议采用微服务..."                         │
│  ├─ ● R1-FE  "前端需要适配..."                           │
│  ├─ ● R1-BE  "后端拆分方案..."                           │
│  ├─ ● R1-CTO "整体架构建议..."                           │
│  ├─ ● R2-PM  "综合各位意见..."                           │
│  ├─ ● R2-FE  "对BE的方案有疑问..."  ← 分叉点1            │
│  │   │                                                   │
│  │   ├─ 分叉A: "纠正FE的技术误解" ──────►               │
│  │   │  ● R2-BE'  "FE的理解确实有偏差..."                │
│  │   │  ● R2-FE'  "感谢纠正，我重新考虑..."               │
│  │   │  ● Final'  "结论: 前后端一致同意方案A"             │
│  │   │                                                   │
│  │   └─ 分叉B: "试试完全不同的方案" ──────►              │
│  │      ● R2-BE''  "如果用BFF模式呢..."                  │
│  │      ● R2-FE''  "BFF对前端更友好..."                  │
│  │      ● R2-CTO'' "BFF增加运维复杂度..."                │
│  │      ● Final''  "结论: 方案A优于BFF"                   │
│  │                                                       │
│  ├─ ● R2-BE  "继续讨论..."                               │
│  ├─ ● R3-...                                             │
│  └─ ● Final  "最终结论..."                               │
└──────────────────────────────────────────────────────────┘
```

- 垂直时间线布局，分叉用缩进 + 连线表示
- 每个节点可点击 → 跳转到对应讨论详情
- 不同 Agent 用不同颜色标识
- 分叉点用特殊标记（🔀）

---

## 4. 后端 API

### 4.1 新增路由 `backend/src/routes/discussion.ts`

#### 讨论管理

| 方法 | 路径 | 说明 |
|------|------|------|
| **POST** | `/api/discussion/start` | 创建并启动讨论 → SSE 流 |
| **POST** | `/api/discussion/:id/stop` | 停止讨论 |
| **POST** | `/api/discussion/:id/fork` | 从指定消息分叉 |
| **GET** | `/api/discussion` | 讨论列表 |
| **GET** | `/api/discussion/:id` | 讨论详情（含所有消息） |
| **GET** | `/api/discussion/:id/tree` | 讨论树（含所有分叉） |
| **DELETE** | `/api/discussion/:id` | 删除讨论 |
| **POST** | `/api/discussion/:id/export` | 导出 Markdown |

#### 用户介入

| 方法 | 路径 | 说明 |
|------|------|------|
| **POST** | `/api/discussion/:id/message` | 用户在讨论中发送消息 |

#### 模板管理

| 方法 | 路径 | 说明 |
|------|------|------|
| **GET** | `/api/discussion/templates` | 模板列表 |
| **POST** | `/api/discussion/templates` | 创建模板 |
| **PUT** | `/api/discussion/templates/:id` | 更新模板 |
| **DELETE** | `/api/discussion/templates/:id` | 删除模板 |

#### 角色

| 方法 | 路径 | 说明 |
|------|------|------|
| **GET** | `/api/discussion/roles` | 预定义角色列表 |

### 4.2 SSE 消息格式

```
data: {"type":"meta","discussion_id":1,"title":"...","participants":[...]}\n\n
data: {"type":"round","round":1,"total":3}\n\n
data: {"type":"thinking","participant_id":1,"role":"CTO","model":"Claude..."}\n\n
data: {"type":"chunk","participant_id":1,"round":1,"content":"..."}\n\n
data: {"type":"chunk","participant_id":1,"round":1,"content":"..."}\n\n
data: {"type":"agent_done","participant_id":1,"round":1,"message_id":5,"tokens":1234}\n\n
data: {"type":"thinking","participant_id":2,"role":"前端","model":"GPT-4o"}\n\n
...
data: {"type":"user_message","message_id":10,"content":"..."}\n\n
data: {"type":"done","discussion_id":1,"summary":"..."}\n\n
data: {"type":"error","error":"..."}\n\n
```

### 4.3 讨论引擎 `backend/src/services/discussion-engine.ts`

```
DiscussionEngine
  ├─ start(topic, participants, options)    → async generator (SSE events)
  ├─ runParallelRound(round, participants)  → Round 1 parallel
  ├─ runSerialRound(round, participants, history) → Round 2+ serial
  ├─ buildContext(participant, history)     → construct prompt
  ├─ checkStopCondition()                   → boolean
  ├─ generateSummary(history)               → synthesized conclusion
  ├─ handleUserMessage(msg)                 → inject user message
  └─ handleFork(messageId, userInput)       → create fork discussion
```

---

## 5. 前端设计

### 5.1 路由

```typescript
{ path: '/discussion',                  name: 'discussion-list',   meta: { title: 'AI 讨论' } },
{ path: '/discussion/new',              name: 'discussion-new',    meta: { title: '新建讨论' } },
{ path: '/discussion/new?template=:id', name: 'discussion-new',    meta: { title: '新建讨论' } },
{ path: '/discussion/:id',              name: 'discussion-detail', meta: { title: '讨论详情' } },
{ path: '/discussion/:id/tree',          name: 'discussion-tree',  meta: { title: '讨论树' } },
```

### 5.2 侧边栏菜单

```
┌─ 创作 ─────────────────┐
│ 首页 热点 写作 编辑器  │
│ 💬 AI 讨论  ← 新增     │
└────────────────────────┘
```

### 5.3 页面设计

#### DiscussionList.vue — 讨论列表

```
┌──────────────────────────────────────────────────────────┐
│  💬 AI 讨论                    [+ 新建]  [📁 模板管理]   │
│                                                          │
│  [全部] [进行中] [已完成] [有分叉]              🔍 搜索  │
│                                                          │
│  ┌──────────────────────────────────────────────────────┐│
│  │ 📋 微服务架构选型             3 Agent · 4轮 · 已完成 ││
│  │    🔀 2 个分叉  · 2 小时前                          ││
│  ├──────────────────────────────────────────────────────┤│
│  │ 📋 API 设计规范              2 Agent · 2轮 · 进行中  ││
│  │    无分叉  · 刚刚                                   ││
│  └──────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────┘
```

#### DiscussionNew.vue — 新建讨论

```
┌──────────────────────────────────────────────────────────┐
│  ← 返回          新建讨论                                │
│                                                          │
│  从模板创建: [技术方案评审 ▼] [产品需求评审 ▼] [自定义]  │
│                                                          │
│  ┌─ 话题设置 ───────────────────────────────────────────┐│
│  │  标题  [___________________________]                 ││
│  │  话题  [___________________________]                 ││
│  │        [___________________________]                 ││
│  │  约束  [___________________________]                 ││
│  └──────────────────────────────────────────────────────┘│
│                                                          │
│  ┌─ 参与 AI ────────────────────────────────────────────┐│
│  │  [角色: CTO ▼]  [模型: Claude ▼]  [提示词覆盖: ...]  ││
│  │  [角色: 前端 ▼] [模型: GPT-4o ▼] [提示词覆盖: ...]   ││
│  │  [角色: 后端 ▼] [模型: DS ▼]     [提示词覆盖: ...]   ││
│  │  [角色: 总结 ▼] [模型: Claude ▼] [提示词覆盖: ...]   ││
│  │                              [+ 添加 AI]  [保存模板]  ││
│  └──────────────────────────────────────────────────────┘│
│                                                          │
│  ┌─ 停止条件 ───────────────────────────────────────────┐│
│  │  ☑ 最大轮次: [3]  ☐ 共识停止  ☐ Token上限: [50000]  ││
│  └──────────────────────────────────────────────────────┘│
│                                                          │
│              [ 开始讨论 ]                                 │
└──────────────────────────────────────────────────────────┘
```

#### DiscussionDetail.vue — 实时讨论

```
┌──────────────────────────────────────────────────────────┐
│  ← 列表  💬 API 设计规范  第 2/4 轮  [🌲 时间线]  [⏹] │
│                                                          │
│  👤 用户 (你): "请大家先聚焦 RESTful vs GraphQL"        │
│                                                          │
│  ┌─ Round 2 ────────────────────────────────────────────┐│
│  │                                                       ││
│  │  🔵 CTO (Claude)                                      ││
│  │  ┌──────────────────────────────────────────────────┐││
│  │  │ 综合上一轮讨论，我认为 RESTful 在当前场景下...    │││
│  │  │ 1. 团队已有丰富的 REST 经验                       │││
│  │  │ 2. GraphQL 的学习成本和运维复杂度...              │││
│  │  │ 3. 但考虑到前端需要灵活的数据查询...              │││
│  │  ├──────────────────────────────────────────────────┤││
│  │  │ [🔀 分叉] [📋 复制]  ·  1,234 tokens             │││
│  │  └──────────────────────────────────────────────────┘││
│  │                                                       ││
│  │  🟢 前端 (GPT-4o)                                     ││
│  │  ┌──────────────────────────────────────────────────┐││
│  │  │ CTO 的分析很全面，但从前端角度看...              │││
│  │  │ 正在生成中...▌                                   │││
│  │  └──────────────────────────────────────────────────┘││
│  └──────────────────────────────────────────────────────┘│
│                                                          │
│  ┌─ 输入 ───────────────────────────────────────────────┐│
│  │  [___________________________]  [发送]               ││
│  └──────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────┘
```

#### DiscussionTree.vue — 讨论树

```
┌──────────────────────────────────────────────────────────┐
│  ← 返回                   🌲 讨论时间线                  │
│                                                          │
│  ┌─ 所有分支 ──────────────────────────────────────────┐│
│  │                                                     ││
│  │  主分支 ▸ API 设计规范 (3轮 · 已完成)              ││
│  │  ├─ ● R1-CTO  "建议 RESTful..."                     ││
│  │  ├─ ● R1-FE   "前端需要灵活查询..."                  ││
│  │  ├─ ● R1-BE   "RESTful 更易维护..."                 ││
│  │  ├─ ● R2-CTO  "综合来看..."                          ││
│  │  ├─ ● R2-FE   "我同意但..."          ← 🔀 分叉点    ││
│  │  │   │                                               ││
│  │  │   ├─ 🔀 分叉A: "纠正FE的技术误解" (2轮)          ││
│  │  │   │  ├─ 👤 "FE 对 BFF 的理解有偏差..."           ││
│  │  │   │  ├─ ● R2-BE' "解释 BFF 的真正含义"           ││
│  │  │   │  └─ ● Final-A ✅                             ││
│  │  │   │                                               ││
│  │  │   └─ 🔀 分叉B: "试试 GraphQL" (3轮)              ││
│  │  │      ├─ 👤 "如果改用 GraphQL 会怎样"              ││
│  │  │      ├─ ● R2-CTO' "GraphQL 的优劣分析"           ││
│  │  │      ├─ ● R2-FE'  "前端视角..."                  ││
│  │  │      └─ ● Final-B ✅                              ││
│  │  │                                                   ││
│  │  ├─ ● R2-BE   "继续原有讨论..."                      ││
│  │  ├─ ● R3-CTO  "最终总结"                             ││
│  │  └─ ● Final ✅                                       ││
│  └─────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────┘
```

### 5.4 Pinia Store

```typescript
// frontend/src/stores/discussion.ts
interface DiscussionState {
  // Current discussion
  currentId: number | null
  discussion: Discussion | null
  messages: DiscussionMessage[]
  participants: Participant[]
  
  // Streaming state
  isRunning: boolean
  currentRound: number
  totalRounds: number
  activeSpeaker: Participant | null
  
  // Tree view
  discussionTree: DiscussionTreeNode | null
  
  // Templates
  templates: DiscussionTemplate[]
}

// Actions
startDiscussion(params)        → POST SSI
stopDiscussion()               → POST stop
forkFromMessage(msgId, input)  → POST fork
sendUserMessage(content)       → POST user message
loadDiscussion(id)             → GET detail
loadDiscussionTree(id)         → GET tree
exportDiscussion(id)           → POST export
// Template actions
loadTemplates()
createTemplate(data)
updateTemplate(id, data)
deleteTemplate(id)
```

---

## 6. 新增文件清单

```
backend/
  src/models/Discussion.ts
  src/models/DiscussionMessage.ts
  src/models/DiscussionParticipant.ts
  src/models/DiscussionTemplate.ts
  src/models/DiscussionTemplateParticipant.ts
  src/routes/discussion.ts
  src/services/discussion-engine.ts
  src/services/discussion-roles.ts

frontend/
  src/views/DiscussionList.vue
  src/views/DiscussionNew.vue
  src/views/DiscussionDetail.vue
  src/views/DiscussionTree.vue
  src/views/DiscussionTemplateManage.vue
  src/stores/discussion.ts
```

---

## 7. 开发阶段

| 阶段 | 内容 | 预估 |
|------|------|-----|
| **P1** | 数据模型 + 迁移（5 张新表） | 小 |
| **P2** | 预定义角色 + 模板 CRUD API | 中 |
| **P3** | 讨论引擎（Round 1 并行 + Round 2+ 串行 + SSE） | 大 |
| **P4** | 分叉系统（fork API + 上下文继承） | 中 |
| **P5** | 前端：新建讨论 + 模板选择 | 中 |
| **P6** | 前端：实时讨论界面（SSE 流式显示） | 大 |
| **P7** | 前端：讨论树可视化页面 | 大 |
| **P8** | 用户介入消息 + 讨论列表 | 中 |
| **P9** | 导出 Markdown + 一键转写作 | 小 |
| **P10** | 上下文压缩 + 共识判断 | 中 |

---

## 8. 确认清单

| # | 事项 | 状态 |
|---|------|------|
| 1 | Round 1 并行 + 后续串行 | ✅ |
| 2 | 用户介入功能 | ✅ |
| 3 | 8 个预定义角色 + 自定义 | ✅ |
| 4 | 讨论模板（保存/复用） | ✅ |
| 5 | 自动上下文压缩 | ✅ |
| 6 | 分叉时间线 + 持久化 + 导出 | ✅ |
| 7 | 多 Agent 支持（3+） | ✅ |

---

**确认无误后开始 P1 开发。**
