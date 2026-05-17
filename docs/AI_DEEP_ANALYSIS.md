# 🔬 AI 深度源码分析 — AiArticle

> **生成时间**: 2026/5/12 16:33:29
> **源文件数**: 218
> **分析模块数**: 5
> **分析模型**: deepseek-v4-pro

---

## 📐 架构总览

好的，基于您提供的所有模块分析，以下是项目架构总览。

---

# 项目架构总览

本系统是一个**全栈 AI 内容创作与管理平台**，采用前后端分离架构。前端为 SPA（单页应用），后端为 Node.js API 服务器。系统核心能力包括：AI 多模态内容生成（文本、图片、音乐）、模型配置的集中化管理、外部热点数据聚合，以及基础的写作向导和讨论功能。

## 系统架构层次

系统遵循**分层架构**模式，数据流清晰地从用户界面层逐层传递到外部服务，各层职责分明：

-   **前端展示与交互层** (`frontend/src/views`, `components`)
    -   **职责**：负责 UI 渲染、用户交互和页面路由。页面组件作为“协调器”，组合各个子组件，并驱动 Pinia Store 和 API 调用。
    -   **核心**：`WriteWizard.vue`（向导式生成）、`ModelManager.vue`等管理页面。
    -   **关系**：组件内的用户操作（点击、输入）会触发 Store 的 Action 或直接调用 API 模块。

-   **前端状态管理层** (`frontend/src/stores`)
    -   **职责**：管理跨组件共享的应用状态（如用户认证、向导步骤与数据）和业务逻辑。
    -   **核心**：`wizard` Store（管理写作流程）和 `app` Store（管理全局 UI 状态）。
    -   **关系**：视图组件通过 `useStore()` 消费状态和触发 Action，Store 内部调用 API 服务与后端通信。

-   **API 路由层** (`backend/src/routes`)
    -   **职责**：作为后端入口，定义 RESTful API 接口，处理请求/响应格式（如统一 `{ code: 200, data: ... }` 结构），并进行初步的敏感信息过滤。
    -   **核心**：`models.ts`、`image-models.ts`、`creative-models.ts` 三个路由文件。
    -   **关系**：接收前端 HTTP 请求，解析参数，调用业务服务层，并将结果返回给前端。

-   **业务服务层** (`backend/src/services`)
    -   **职责**：封装核心业务逻辑，是系统的“大脑”。它抽象了与外部 AI 提供商、第三方数据源的交互，并提供给路由层调用。
    -   **核心**：`model-adapter.ts`（文本生成）、`image-service.ts`（图片生成）、`hot-service.ts`（热搜聚合）。
    -   **关系**：被路由层调用，在执行任务时依赖数据模型层来读写数据，并调用外部 API。

-   **数据模型层** (`backend/src/models`)
    -   **职责**：通过 ORM 框架定义数据库表结构与关联关系，为上层提供类型安全的数据持久化与查询能力。
    -   **核心**：`setupAssociations.ts` 和各种模型类。
    -   **关系**：由业务服务层调用，执行具体的 CRUD 操作，与数据库直接交互。

-   **外部服务层**
    -   **职责**：系统依赖的第三方 AI 能力与数据源。
    -   **核心**：OpenAI、Anthropic、MiniMax、Stability AI、微博热榜等。
    -   **关系**：由业务服务层通过 HTTP 协议调用。

## 核心业务流程

### 1. AI 文本/多媒体生成流程 (向导式写作)
-   **起点**：用户在 `WriteWizard.vue` 页面的第一步输入主题。
-   **数据流向**：
    1.  `StepTopic.vue` 组件更新 `wizard` Store 中的 `topic`。
    2.  用户进入写作步骤 `StepWrite.vue`，触发 `wizard` Store 的生成 Action。
    3.  Store 调用 `POST /api/generate` 接口，传入主题和指定的模型 ID。
    4.  路由层 `models.ts` 接收到请求，从数据库查询 `TextModel` 配置。
    5.  调用业务层 `model-adapter.ts` 的 `generateStream` 函数。
    6.  适配器解密 `api_key`，根据模型类型（OpenAI/Anthropic）调用对应 SDK。
    7.  后端通过 SSE (Server-Sent Events) 将生成的文本流式返回给前端。
    8.  `StepWrite.vue` 实时更新编辑器内容。
    9.  用户完成后点击保存，`wizard.saveDraft()` 通过 `POST /api/articles` 将内容持久化到数据库。

**关键文件**: `WriteWizard.vue`, `StepWrite.vue`, `stores/wizard.ts`, `models.ts`, `model-adapter.ts`, `TextModel.ts`

