# Codebase Structure

**Analysis Date:** 2026-04-29

## Directory Layout

```
aiarticle/
├── package.json                  # Root orchestrator: concurrently runs frontend + backend
├── CLAUDE.md                     # Project instructions for Claude Code
├── PRD.md                        # Authoritative product requirements document (98KB)
├── platforms/                    # 21 markdown docs — per-platform adapter specs
│   ├── weixin.md
│   ├── zhihu.md
│   ├── csdn.md
│   └── ...                       # juejin, segmentfault, weibo, bilibili, etc.
│
├── frontend/                     # Vue 3 SPA
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── index.html
│   ├── public/
│   │   └── hero.png
│   └── src/
│       ├── App.vue               # Root component: sidebar + router-view + extension detection
│       ├── main.ts               # Vue app bootstrap
│       ├── style.css             # Tailwind v4 + theme variables
│       ├── types/
│       │   └── index.ts          # All shared TS interfaces + constants (WIZARD_STEPS)
│       ├── router/
│       │   └── index.ts          # 17 lazy-loaded routes
│       ├── stores/
│       │   ├── wizard.ts         # Pinia: wizard state (topic, outline, content, SEO)
│       │   └── app.ts            # Pinia: theme, dark mode, extension, sidebar
│       ├── views/                # 15 page-level components
│       │   ├── Dashboard.vue
│       │   ├── WriteWizard.vue   # Wizard orchestrator (StepTopic → StepFinish)
│       │   ├── EditorPage.vue
│       │   ├── ArticleList.vue
│       │   ├── ArticleDetail.vue
│       │   ├── HotTopics.vue
│       │   ├── ModelManage.vue
│       │   ├── PlatformManage.vue
│       │   ├── ArticleTypes.vue
│       │   ├── StyleManage.vue
│       │   ├── PromptManage.vue
│       │   ├── StatsDashboard.vue
│       │   ├── ImageGallery.vue
│       │   ├── LyricsList.vue
│       │   ├── MusicList.vue
│       │   └── WechatAccountManage.vue
│       ├── components/
│       │   ├── wizard/           # Wizard step components (4 steps + sidebar)
│       │   │   ├── StepTopic.vue     # topic + hot topics + model selection
│       │   │   ├── StepOutline.vue   # AI-generated outline display/edit
│       │   │   ├── StepWrite.vue     # AI streaming + manual editing
│       │   │   ├── StepFinish.vue    # SEO + publish to platforms
│       │   │   └── WizardSidebar.vue # Step progression indicator
│       │   ├── layout/           # App chrome
│       │   │   ├── Sidebar.vue       # Nav sidebar with sections + theme picker
│       │   │   ├── NavBar.vue
│       │   │   ├── ExtensionBanner.vue  # Prompts user to install extension
│       │   │   └── ThemePicker.vue
│       │   ├── common/           # Empty — no shared components yet
│       │   └── editor/           # Empty — editor component TBD
│       ├── utils/                # Empty — no utility modules yet
│       └── assets/
│           ├── hero.png
│           └── vite.svg
│
├── backend/                      # Koa 2 API server
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts              # Entry: Koa app, middleware, route mounting, DB sync
│       ├── config/
│       │   └── database.ts       # Sequelize instance + connection pool (MySQL, utf8mb4)
│       ├── models/               # Sequelize ORM models (17 tables)
│       │   ├── index.ts          # Barrel exports + setupAssociations()
│       │   ├── Article.ts
│       │   ├── Model.ts          # TextModel (AI text generation models)
│       │   ├── Platform.ts
│       │   ├── PublishLog.ts
│       │   ├── WritingStyle.ts
│       │   ├── HotSearch.ts
│       │   ├── TokenLog.ts
│       │   ├── ArticleVersion.ts
│       │   ├── ArticleType.ts
│       │   ├── ImageModel.ts
│       │   ├── ImageStyle.ts
│       │   ├── GeneratedImage.ts
│       │   ├── WechatAccount.ts
│       │   ├── CreativeModel.ts
│       │   ├── GeneratedLyrics.ts
│       │   └── GeneratedMusic.ts
│       ├── routes/               # API route handlers (17 files)
│       │   ├── articles.ts       # CRUD + image analysis/generation
│       │   ├── models.ts         # Text model CRUD
│       │   ├── image-models.ts
│       │   ├── platforms.ts
│       │   ├── publish.ts        # Publish orchestration (calls extension or backend)
│       │   ├── write.ts          # SSE: /generate, /outline, /seo
│       │   ├── hot.ts            # Hot topic endpoints
│       │   ├── stats.ts
│       │   ├── article-types.ts
│       │   ├── styles.ts
│       │   ├── images.ts
│       │   ├── gallery.ts
│       │   ├── wechat.ts         # WeChat MP integration routes
│       │   ├── creative-models.ts
│       │   ├── lyrics.ts
│       │   ├── music.ts
│       │   └── sensitive.ts
│       ├── services/             # Business logic (9 files)
│       │   ├── model-adapter.ts      # OpenAI/Anthropic streaming + completion abstraction
│       │   ├── write-service.ts      # Article generation orchestrator
│       │   ├── image-service.ts      # Image generation (DALL-E, Stability)
│       │   ├── hot-service.ts        # Web scraping with cheerio + DB cache
│       │   ├── wechat-api.ts         # WeChat MP API (24KB — largest service)
│       │   ├── wechat-converter.ts   # HTML/Markdown → WeChat XML converter
│       │   ├── sensitive-service.ts  # Sensitive word filtering
│       │   └── encryption.ts         # AES encrypt/decrypt for API keys
│       ├── controllers/          # Empty directory (logic lives in routes)
│       ├── middleware/           # Empty directory (middleware in index.ts)
│       ├── utils/                # Empty directory
│       └── data/
│           └── sensitive-words.txt   # Sensitive word dictionary
│
├── chrome-extension/             # Manifest V3 Chrome extension
│   ├── package.json
│   ├── tsconfig.json
│   ├── manifest.json             # V3 manifest: permissions, host_permissions, rules
│   ├── icons/                    # Extension icons
│   ├── rules/                    # declarativeNetRequest rule sets (5 files)
│   │   ├── weixin.json
│   │   ├── zhihu.json
│   │   ├── csdn.json
│   │   ├── juejin.json
│   │   └── segmentfault.json
│   └── src/
│       ├── background/           # Service worker
│       │   ├── index.ts              # Message handler + auth cache + publish dispatcher
│       │   └── adapters/             # Platform-specific adapters (5 files)
│       │       ├── types.ts              # PlatformAdapter interface, AuthResult, PublishResult
│       │       ├── weixin.ts
│       │       ├── zhihu.ts
│       │       ├── csdn.ts
│       │       ├── juejin.ts
│       │       └── segmentfault.ts
│       ├── content-scripts/      # Injected scripts
│       │   ├── app-bridge.ts         # postMessage <-> chrome.runtime bridge
│       │   └── platform-auth.ts      # Auth detection on platform domains
│       ├── popup/                # Popup UI
│       │   ├── index.html
│       │   └── index.ts              # Platform auth status display
│       └── lib/                  # Empty — shared utilities TBD
│
└── .planning/
    └── codebase/                 # Codebase analysis documents
        ├── ARCHITECTURE.md
        └── STRUCTURE.md
```

