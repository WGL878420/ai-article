<!-- refreshed: 2026-04-29 -->
# Architecture

**Analysis Date:** 2026-04-29

## System Overview

The AiArticle platform uses a three-tier architecture: a Vue 3 SPA frontend, a Koa 2 REST API backend with MySQL persistence, and a Chrome Manifest V3 extension that bridges the gap where Chinese content platforms lack open APIs.

```text
┌────────────────────────────────────────────────────────────────────────────────┐
│                              Frontend (Vue 3 SPA)                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │  Views    │  │  Wizard  │  │  Layout  │  │  Stores   │  │  Router  │        │
│  │ (13 lazy) │  │ (S01-S08)│  │  Comps   │  │(Pinia x2)│  │(lazy)    │        │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │
└─────────────────────────────────┬──────────────────────────────────────────────┘
                                  │ HTTP/SSE (localhost:3001/api/*)
                                  │ postMessage (extension bridge)
                                  ▼
┌────────────────────────────────────────────────────────────────────────────────┐
│                            Backend (Koa 2 — :3001)                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │ Middleware│  │  Routes  │  │Services  │  │  Models   │  │  Config  │        │
│  │ (CORS,   │  │ (17 file)│  │(9 files) │  │(17 files) │  │(database)│        │
│  │  koa-body)│  │          │  │          │  │(Sequelize)│  │          │        │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │
└─────────────────────────────────┬──────────────────────────────────────────────┘
                                  │
                                  ▼
                    ┌─────────────────────────┐
                    │     MySQL Database       │
                    │  (17 tables, utf8mb4)    │
                    └─────────────────────────┘

┌────────────────────────────────────────────────────────────────────────────────┐
│                        Chrome Extension (Manifest V3)                          │
│  ┌────────────────┐  ┌──────────────────┐  ┌──────────────────────────────┐   │
│  │  Background SW  │  │ Content Scripts  │  │  Popup                      │   │
│  │  - auth-manager │  │ - app-bridge.ts  │  │  - Platform auth status     │   │
│  │  - publisher    │  │ - platform-auth  │  │  - Open web app link        │   │
│  │  - adapters(5)  │  │                  │  │                              │   │
│  └────────────────┘  └──────────────────┘  └──────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────────────┐
│                            External AI Providers                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐                      │
│  │ Anthropic │  │ OpenAI   │  │ Custom   │  │ Image    │                      │
│  │ (Claude)  │  │ (GPT-4o) │  │ (Compat) │  │ Providers│                      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘                      │
└────────────────────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Vue Router | Lazy-load 13 page components, route definitions | `frontend/src/router/index.ts` |
| useWizardStore | Single source of truth for entire write flow (topic, outline, content, SEO) | `frontend/src/stores/wizard.ts` |
| useAppStore | Theme, dark mode, extension detection, sidebar state | `frontend/src/stores/app.ts` |
| WriteWizard.vue | Orchestrator for the S01-S04 wizard flow, renders child step components | `frontend/src/views/WriteWizard.vue` |
| Koa Entry | CORS, koa-body, error handler, health check, route mounting, DB sync | `backend/src/index.ts` |
| Routes (17) | Define API endpoints, call models/services directly (thin controllers inlined) | `backend/src/routes/*.ts` |
| Route: write | SSE streaming for article generation and outline generation | `backend/src/routes/write.ts` |
| Route: articles | CRUD + image analysis + image generation for articles | `backend/src/routes/articles.ts` |
| model-adapter | OpenAI SDK + Anthropic SDK abstraction for streaming/completion | `backend/src/services/model-adapter.ts` |
| write-service | Orchestrates article generation: loads style/type templates, calls model-adapter | `backend/src/services/write-service.ts` |
| wechat-api | WeChat MP API client (token mgmt, draft, publish, image upload, QR login) | `backend/src/services/wechat-api.ts` |
| hot-service | Web scraping for hot topics from weibo/zhihu/baidu/toutiao with DB cache | `backend/src/services/hot-service.ts` |
| image-service | Image generation via OpenAI/DALL-E and Stability AI | `backend/src/services/image-service.ts` |
| sensitive-service | Sensitive word filtering | `backend/src/services/sensitive-service.ts` |
| Sequelize Models | 17 models, associations defined in `setupAssociations()` | `backend/src/models/*.ts` |
| Background SW | Message handler for auth checks and publishing via platform adapters | `chrome-extension/src/background/index.ts` |
| Platform Adapters | 5 adapters (weixin, zhihu, csdn, juejin, segmentfault) implement PlatformAdapter interface | `chrome-extension/src/background/adapters/*.ts` |
| App Bridge | Content script bridging postMessage <-> chrome.runtime | `chrome-extension/src/content-scripts/app-bridge.ts` |
| Platform Specs | 21 markdown docs defining per-platform auth, APIs, headers, error codes | `platforms/*.md` |

## Pattern Overview

**Overall:** API-based backend with SPA frontend, augmented by a companion Chrome extension for direct platform interaction.

**Key Characteristics:**
- Backend route handlers act as thin controllers — business logic lives in services
- Wizard state is centralized in a single Pinia store, not distributed across components
- SSE streaming delivers AI generation responses token-by-token
- Chrome extension uses declarativeNetRequest for header injection on platform domains
- Platform adapters implement a typed interface (`PlatformAdapter`) for uniform auth + publish
- DB handles graceful degradation — server starts even if MySQL is unavailable

## Layers

**Frontend (Vue 3 SPA):**
- Purpose: User interface for article creation, management, and configuration
- Location: `frontend/src/`
- Contains: Vue components, Pinia stores, router config, type definitions
- Depends on: Backend API via HTTP/SSE, Chrome extension via postMessage
- Used by: End users in browser

**Backend (Koa 2 API):**
- Purpose: REST API for CRUD operations, AI orchestration, image generation, WeChat integration
- Location: `backend/src/`
- Contains: Routes (controllers), services (business logic), models (ORM), config, middleware
- Depends on: MySQL, external AI providers (OpenAI, Anthropic), WeChat MP API
- Used by: Frontend SPA

**Chrome Extension (Manifest V3):**
- Purpose: Auth proxy and publishing agent for Chinese content platforms without open APIs
- Location: `chrome-extension/src/`
- Contains: Background service worker, platform adapters, content scripts, popup UI
- Depends on: Platform domains via declarativeNetRequest, browser runtime APIs
- Used by: Web app via postMessage bridge, user via popup

## Data Flow

### Primary Request Path (Article Generation)

1. User fills StepTopic and StepOutline, clicks "Generate" in StepWrite (`frontend/src/components/wizard/StepWrite.vue`)
2. Frontend POSTs to `/api/write/generate` with topic, outline, model_id, style_id (`backend/src/routes/write.ts:19`)
3. Route calls `generateArticle()` in write-service, which loads WritingStyle and ArticleType prompts (`backend/src/services/write-service.ts:16`)
4. write-service calls `generateStream()` in model-adapter, which creates SDK client (Anthropic or OpenAI) and streams response (`backend/src/services/model-adapter.ts:18`)
5. Route writes SSE chunks: `data: {"type":"chunk","content":"..."}` back to frontend
6. Frontend accumulates chunks in `wizard.content` and displays in real-time
7. On completion, route saves Article to database and sends `{"type":"done","article_id":N}`

### Article Publishing Flow (Web App + Extension)

1. User completes StepFinish, clicks "Publish to Platform" (`frontend/src/components/wizard/StepFinish.vue`)
2. Frontend posts `window.postMessage({ type: 'PUBLISH_ARTICLE', payload: { title, content, platformIds } })`
3. Content script `app-bridge.ts` receives postMessage, forwards via `chrome.runtime.sendMessage` to background SW
4. Background SW iterates platformIds, calls `adapter.publish(title, content)` for each (`chrome-extension/src/background/index.ts:44`)
5. Each adapter sends HTTP requests to platform's publish endpoint with session cookies (via credentials: 'include')
6. Results are broadcast back via `chrome.runtime.sendMessage` -> content script -> `window.postMessage` -> web app

### Hot Topics Flow (Scraping + Caching)

1. Frontend loads `/api/hot` on HotTopics page (`frontend/src/views/HotTopics.vue`)
2. Route calls `fetchAllSources()` or `fetchBySource()` (`backend/src/routes/hot.ts`)
3. Service checks `HotSearch` DB table for cached data (< 5 min TTL) (`backend/src/services/hot-service.ts:17`)
4. If cache expired or empty, service web-scrapes weibo/zhihu/baidu/toutiao with cheerio, stores in DB
5. Returns ranked HotItem[] to frontend

**State Management:**
- Frontend: Pinia stores (wizard.ts, app.ts) hold all UI state; no component-local state for critical data
- Backend: Stateless request handling; session state only via DB persistence
- Extension: In-memory `authStore` Map with 24-hour TTL for auth status caching

## Key Abstractions

**PlatformAdapter Interface:**
- Purpose: Unified contract for authenticating and publishing to any content platform
- Examples: `chrome-extension/src/background/adapters/weixin.ts`, `chrome-extension/src/background/adapters/zhihu.ts`, `chrome-extension/src/background/adapters/csdn.ts`, etc.
- Pattern: Interface-based polymorphism (`checkAuth()`, `publish()`, `uploadImage()`)

**Model Adapter (model-adapter.ts):**
- Purpose: Abstract over OpenAI-compatible and Anthropic API differences
- Location: `backend/src/services/model-adapter.ts`
- Pattern: Provider branching (`if provider === 'anthropic'` / else block); exposes `generateStream()` (async generator) and `generateCompletion()` (promise)

**Wizard Store (useWizardStore):**
- Purpose: Centralized state for the 4-step article creation flow
- Location: `frontend/src/stores/wizard.ts`
- Pattern: Pinia composition store with sequential navigation (`goToStep`, `nextStep`, `prevStep`), completed-steps tracking via `Set`, and `canGoNext()` guards per step

**Sequelize Model with Associations:**
- Purpose: ORM models with cross-model relationships
- Location: `backend/src/models/index.ts` (setupAssociations)
- Pattern: `Model.init()` in individual model files, associations in central `setupAssociations()`, barrel exports from `index.ts`

## Entry Points

**Frontend Application:**
- Location: `frontend/src/App.vue`
- Triggers: Browser loads URL on dev server (:5173) or production build
- Responsibilities: Mounts Sidebar layout, detects Chrome extension via `data-aiarticleExtension` attribute and MutationObserver/postMessage, renders `<router-view>`

**Backend Server:**
- Location: `backend/src/index.ts`
- Triggers: `npm run dev` or `npm start`
- Responsibilities: Configures Koa middleware, mounts 17 route files under `/api`, tests DB connection, syncs Sequelize models (`sequelize.sync({ alter: true })`), starts HTTP listener on PORT (default 3001)

**Chrome Extension Background Service Worker:**
- Location: `chrome-extension/src/background/index.ts`
- Triggers: Chrome browser startup, extension events
- Responsibilities: Listens for `chrome.runtime.onMessage` events (CHECK_INSTALLED, CHECK_AUTH, GET_ALL_AUTH_STATUS, PUBLISH_ARTICLE, AUTH_DETECTED), dispatches to platform adapters, manages auth cache

## Architectural Constraints

- **Threading:** Single-threaded Node.js event loop. SSE streaming uses async generators (`for await...of`) for non-blocking token delivery. CPU-intensive operations (cheerio scraping) are async.
- **Global state:** `authStore` Map in `chrome-extension/src/background/index.ts` — in-memory auth cache with 24-hour TTL, lost on service worker restart.
- **DB dependency:** The backend starts without a functioning MySQL connection. DB-dependent routes will fail at runtime rather than preventing server startup (`backend/src/index.ts:100-105`).
- **Extension dependency:** Publishing to Chinese platforms is only possible when the Chrome extension is installed. The web app degrades gracefully by detecting extension presence and showing a banner when absent.
- **AI provider credentials:** API keys are encrypted at rest in the database using the encryption service (`backend/src/services/encryption.ts`), decrypted at runtime for SDK calls.

## Anti-Patterns

### Logic in Routes

**What happens:** Route files in `backend/src/routes/*.ts` contain significant business logic rather than delegating entirely to services. For example, `backend/src/routes/articles.ts` has image analysis logic inline (lines 70-108).
**Why it's wrong:** Routes should be thin controllers that validate input and call services. Inline logic makes the routes untestable and duplicates concerns across files.
**Do this instead:** Move business logic to `backend/src/services/`. For example, move image suggestion analysis to a dedicated method in a service and call it from the route.

### Dynamic Imports in Hot Path

**What happens:** `backend/src/routes/write.ts:96` uses `await import('../models/ArticleType')` inside a request handler for outline generation.
**Why it's wrong:** Dynamic imports add latency to every request and defeat bundler optimizations. The model is already imported in the route file header.
**Do this instead:** Import ArticleType at the top of the file alongside other models, matching the pattern used in write-service.ts.

### Inline Response Writing

**What happens:** The write route (`backend/src/routes/write.ts:49`) writes directly to `ctx.res.write()` with manual `ctx.res.end()` in finally block.
**Why it's wrong:** Directly accessing the Node.js response object bypasses Koa's response handling. If an error occurs after the first write, Koa cannot apply normal error middleware.
**Do this instead:** Use a helper that wraps SSE framing and handles stream lifecycle, or use a dedicated SSE middleware.

## Error Handling

**Strategy:** Top-level try/catch in Koa middleware catches all errors and returns `{ code, message }` JSON. Individual routes have additional try/catch for specific error messaging.

**Patterns:**
- Global error middleware returns `{ code: status, message: err.message }` with correct HTTP status (`backend/src/index.ts:51-58`)
- SSE routes use try/catch/finally to send error events and close streams (`backend/src/routes/write.ts:66-71`)
- Services throw standard JavaScript errors; routes catch and format them
- `model-adapter.ts` surfaces provider-specific errors (network, auth, rate limit) to callers
- DB operations that fail (e.g., Article.create) throw Sequelize errors that bubble to the global handler

## Cross-Cutting Concerns

**Logging:** `console.log` and `console.error` throughout. No structured logging framework. The global error handler (`backend/src/index.ts:57`) logs to console.error.
**Validation:** No input validation library. Route handlers destructure `ctx.request.body` directly with `as any` type assertions. There is no request schema validation.
**Authentication:** No user authentication system. The application is single-user. API routes have no auth middleware.
**Encryption:** API keys for AI models are stored encrypted in the database using `backend/src/services/encryption.ts` (AES-based), decrypted at runtime before SDK calls.

---

*Architecture analysis: 2026-04-29*