### 2. AI 模型配置与测试流程
-   **起点**：管理员在前端 `ModelManager.vue` 页面添加一个新的 AI 模型配置。
-   **数据流向**：
    1.  用户填写表单（提供方、API 密钥、模型名等），点击“保存并测试”。
    2.  前端调用 `POST /api/models` 创建新模型。
    3.  路由层 `models.ts` 将数据写入数据库。
    4.  紧接着，前端调用 `POST /api/models/:id/test`。
    5.  路由层从 DB 读取模型信息，调用 `model-adapter.ts` 的 `testConnection` 函数。
    6.  适配器使用模型配置向 AI 提供商发送一个微小的测试请求。
    7.  测试结果 `{ ok: boolean }` 通过 API 返回前端，告知用户配置是否有效。

**关键文件**: `ModelManager.vue`, `models.ts`, `model-adapter.ts`, `TextModel.ts`

### 3. 外部热点数据聚合流程
-   **起点**：前端 `HotList.vue` 页面加载，或任何需要热点数据的组件。
-   **数据流向**：
    1.  前端调用 `GET /api/hot?source=weibo`。
    2.  API 路由触发 `hot-service.ts` 的 `fetchWithCache('weibo')`。
    3.  `fetchWithCache` 检查 `HotSearch` 表的 TTL 缓存。
    4.  **缓存命中**：直接返回数据库中的数据。
    5.  **缓存未命中/过期**：调用 `fetchWeibo()` 函数，用 `fetch` 爬取微博网页，用 `cheerio` 解析出热搜列表。
    6.  清空旧缓存，将新数据批量写入 `HotSearch` 表。
    7.  将最新的热搜列表返回前端。
    8.  若爬取失败，则降级返回数据库中已过期的缓存数据。

**关键文件**: `HotList.vue`, `hot-service.ts`, `HotSearch.ts`

## 技术栈与决策

| 层级 | 技术选型 | 决策原因 |
| :--- | :--- | :--- |
| **前端** | **Vue 3** (Composition API) | 提供了灵活的代码组织方式和优秀的 TypeScript 支持，`<script setup>` 语法糖提升了开发效率。 |
| | **Pinia** | Vue 3 官方推荐的状态管理库，类型安全，模块化设计，完美替代 Vuex。 |
| | **Tailwind CSS** | 实用类优先的 CSS 框架，能快速构建一致、可定制的 UI，组件样式不易冲突，适合小型团队快速迭代。 |
| | **Vue Router** | Vue 官方路由，与框架深度集成。 |
| **后端** | **Koa.js** | 轻量、现代的 Node.js 框架，通过中间件组合提供了高度的灵活性和控制力，比 Express 更适合异步操作。 |
| | **Sequelize** | 成熟的 Promise 式 ORM，支持多种 SQL 数据库，提供模型定义、关联和迁移能力，屏蔽了底层 SQL 差异。 |
| | **TypeScript** (前后端) | 为整个项目提供了静态类型检查，极大提升了代码质量和可维护性，尤其是在模型和 API 接口的定义上。 |
| **外部库** | **OpenAI / Anthropic SDK** | 直接使用官方 SDK 保证了与 AI 服务商的第一时间兼容性和功能完整性。 |
| | **Cheerio** | 服务端轻量级 jQuery 实现，用于快速解析 HTML（如百度热搜），性能高，API 友好。 |
| **数据库** | MySQL / PostgreSQL | 关系型数据库，通过 Sequelize 的抽象，可在两者间灵活切换，适合存储结构化、关联性强的业务数据。 |

## 安全 & 许可证

### 认证与授权
基于模块分析，当前代码未显式体现完整的认证授权机制（如 JWT 或 Session 中间件）。但 `backend/src/routes` 中的 API 接口推测应在 `koa-router` 外层挂载认证中间件，以保护管理类接口（如模型配置的增删改查）。

### 敏感数据保护
-   **加密存储**: `backend/src/services` 明确引用了 `encryption` 模块，**API 密钥（`api_key`）在存入数据库前必须经过加密**。在调用外部服务时，由业务层统一解密后使用，确保核心密钥不以明文形式落盘。
-   **输出过滤**: API 路由层在返回模型数据时，大多数查询都使用了 `attributes: { exclude: ['api_key'] }`，防止密钥泄露到前端。但分析报告中特别指出了部分更新和详情接口可能存在遗漏，这是一个需要立即修复的安全风险。

### 许可证
系统设计中考虑了多模型厂商接入，数据库模型中有 `provider` 字段进行区分。所有外部 API 调用都受其提供商的许可协议管辖。系统自身引入了多个第三方库（如 `openai`、`@anthropic-ai/sdk`），其使用需遵循各自的 MIT、Apache 2.0 等开源许可证。

## 扩展点

系统架构为扩展提供了明确且低风险的切入点：

-   **新增 AI 内容类型 (如视频生成)**
    1.  **数据层**: 在 `backend/src/models/` 下创建新模型，如 `VideoModel.ts`，并在 `index.ts` 的 `setupAssociations` 中定义关联。
    2.  **路由层**: 在 `backend/src/routes/` 下新建 `video-models.ts`，复用标准的 CRUD 和测试模式。
    3.  **服务层**: 在 `backend/src/services/` 下新建 `video-service.ts`，实现新的适配器函数 `generateVideo`，封装第三方 API 调用。
    4.  **前端**: 创建新的管理页面和展示组件。