## Directory Purposes

**`frontend/src/types/index.ts`:**
- Purpose: All shared TypeScript interfaces and constants for the frontend
- Contains: `Article`, `Platform`, `TextModel`, `ImageModel`, `HotItem`, `ArticleType`, `WritingStyle`, `PublishLog`, `CreativeModel`, `WechatAccount`, `WizardStep`, `WIZARD_STEPS` constant array
- Key file: `frontend/src/types/index.ts`

**`frontend/src/stores/`:**
- Purpose: Pinia state management — two stores cover all global state
- `wizard.ts`: All state for the article creation flow (topic, outline, content, SEO, model selection, draft tracking). Single source of truth for the wizard.
- `app.ts`: UI-level state (theme, dark mode, sidebar collapse, extension detection)

**`frontend/src/views/`:**
- Purpose: Page-level components, each lazy-loaded by the router
- Convention: One `.vue` file per route. Names are PascalCase and correspond to route names.
- 15 views total: dashboard, hot-topics, write wizard, article list, article detail, editor page, model manage, platform manage, article types, style manage, prompt manage, stats dashboard, image gallery, lyrics list, music list, wechat account manage

**`frontend/src/components/wizard/`:**
- Purpose: Step components for the 4-step sequential wizard (S01-S04)
- Pattern: `StepXxx.vue` where Xxx corresponds to `wizard.currentStep.id` (topic, outline, write, finish)
- `WizardSidebar.vue` renders the visual step indicator using `WIZARD_STEPS` constant