-   **扩展新的数据源**
    -   在 `backend/src/services/hot-service.ts` 中，遵循 `fetchWithCache` 的模式添加新的 `fetch${SourceName}` 函数（如 `fetchToutiao`）。无需修改数据库模型，只需在 `HotSearch` 表的 `source` 字段中使用新的标识符。

-   **添加向导新步骤**
    1.  在 `frontend/src/types/` 的 `WIZARD_STEPS` 数组中插入新步骤元数据。
    2.  在 `stores/wizard.ts` 中扩展相关状态。
    3.  创建新的步骤组件（如 `StepEdit.vue`），并在 `WriteWizard.vue` 中根据 `currentStep` 进行条件渲染。

## 风险 & 技术债务

### 高风险区域
1.  **密钥泄露风险 (`backend/src/routes`)**：多个 PUT 更新接口和部分 GET 详情接口在返回模型数据时，未排除 `api_key` 字段。这是**最高优先级的修复项**，可能导致全线 AI 服务凭证泄露。
2.  **测试接口滥用成本**: `/test` 接口会真实调用付费的第三方 API。若缺乏频率限制或权限控制，恶意或误操作可能导致高昂的财务损失。
3.  **关联定义不全 (`backend/src/models`)**：`setupAssociations` 代码不完整，可能导致复杂的关联查询（如 `include`）在运行时失败，引发不可预知的错误。

### 技术债务与改进建议
-   **统一错误处理**: 后端测试接口在失败时仍返回 HTTP 200，使用 `data.ok` 区分业务状态。这与 CRUD 接口的 HTTP 状态码（如 400， 500）不统一，建议建立全局错误处理中间件，规范化异常处理。
-   **缺乏请求参数校验**: 路由层的请求体缺乏严格校验（如字段格式、长度），可能导致垃圾数据入库。建议引入如 `Zod` 或 `Joi` 的校验库，在路由层进行声明式验证。
-   **缓存策略**: `hot-service.ts` 的 TTL 缓存时间（5分钟）硬编码在代码中，且缺乏失效策略（如后台刷新）。建议将其抽取为配置项，并结合 Redis 等分布式缓存以支持多实例部署。
-   **前端组件耦合**: `ThemePicker` 的主题列表和 `OperationHistory` 的图标颜色映射硬编码在组件内，不利于统一管理和动态扩展，应迁移到 Store 或配置文件中。
-   **TypeScript 严格模式**: 代码中可能存在一些 `any` 类型，可逐步启用更严格的 TS 编译选项，提升类型安全，减少运行时错误。

---

## 📦 模块详细分析

## backend/src/models

## 模块职责

该模块是整个系统的 **数据模型层（ORM 层）**，基于 Sequelize 定义了所有数据库表的映射结构及其之间的关联关系。它负责：

- 将关系型数据库的表抽象为 TypeScript 类（Model），并明确字段类型、约束和默认值。
- 集中管理模型之间的外键、一对多、多对一以及自引用等关联。
- 向外暴露统一的模型集合，供服务层（Service）调用，实现数据持久化与查询。

核心功能：**为上层业务提供类型安全、声明式的数据访问基础**。

## 关键组件

由于提供的源代码仅包含 `index.ts`、`CreativeModel.ts`、`ImageModel.ts` 三个文件，仅列出这些文件中的关键导出：

- `index.ts:1-28` — **导出语句集合** — 重新导出 34 个模型类，作为模块的统一入口。
- `index.ts:30-79` — **setupAssociations()** — 集中定义所有模型间的关联关系（belongsTo / hasMany），必须在应用启动时调用一次以确保关联生效。
- `CreativeModel.ts:4` — **CreativeModel 类** — 映射 `creative_models` 表，记录 AI 创作模型（如歌词/音乐生成）的配置参数与状态。
- `ImageModel.ts:4` — **ImageModel 类** — 映射 `image_models` 表，记录 AI 图像生成模型的提供方、模型名称、默认尺寸及价格信息。

> 注：模块共 36 个文件，除上述 2 个模型定义外，还包含 `Article`、`User`、`Platform`、`PublishLog` 等核心业务模型，但源代码未提供。

## 数据流

1. **定义与初始化**  
   启动时，`setupAssociations()` 被调用，在 Sequelize 模型之间建立外键关系；随后 Sequelize 根据模型定义与数据库同步（通常由外部迁移工具管理表结构）。

2. **服务层调用**  
   服务模块通过 `import { Article, User, ... } from '@/models'` 获取模型类，调用 Sequelize 的查询方法（如 `findOne`、`create`、`findAll`）与 `include` 选项实现关联查询。

3. **数据持久化**  
   数据库操作结果由 Sequelize 转换成模型实例，实例的属性类型由 `declare` 字段定义，返回给服务层。数据流向：**HTTP 请求 → Service → Model（ORM）→ MySQL/PostgreSQL → 响应**。

## 依赖关系

**内部依赖**
- `../config/database` — 提供共享的 `sequelize` 实例（`CreativeModel.ts`、`ImageModel.ts` 均引用了该实例）。
- 其他模型文件（如 `Article`、`Model`、`Platform` 等）通过相对路径互相引用，并在 `setupAssociations()` 中建立关联。

**外部库**
- `sequelize` — ORM 框架，提供 `Model`、`DataTypes` 等基础能力。

## 配置 & 环境变量

在给出的代码中未直接引用环境变量，所有配置均通过 `DataTypes` 的默认值或 `../config/database` 中的连接配置实现。核心配置项：

- **数据库连接参数**（由 `config/database` 读取环境变量，如 `DB_HOST`、`DB_PORT`、`DB_USER`、`DB_PASSWORD`、`DB_NAME`）。
- **模型默认值**：如 `ImageModel.default_size` 默认 `'1024x1024'`、`CreativeModel.audio_format` 默认 `'mp3'`、`status` 默认 `'enabled'`。
- **敏感字段**：`api_key` 使用 `TEXT` 类型，支持存储较长的密钥。

## 注意事项

- **关联定义不完整风险**  
  `index.ts` 中截断的 `setupAssociations()` 可能缺少部分关联（如 `DocumentComment` 自引用、`Discussion` 相关关联），若未完整定义会导致执行 `include` 查询时抛出“无关联”错误。

- **顺序性问题**  
  `setupAssociations()` 必须在所有模型文件被加载后调用，且模型加载的顺序无关，因为 Sequelize 关联依赖于已定义好的模型类。需在应用启动的顶层或初始化脚本中显式执行一次，避免在分叉进程或热重载时重复绑定。

- **枚举值硬编码**  
  模型中的 `ENUM` 类型（如 `provider`、`status`、`model_type`）直接写死在代码中，若需新增选项必须通过数据库迁移同步，否则会引发数据截断或插入失败。

- **敏感信息存储**  
  `api_key` 字段虽然定义为 `TEXT`，但缺乏加密存储机制，直接暴露在数据库中可能造成安全隐患，建议在应用层进行加解密处理。

- **并发与事务**  
  模型本身不处理并发，多个服务同时写入时可能引发竞态条件（如 `Article` 与 `PublishLog` 的多表操作），业务层需自行使用 Sequelize 事务管理。

- **模型定义与表结构的一致性**  
  代码中的字段定义（如 `DataTypes.STRING(100)`）必须与实际数据库表结构一致，否则 Sequelize 在执行查询时会因字段类型不匹配而报错。建议始终通过迁移脚本管理表结构，并保持代码同步。

---

## frontend/src/views

## 模块职责

`frontend/src/views` 模块是应用的路由层视图集合，负责组织每个独立页面的顶层布局、数据获取逻辑与用户交互事件分发。它扮演“页面协调器”的角色，将 store、API 调用、子组件和第三方 UI 库组合成完整的可导航页面。

- **页面入口**：每个 `.vue` 文件对应一个路由，通过 `vue-router` 导航。
- **数据驱动**：页面自行管理数据加载状态（`loading`、空态），调用 `axios` 获取后端数据，或通过 Pinia store 读写业务状态。
- **状态管理**：复杂的多步流程（如写作向导）委托给对应的 store，页面仅保留 UI 特有状态（如当前筛选值）。
- **样式一致性**：广泛使用 Tailwind CSS 的工具类，保持与设计系统（如 `bg-card`、`text-title`）的一致性。
- **功能闭环**：每个页面完整处理一种用户任务：欢迎注册登录、写作向导（选题-撰写-完成）、讨论列表浏览与创建。

## 关键组件（由提供源码推断）

- `views/WelcomePage.vue` — 欢迎页，展示功能亮点，引导注册或登录。
  - 导出默认 Vue SFC（无显式名），使用 `<script setup>`。
  - 状态：纯展示，无额外数据请求。
- `views/WriteWizard.vue` — 写作向导页面，控制“选题‑写作‑完成”三步流程。
  - 核心导出：默认 Vue SFC。
  - 重要方法：`wizard.nextStep()`、`wizard.prevStep()`、`wizard.saveDraft()`。
  - 依赖组件：WizardSidebar、StepTopic、StepWrite、StepFinish。
- `views/DiscussionList.vue` — 讨论列表页，支持按状态筛选。
  - 核心导出：默认 Vue SFC。
  - 关键函数：`loadDiscussions()` 通过 API 拉取列表，`timeAgo()` 格式化时间。

## 数据流

### WelcomePage
纯静态 → 用户点击按钮 → `router.push('/register')` 或 `router.push('/login')`。

### WriteWizard
1. **初始化**：`onMounted` 从路由查询参数 `route.query.topic` 中读取主题，写入 `wizard.topic`。
2. **交互驱动**：
   - 用户通过 `WizardSidebar` 或底部按钮触发 `nextStep()`/`prevStep()`，改变 store 中的 `currentStep`。
   - `StepTopic`、`StepWrite`、`StepFinish` 各自使用 store 中的数据进行渲染和修改。