**`backend/src/models/`:**
- Purpose: Sequelize model definitions — one file per database table
- Pattern: Each model file exports a class extending `Model` with `Model.init()` for schema definition
- `index.ts`: Barrel re-exports all models + `setupAssociations()` function called at startup

**`backend/src/routes/`:**
- Purpose: API endpoint definitions — thin controllers (currently contain some business logic)
- Pattern: Each file exports a `Router` instance with a `prefix`. Routes use `/api/{prefix}` pattern.
- Convention: Direct model access via `Model.findByPk()` / `Model.findAll()` — services are called for complex operations

**`backend/src/services/`:**
- Purpose: Business logic layer — reusable operations that span multiple models or external APIs
- `model-adapter.ts`: Core abstraction — all AI provider communication goes through this
- `write-service.ts`: Article generation orchestration (prompt assembly, streaming)
- `wechat-api.ts`: Largest service (24KB) — full WeChat MP client

**`chrome-extension/src/background/`:**

- Purpose: Extension service worker — orchestrates auth checks and publishing
- `index.ts`: Message router for 5 message types (CHECK_INSTALLED, CHECK_AUTH, GET_ALL_AUTH_STATUS, PUBLISH_ARTICLE, AUTH_DETECTED)
- `adapters/`: Platform implementations of `PlatformAdapter` interface

**`chrome-extension/src/background/adapters/`:**
- Purpose: One file per supported platform, implementing `PlatformAdapter` interface
- `types.ts`: Defines `PlatformAdapter` interface, `AuthResult`, `PublishResult` types
- Each adapter injects session cookies via `credentials: 'include'` and interacts with platform's own API

**`platforms/`:**
- Purpose: 21 markdown specification documents — one per target content platform
- Each file documents: auth methods, API endpoints, request/response format, error codes, rate limits
- Source of truth for platform adapter implementation

## Key File Locations

**Entry Points:**
- `frontend/src/main.ts`: Vue app bootstrap (createApp, use pinia, use router, mount)
- `frontend/src/App.vue`: Root component — mounts sidebar + router-view + extension banner
- `backend/src/index.ts`: Koa app setup — all middleware, route mounting, DB sync, server start
- `chrome-extension/src/background/index.ts`: Service worker — message listener, auth cache, adapter dispatch

**Configuration:**
- `backend/src/config/database.ts`: Sequelize connection (MySQL, pool:10, utf8mb4)
- `chrome-extension/manifest.json`: Extension V3 manifest — permissions, host_permissions, content_scripts, declarative_net_request rules
- `frontend/src/router/index.ts`: All 17 routes with lazy-loaded components

**Core Logic:**
- `frontend/src/stores/wizard.ts`: All wizard creation state and navigation logic
- `backend/src/services/model-adapter.ts`: AI provider abstraction (OpenAI + Anthropic)
- `backend/src/services/write-service.ts`: Article generation prompt assembly + streaming
- `backend/src/services/wechat-api.ts`: Full WeChat MP API client (token, draft, publish, image upload)
- `chrome-extension/src/background/index.ts`: Extension message handler + publish dispatcher

**Testing:**
- Not detected — no test files, test config, or test runners in the codebase

## Naming Conventions