3. **持久化**：点击“保存草稿”调用 `wizard.saveDraft()`，store 内执行异步请求（`axios`）。保存状态 `saving` 与 `lastSaved` 反馈到 UI。
4. **条件渲染**：`showSaveButton` 在非 `topic` 步骤且内容非空时显示；步骤指示器展示当前步骤序号和进度。

数据源：Wizard store → 视图；用户输入 → store；API（通过 store）→ store。

### DiscussionList
1. **加载**：`onMounted` 触发 `loadDiscussions()`。
2. **API 请求**：`GET /api/discussion`，携带可选 `params.status`（来自筛选值）。
3. **响应**：`res.data.data` 赋值给 `discussions`（`ref`）。
4. **筛选**：点击 filter 按钮更新 `filter.value`，重新调用 `loadDiscussions()`。
5. **导航**：点击卡片跳转到 `/discussion/:id`，点击“新建讨论”跳转到 `/discussion/new`。

数据流：API → 组件 ref → 模板列表；筛选值 → ref → API 参数。

## 依赖关系

### 内部模块
- **路由**：`vue-router` (`useRouter`, `useRoute`) 用于页面跳转和参数传递。
- **状态管理**：`stores/wizard` (`useWizardStore`) 管理写作向导的所有步骤数据、保存状态；可能还有其他 store（如 auth，未在源码中体现）。
- **类型**：`types` 中的 `WIZARD_STEPS`（步骤元

---

## backend/src/routes

## 模块职责
该模块是系统的 **API 路由层**，负责暴露对三种 AI 模型配置（文本、图片、创意生成）的 RESTful 接口，供前端管理面板使用。核心功能包括：
- **模型配置的 CRUD**（增/删/改/查）
- **模型连通性/可用性测试**（调用真实 API 验证配置是否有效）
- **敏感信息保护**（返回数据时自动剔除 `api_key` 等敏感字段）

## 关键组件
该目录下共 3 个路由文件，每个文件对应一种模型资源：

- **`models.ts`** — 文本模型路由
  - `modelRoutes.get('/')` — 列出所有文本模型（按创建时间倒序，排除 `api_key`）
  - `modelRoutes.get('/:id')` — 获取单个模型详情（排除 `api_key`）
  - `modelRoutes.post('/')` — 创建新模型（返回前删除 `api_key`）
  - `modelRoutes.put('/:id')` — 更新模型配置
  - `modelRoutes.delete('/:id')` — 删除模型
  - `modelRoutes.post('/:id/test')` — 测试连接，调用 `testConnection` 服务

- **`image-models.ts`** — 图片模型路由
  - `imageModelRoutes.get('/')` — 列出所有图片模型（排除 `api_key`）
  - `imageModelRoutes.get('/:id')` — 获取单模型详情
  - `imageModelRoutes.post('/')` — 创建图片模型
  - `imageModelRoutes.put('/:id')` — 更新模型配置
  - `imageModelRoutes.delete('/:id')` — 删除模型
  - `imageModelRoutes.post('/:id/test')` — 测试生成，调用 `generateImage` 服务，返回预览图 URL

- **`creative-models.ts`** — 创意模型路由（歌词/音乐生成）
  - `creativeModelRoutes.get('/')` — 列出创意模型（排除 `api_key`）
  - `creativeModelRoutes.get('/:id')` — 获取单模型详情
  - `creativeModelRoutes.post('/')` — 创建创意模型，要求必填 `name` 和 `model_type`
  - `creativeModelRoutes.put('/:id')` — 更新配置
  - `creativeModelRoutes.delete('/:id')` — 删除
  - `creativeModelRoutes.post('/:id/test')` — 测试生成，直接调用 MiniMax API，根据 `model_type` 切换歌词/音乐端点，返回成功或失败信息

所有路由均继承自 `koa-router`，并挂载了不同的前缀：
- `/models`
- `/image-models`
- `/creative-models`

## 数据流
1. **查询/列表请求**  
   客户端 → Koa Router 匹配 → 调用 Sequelize 模型（`TextModel`/`ImageModel`/`CreativeModel`）的 `findAll` 或 `findByPk` → 数据库查询 → 剔除敏感字段 → 返回 `{ code: 200, data: ... }`。

2. **创建/更新请求**  
   客户端 POST/PUT 携带 JSON body → 路由校验必填字段（部分接口）→ 调用模型的 `create` 或 `update` → 写入数据库 → 返回处理后的对象（创建返回不含 `api_key` 的副本）。

3. **测试请求**  
   - **文本模型**：`POST /models/:id/test` → 获取模型记录 → 调用 `testConnection(model)`（位于 `services/model-adapter`）→ 该服务向模型配置的 `base_url` 发送测试请求 → 返回成功/失败。
   - **图片模型**：`POST /image-models/:id/test` → 获取模型记录 → 调用 `generateImage`（位于 `services/image-service`）→ 生成 1 张测试图 → 返回预览 URL。
   - **创意模型**：`POST /creative-models/:id/test` → 获取模型记录 → 根据 `model_type` 和 `api_key` 拼接目标 URL（默认 `https://api.minimaxi.com`）→ 使用 `fetch` 直接调用 MiniMax 的歌词/音乐生成 API → 解析响应 `base_resp.status_code` 判断成败。

4. **删除请求**  
   `DELETE /:id` → 查找模型 → 调用 `destroy()` → 返回删除成功消息。

## 依赖关系
### 内部模块
- `../models/CreativeModel` — 创意模型 Sequelize 模型
- `../models/ImageModel` — 图片模型 Sequelize 模型
- `../models/Model` — 文本模型 Sequelize 模型（导出名为 `TextModel`）
- `../services/image-service` — 图片生成服务（`generateImage`）
- `../services/model-adapter` — 文本模型适配器，提供 `testConnection`

### 外部库
- `koa-router` — 路由中间件
- `Sequelize`（通过模型间接依赖）— ORM 操作
- Node.js 内置 `fetch`（创意模型测试用，要求 Node 18+，否则需 polyfill）
- HTTP 调用：图片服务和创意测试直接使用 `fetch` 访问第三方 API（MiniMax 等）

### 第三方 API
- MiniMax API：`https://api.minimaxi.com/v1/lyrics_generation` 和 `/v1/music_generation`
- 其他图片/文本模型提供商的 API（通过服务层封装）

## 配置 & 环境变量
本模块自身不读取环境变量，所有配置均来自数据库模型记录的字段：
- `base_url`：文本/创意模型的 API 基础地址（创意测试缺省为 `https://api.minimaxi.com`）
- `api_key`：调用第三方 API 的鉴权密钥（返回时自动隐藏）
- `model_name`、`model_type`、`provider` 等业务配置
- 音频/歌词测试时硬编码了部分默认值（采样率、比特率、格式等）

## 注意事项
1. **敏感数据泄露风险**  
   - 创建/更新接口中，请求体可能包含 `api_key`，返回的数据在部分 PUT 响应中未主动剥离 `api_key`（`image-models` 的 PUT 直接返回 `model`，`creative-models` 的 PUT 同），可能意外暴露密钥。  
   - 列表和详情已正确使用 `attributes: { exclude: ['api_key'] }`，但单条查询的 GET 有的没排除（如 `image-models` 的 GET `/:id` 没有排除 `api_key`），需要仔细审查。

2. **测试调用的副作用与成本**  
   - 测试功能会真实调用第三方付费 API，若被频繁调用，可能产生高额费用。  
   - 创意模型测试时固定使用测试 prompt，但图片模型测试硬编码了 `prompt: 'a small blue square'`，需确认该 prompt 在相应模型下必定返回有效结果，避免误报失败。

3. **错误处理一致性**  
   - 测试接口即使失败也返回 `code: 200`，采用 `data.ok` 区分业务成败，前端需仔细处理此约定，防止误判。  
   - 创建/更新时参数校验不足（如图片模型只检查必填，创意模型检查 `name` 和 `model_type`，其他字段无格式验证），可能导致垃圾数据

---

## frontend/src/components

## 模块职责

`frontend/src/components` 目录是应用的 UI 组件层，主要负责以下核心角色：

- **向导式流程控制**：提供文档生成向导的步骤导航（WizardSidebar），允许用户在已完成步骤间跳转。
- **外观主题切换**：提供主题色选择器（ThemePicker），将用户偏好写入全局状态并即时生效。
- **协作历史展示**：实时展示协作用户的操作记录（OperationHistory），增强多人协作的感知度。

该模块将业务状态（来自 Pinia Store）和 UI 渲染解耦，所有组件均无内部业务逻辑，仅通过 props / store 获取数据并渲染，通过事件回调触发 store 变更。

## 关键组件

每个组件文件按路径和作用列出，<script setup> 下组件默认以文件名为组件名。

- `wizard/WizardSidebar.vue:1` — **WizardSidebar** — 向导步骤侧边栏，展示步骤进度，支持点击已完成步骤跳转。
- `wizard/WizardSidebar.vue:13-24` — **步骤状态映射** — 根据 `wizard.currentStep` 和 `wizard.completedSteps` 动态切换步骤的 UI 类（当前、完成、未激活）。
- `layout/ThemePicker.vue:1` — **ThemePicker** — 主题色选择器，提供 12 种预设主题，通过弹出层切换全局主题。
- `layout/ThemePicker.vue:11-22` — **themes 数组** — 定义可选主题色清单（id、label、color）。
- `collaboration/OperationHistory.vue:13-22` — **formatDate** — 工具函数，将操作的时间戳转换为相对时间文本（“刚刚”、“N 分钟前”等）。
- `collaboration/OperationHistory.vue:24-31` — **opIcon / opColor** — 操作类型到图标和颜色的映射表，用于差异化渲染不同类型协作操作。
- `collaboration/OperationHistory.vue:1` — **OperationHistory** — 协作操作历史列表组件，接收 `operations` prop，展示操作摘要、用户头像和时间。