**Files:**
- Vue components: PascalCase — `StepTopic.vue`, `WizardSidebar.vue`, `ModelManage.vue`
- TypeScript modules: kebab-case — `model-adapter.ts`, `write-service.ts`, `wechat-api.ts`, `article-types.ts`
- Sequelize models: PascalCase — `Article.ts`, `TextModel.ts`, `WritingStyle.ts`
- Route files: kebab-case matching API path — `articles.ts` maps to `/api/articles`, `creative-models.ts` maps to `/api/creative-models`

**Directories:**
- Lowercase, plural: `views/`, `models/`, `routes/`, `services/`, `stores/`, `components/`, `types/`
- Sub-component directories: lowercase or kebab — `wizard/`, `layout/`, `common/`, `editor/`, `content-scripts/`

## Where to Add New Code

**New Feature (e.g., a new entity):**
1. Define TypeScript interfaces in `frontend/src/types/index.ts`
2. Create Sequelize model in `backend/src/models/Xxx.ts`
3. Add model import + association in `backend/src/models/index.ts`
4. Create service logic in `backend/src/services/xxx-service.ts`
5. Create route handlers in `backend/src/routes/xxx.ts`
6. Register routes in `backend/src/index.ts` (import + router.use)
7. Add Pinia store logic in existing store or create new store in `frontend/src/stores/`
8. Create view component in `frontend/src/views/XxxPage.vue`
9. Add route in `frontend/src/router/index.ts`
10. Add sidebar navigation link in `frontend/src/components/layout/Sidebar.vue`

**New Wizard Step:**
1. Modify `frontend/src/types/index.ts`: add step ID to `WizardStep` union type, add meta to `WIZARD_STEPS` array
2. Create `frontend/src/components/wizard/StepXxx.vue`
3. Add step rendering in `frontend/src/views/WriteWizard.vue` (add `v-else-if` branch)
4. Add state fields to `frontend/src/stores/wizard.ts`
5. Add step validation in `canGoNext()` method

**New Platform Adapter (Chrome Extension):**
1. Study the platform's markdown spec in `platforms/xxx.md`
2. Create `chrome-extension/src/background/adapters/xxx.ts` implementing `PlatformAdapter`
3. Import and register in `chrome-extension/src/background/index.ts` (add to `adapters` object and `GET_ALL_AUTH_STATUS`)
4. Add `declarativeNetRequest` rules in `chrome-extension/rules/xxx.json`
5. Add host_permission in `chrome-extension/manifest.json`
6. Add content script match pattern in `chrome-extension/manifest.json`

**New API Endpoint:**
- Add to existing route file if related to existing entity (e.g., add to `articles.ts` for article-related endpoints)
- Create new route file if introducing a new domain
- Always add business logic to a service; keep routes thin

**New Frontend Page:**
- Create view in `frontend/src/views/`
- Add lazy-loaded route in `frontend/src/router/index.ts`
- Add navigation entry in `frontend/src/components/layout/Sidebar.vue` nav sections

## Special Directories

**`backend/src/data/`:**
- Purpose: Static data files consumed by services (not templates or config)
- Contains: `sensitive-words.txt` — newline-separated sensitive word dictionary used by `sensitive-service.ts`
- Generated: No
- Committed: Yes

**`platforms/`:**
- Purpose: 21 markdown specification documents for content platform adapters
- Contains: Per-platform docs detailing auth methods, API endpoints, headers, error codes, rate limits
- Generated: No
- Committed: Yes
- Used by: Extension adapter developers as reference

**`backend/src/controllers/`, `backend/src/middleware/`, `backend/src/utils/`:**
- Purpose: Reserved directories for future refactoring
- Currently empty — controllers are inlined in routes, middleware is in `index.ts`, no shared utilities exist

**`chrome-extension/rules/`:**
- Purpose: `declarativeNetRequest` rule sets — inject CORS headers into platform API requests
- Format: JSON arrays of `Rule` objects (condition + action pairs)
- Generated: No
- Committed: Yes
- Referenced from `manifest.json` `declarative_net_request.rule_resources`

---

*Structure analysis: 2026-04-29*