## 数据流

### WizardSidebar

```
Pinia wizard store
  ├─ currentStep
  ├─ completedSteps (Set)
  └─ goToStep(index)

模板遍历 WIZARD_STEPS (来自 types) → 根据索引 idx 和 store 状态决定样式和点击行为 → 用户点击 → goToStep(idx) → 更新 store.currentStep。
```

数据从 `types.WIZARD_STEPS` 静态定义和 `wizard` store 的状态来；用户交互触发 store 动作，但组件本身不持久化数据。

### ThemePicker

```
Pinia app store
  ├─ theme (当前主题 id)
  ├─ themeLabel (展示文本)
  └─ setTheme(id)

用户点击触发 → open 局部响应式变量控制弹出层显示 → 点击色块调用 app.setTheme(t.id) → store 更新 theme 并可能同步到本地持久化或 CSS 变量。
```

弹出层使用 Teleport 移动到 body 避免样式溢出，并通过遮罩层实现点击外部关闭。

### OperationHistory

```
父组件传入 props.operations (CollabOperation[])
  └─ 内部纯展示：遍历生成每个操作条目
       ├─ 图标组件动态渲染 (component :is)
       ├─ 用户头像色块
       ├─ 摘要文本
       └─ 相对时间文本 (formatDate)
```

组件自身无状态变更，完全由父控件控制数据。

## 依赖关系

- **内部依赖**：
  - `../../stores/wizard` — 向导状态管理（WizardSidebar）
  - `../../stores/app` — 应用全局状态，包含主题字段（ThemePicker）
  - `../../types` — 类型定义，如 `WIZARD_STEPS` 数组（WizardSidebar）、`CollabOperation` 接口（OperationHistory）
- **外部库**：
  - `vue` — Vue 3 核心 (ref, Teleport, Transition, component :is 等)
  - `lucide-vue-next` — 图标组件库，使用了 `Check`, `Clock`, `Edit3`, `MessageSquare`, `Save`, `RotateCcw`, `CheckCircle2`, `FilePlus`, `Code2`
- **样式依赖**：项目显然使用了 Tailwind CSS，组件中使用了大量工具类及自定义 utility 类如 `card`, `card-raised`, `text-title`, `text-hint`, `text-body` 等，这些类定义可能在全局样式或 Tailwind 配置中。

## 配置 & 环境变量

当前提供的三个组件代码中**未直接使用任何环境变量**或显式配置对象。所有行为均由 props 或 store 驱动。但主题相关的 `themes` 数组硬编码在 ThemePicker 组件内，这是唯一隐含的“配置”。未来如需动态增减主题，应将此数组移到 store 或配置文件。

## 注意事项

- **WizardSidebar 的点击限制**：只有已完成的步骤才绑定 `click` 事件，未完成步骤使用 `cursor-default` 且无事件处理，这是正确的 UX 防呆设计，但需确保 `completedSteps` 状态始终按顺序维护（如允许跳回已完成步骤后下一步不能自动完成）。
- **ThemePicker 的弹出层定位**：使用 `absolute right-0 top-10` 配合 Teleport，可能受父容器 overflow 影响，如果业务中将其放置在滚动容器内可能需要调整定位策略。
- **ThemePicker 点击外部关闭的 Teleport 遮罩层**：遮罩 `fixed inset-0 z-40` 会覆盖整个视口，如果有其他模态框或弹出层同时存在可能干扰 z-index 层级，需注意全局 z-index 规范。
- **OperationHistory 的时间格式化**：`formatDate` 使用客户端时间，若操作时间字符串不一致或为未来时间，会回退到原始字符串。服务器与客户端时区差异可能导致显示误差，建议统一使用 UTC 时间并做转换。
- **空状态处理**：OperationHistory 组件内对空数组有友好的空状态提示，确保不会渲染空列表。
- **字体图标颜色动态绑定**：大量使用 `:class` 和 `:style` 动态绑定

---

## backend/src/services

好的，我们开始对 `backend/src/services` 模块进行深入分析。

## 模块职责

该模块是整个应用的核心**业务逻辑层**，封装了与外部 AI 服务商（文本生成、图像生成）交互的适配器，以及获取外部数据（如微博热搜、百度热搜）的服务。它扮演了“数据提供者”与“AI 能力抽象”的双重角色：

- **AI 模型适配**：统一了 Anthropic、OpenAI（以及兼容 OpenAI API 的自定义服务商）的文本生成接口，提供流式与非流式两种调用方式；并统一了 OpenAI DALL·E、Stability AI、MiniMax 的图像生成接口。
- **外部数据抓取**：通过 HTTP 爬虫抓取微博、百度等平台的热搜榜单，提供内存+数据库双层缓存机制，保证数据新鲜度与可用性。
- **安全基础设施**：所有 API 密钥在使用前均通过 `encryption` 模块解密，避免敏感信息明文存储。

## 关键组件

以下是已暴露源代码的三个核心文件及其主要导出：

- `model-adapter.ts:11` — **GenParams 接口** — 定义文本生成所需的全部参数（模型、提示词、温度等）。
- `model-adapter.ts:28` — **generateStream 函数** — 异步生成器，提供流式文本生成，支持 OpenAI 和 Anthropic 协议。
- `model-adapter.ts:76` — **generateCompletion 函数** — 非流式文本生成，一次性返回完整结果。
- `model-adapter.ts:122` — **testConnection 函数** — 测试模型连接性，用于验证 API 密钥与地址有效性（代码截断，返回 `{ ok, error? }`）。
- `hot-service.ts:22` — **fetchWithCache 函数** — 通用缓存获取器，优先返回数据库缓存，过期后重新抓取并更新缓存。
- `hot-service.ts:62` — **fetchWeibo 函数** — 抓取微博实时热搜，返回 `HotItem[]`。
- `hot-service.ts:90` — **fetchZhihu 函数** — 知乎热搜（因服务端受限，当前返回 Mock 数据）。
- `hot-service.ts:112` — **fetchBaidu 函数** — 解析百度实时热搜 HTML，返回 `HotItem[]`。
- `image-service.ts:1` — **generateImage 函数** — 图片生成入口，根据模型提供商派发到具体实现（MiniMax、OpenAI、Stability）。
- `image-service.ts:29` — **generateMiniMax 函数** — MiniMax 图片生成，处理特有的响应格式。
- `image-service.ts:82` — **generateDalle 函数** — 调用 OpenAI DALL·E 2/3 接口。
- `image-service.ts:100` — **generateStability 函数** — 调用 Stability AI 核心生成接口（代码截断）。

## 数据流

### 文本生成流（以 `generateStream` 为例）
1. **输入**：调用方传入 `GenParams`，包含 `TextModel` 实例（含加密的 `api_key`、`provider`、`base_url` 及模型参数）、系统提示词、用户提示词等。
2. **处理过程**：
   - 解密 `api_key`。
   - 根据 `provider` 分支：
     - **Anthropic**：实例化 `Anthropic` 客户端，启动流式消息，逐块 `yield` `text_delta`。
     - **OpenAI/自定义**：使用 `OpenAI` 客户端（可指定 `baseURL`），启动流式聊天补全，逐块 `yield` 回复内容。
3. **输出**：由调用方消费的 `AsyncGenerator<string>`，即逐词流式文本。

### 热搜数据流
1. **请求**：指定 `source`（如 `weibo`、`baidu`）。
2. **缓存检查**：查询数据库 `HotSearch` 表，若存在且未超过 5 分钟 TTL，直接返回持久化数据。
3. **抓取**：缓存失效时，执行对应爬虫函数（`fetchWeibo` / `fetchBaidu`），解析后得到 `HotItem[]`。
4. **缓存更新**：清空该 `source` 的旧缓存，批量插入新条目。
5. **异常回退**：抓取失败时，仍返回过期缓存（如果存在），保证服务可用。
6. **输出**：`HotItem[]` 结构数组。

### 图像生成流
1. **输入**：图片模型配置（含加密 API 密钥）、提示词、尺寸、数量。
2. **解密密钥** -> 根据 `provider` 调用对应 API：
   - MiniMax：自定义 `sizeToAspectRatio` 转换，处理多种响应字段（`image_urls` / `url` / `output.url`）。
   - OpenAI：标准 DALL·E 接口，返回 URL 数组。
   - Stability：调用核心生成接口（截断部分推测返回 Base64 或 URL）。
3. **输出**：图片 URL 字符串数组。

## 依赖关系

### 内部模块依赖
- `../models/Model` — `TextModel` 类型定义（包含 `api_key`, `provider`, `base_url` 等字段）。
- `../models/ImageModel` — `ImageModel` 类型定义。
- `../models/HotSearch` — Sequelize 模型，用于热搜缓存持久化。
- `./encryption` — 提供 `decrypt` 函数，用于解密数据库中的加密 API 密钥。

### 外部库依赖
- `openai` (OpenAI Node SDK) — 用于 OpenAI 及兼容协议接口。
- `@anthropic-ai/sdk` — 用于 Anthropic Claude 系列模型。
- `cheerio` — 服务端 HTML 解析，用于百度热搜抓取。
- Node 内建 `fetch` (或对应 polyfill) — 用于所有 HTTP 请求。

## 配置 & 环境变量

该模块**未直接使用环境变量**，所有配置均来自数据库模型实例（`TextModel`, `ImageModel`）的字段：

- **API 密钥**：模型中存储的是加密后的密钥，运行时解密。
- **自定义 API 地址**：`model.base_url`，如果提供，则 OpenAI 兼容服务使用该地址；否则默认 `https://api.openai.com/v1`。
- **模型默认参数**：如 `temperature`, `max_tokens`, `top_p`, `top_k` 等均允许在模型定义中预设，也可在调用时覆盖。
- **图片

---
