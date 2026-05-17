# Coding Conventions

**Analysis Date:** 2026-04-29

## Overview

This project consists of three independent TypeScript sub-projects (Vue 3 frontend, Koa 2 backend, Chrome extension), each with its own `tsconfig.json`, `package.json`, and build pipeline. All three share TypeScript as the common language, but each has distinct conventions.

No linting or formatting tools (ESLint, Prettier, Biome) are configured in any sub-project. Code style relies entirely on author discipline and TypeScript compiler checks.

---

## Frontend (Vue 3 + TypeScript + Vite + Tailwind CSS)

### File Naming

| Pattern | Convention | Example |
|---------|-----------|---------|
| Page components | PascalCase `.vue` | `Dashboard.vue`, `WriteWizard.vue` |
| Child components | PascalCase `.vue` | `StepTopic.vue`, `WizardSidebar.vue` |
| Stores | camelCase `.ts` | `wizard.ts`, `app.ts` |
| Router config | camelCase `.ts` | `index.ts` |
| Types | camelCase `.ts` | `index.ts` |
| Style | `style.css` (single entry) | `style.css` |

### Vue Component Patterns

**Every component uses `<script setup lang="ts">` with Composition API.**

```vue
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useWizardStore } from '../../stores/wizard'
import { Sparkles } from 'lucide-vue-next'

const wizard = useWizardStore()
const localRef = ref(false)
const computedVal = computed(() => localRef.value && wizard.isLastStep)

onMounted(async () => {
  // Side-effect initialization
})
</script>

<template>
  <!-- Template content -->
</template>

<style scoped>
/* Component-scoped styles */
</style>
```

Key conventions:
- **Props**: Declared via `defineProps<T>()` or `defineProps({ ... })` — mix of both observed
- **Emits**: `defineEmits` used where needed
- **Teleport**: Used for modals/drawers/action bars that need to escape container overflow (`Teleport to="body"`, `Teleport to="#step-actions"`)
- **Transitions**: `<transition name="..." mode="out-in">` — custom CSS keyframes per component
- **`scoped` styles**: Used for all component styling, in-file
- **`v-html`**: Used with `marked()` for rendering Markdown previews in `StepWrite.vue`, `StepFinish.vue`, `EditorPage.vue`

### Pinia Store Pattern

**All stores use the composition API (setup function) style of `defineStore`:**

```typescript
// frontend/src/stores/wizard.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useWizardStore = defineStore('wizard', () => {
  // State — ref or reactive
  const currentStepIndex = ref(0)
  const isLastStep = computed(() => currentStepIndex.value === WIZARD_STEPS.length - 1)
  const completedSteps = ref<Set<string>>(new Set())

  // Actions — plain functions
  function nextStep() { ... }
  function reset() { ... }

  // Return — expose everything
  return {
    currentStepIndex, isLastStep, completedSteps,
    nextStep, reset,
  }
})
```

The store (`frontend/src/stores/app.ts`) references `localStorage` directly for persistence (theme, dark mode, sidebar state). This is a convention throughout: localStorage keys use the `aiarticle-` prefix.

### Router Pattern

**`frontend/src/router/index.ts`** — All routes are lazy-loaded via dynamic `import()`:

```typescript
const routes = [
  { path: '/', name: 'dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: '首页' } },
]
```

- Uses `createWebHistory()` (no hash mode)
- Every route has `meta.title` set to a Chinese label
- Route params use `:id` pattern (e.g., `/articles/:id`, `/articles/:id/edit`)

### Import Organization (Frontend)

Observed order in components:
1. Vue/ecosystem: `vue`, `vue-router`, `pinia`, `axios`
2. Local stores: `../../stores/wizard`
3. Types: `../../types`
4. Other components: `../../components/wizard/StepTopic.vue`
5. Icon libraries: `lucide-vue-next`

No blank-line separation between groups, but order is consistent.

### Axios Usage

- Direct `axios.get` / `axios.post` calls in components (not abstracted behind a service layer)
- `axios` instance is not configured with base URL or interceptors — relies on Vite dev proxy (`/api` -> `localhost:3001`)
- Error handling: `try/catch` with `e?.response?.data?.message` fallback chain; empty `catch {}` blocks used for graceful degradation
- `fetch()` is also used directly for SSE streaming endpoints (not through axios)

### HTTP Error Handling Pattern

Two patterns co-exist:

1. **Axios** (most API calls):
```typescript
try {
  const res = await axios.get('/api/...')
  // use res.data.data
} catch (e: any) {
  error.value = e?.response?.data?.message || e.message || 'fallback'
}
```

2. **Native fetch** (SSE streaming endpoints):
```typescript
try {
  const res = await fetch('/api/write/generate', { method: 'POST', ... })
  if (!res.ok) { /* parse error */ }
  // read body as SSE stream
} catch (err: any) {
  if (err.name !== 'AbortError') error.value = err.message
}
```

---

## Backend (Koa 2 + TypeScript + Sequelize + MySQL)

### Route Handler Pattern

**Every route file exports a named Router with a prefix:**

```typescript
// backend/src/routes/articles.ts
import Router from 'koa-router'
import { Article } from '../models/Article'

export const articleRoutes = new Router({ prefix: '/articles' })

// List
articleRoutes.get('/', async (ctx) => {
  const { page, pageSize } = ctx.query
  // business logic
  ctx.body = { code: 200, data: { list, total } }
})

// Get by ID
articleRoutes.get('/:id', async (ctx) => {
  const item = await Model.findByPk(ctx.params.id)
  if (!item) {
    ctx.status = 404
    ctx.body = { code: 404, message: '记录不存在' }
    return
  }
  ctx.body = { code: 200, data: item }
})

// Create
articleRoutes.post('/', async (ctx) => {
  const body = ctx.request.body as any
  const item = await Model.create(body)
  ctx.body = { code: 200, data: item }
})

// Update
articleRoutes.put('/:id', async (ctx) => { ... })

// Delete
articleRoutes.delete('/:id', async (ctx) => { ... })
```

Response envelope format: `{ code: number, data?: any, message?: string }`
- Success: `{ code: 200, data: ... }`
- Not found: `{ code: 404, message: '...' }` with `ctx.status = 404`
- Client error: `{ code: 400, message: '...' }` with `ctx.status = 400`

### Error Handling (Backend)

Global error handler middleware in `backend/src/index.ts`:

```typescript
app.use(async (ctx, next) => {
  try {
    await next()
  } catch (err: any) {
    ctx.status = err.status || 500
    ctx.body = { code: ctx.status, message: err.message || '服务器内部错误' }
    console.error('[Error]', err)
  }
})
```

Route handlers use explicit `ctx.status = NNN; ctx.body = { ... }; return` for error cases (not `throw`).

### Sequelize Model Pattern

**All models follow this exact structure:**

```typescript
// backend/src/models/Article.ts
import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class Article extends Model {
  declare id: number
  declare title: string
  declare status: 'draft' | 'published' | 'failed'
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

Article.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING(500), allowNull: false },
  status: { type: DataTypes.ENUM('draft', 'published', 'failed'), defaultValue: 'draft' },
}, { sequelize, tableName: 'articles', timestamps: true })
```

- `declare` keyword in class body for TypeScript type safety
- `Model.init()` for schema definition
- `tableName` is set explicitly (pluralized snake_case)
- `timestamps: true` on all models
- Associations defined in `backend/src/models/index.ts` via `setupAssociations()`

### SSE Streaming Pattern

For AI generation endpoints (e.g., `backend/src/routes/write.ts`):

```typescript
writeRoutes.post('/generate', async (ctx) => {
  ctx.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  })
  ctx.status = 200

  try {
    for await (const chunk of generateArticle(model, { ... })) {
      ctx.res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk.content })}\n\n`)
    }
    ctx.res.write(`data: ${JSON.stringify({ type: 'done', ... })}\n\n`)
  } catch (err) {
    ctx.res.write(`data: ${JSON.stringify({ type: 'error', error: ... })}\n\n`)
  } finally {
    ctx.res.end()
  }
})
```

Event types: `chunk`, `done`, `error`, `thinking`

### Model/Service Layer

Services in `backend/src/services/` contain business logic separated from route handlers:

- `write-service.ts` — AI article generation orchestration
- `model-adapter.ts` — LLM API abstraction (Anthropic + OpenAI-compatible)
- `image-service.ts` — Image generation
- `hot-service.ts` — Hot topic fetching from multiple sources
- `encryption.ts` — AES-256-GCM for API key encryption
- `sensitive-service.ts` — Sensitive word checking
- `wechat-api.ts` — WeChat API integration
- `wechat-converter.ts` — Content format conversion

### Model Adapter Pattern

The LLM abstraction (`backend/src/services/model-adapter.ts`) uses:
1. `generateStream()` — returns `AsyncGenerator<string>` for streaming
2. `generateCompletion()` — returns `Promise<string>` for non-streaming requests
3. Provider dispatch based on `model.provider` (anthropic vs. openai/custom)

Encrypted API keys are decrypted via `decrypt()` from `encryption.ts` at runtime.

### Configuration Pattern

```typescript
// backend/src/config/database.ts
import { Sequelize } from 'sequelize'
import dotenv from 'dotenv'

dotenv.config()

const DB_NAME = process.env.DB_NAME || 'aiarticle'
// ... defaults for all config values
```

- `dotenv.config()` called at module load time
- Sensible defaults for all config values (enables graceful offline behavior)
- Model API keys stored encrypted (`api_key` field), decrypted at use time via `encryption.ts`

---

## Chrome Extension (TypeScript)

### Messaging Pattern

**Background script** (`chrome-extension/src/background/index.ts`):

```typescript
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const { type, payload } = message
  switch (type) {
    case 'CHECK_INSTALLED':
      sendResponse({ type: 'INSTALLED', payload: { installed: true } })
      break
    case 'GET_ALL_AUTH_STATUS':
      // async: return true to keep channel open
      Promise.all(...).then(statuses => {
        sendResponse({ type: 'ALL_AUTH_STATUS', payload: { statuses } })
      })
      return true
  }
})
```

**Content script bridge** (`chrome-extension/src/content-scripts/app-bridge.ts`):
- Listens for `window.postMessage` from the web app
- Forwards to `chrome.runtime.sendMessage`
- Forwards responses back via `window.postMessage`
- Sets `document.documentElement.dataset.aiarticleExtension = 'true'` for web app detection

### Adapter Pattern

Extension uses a `PlatformAdapter` interface (`chrome-extension/src/background/adapters/types.ts`):

```typescript
export interface PlatformAdapter {
  platformId: string
  platformName: string
  homepage: string
  checkAuth(): Promise<AuthResult>
  publish(title: string, content: string, tags?: string[]): Promise<PublishResult>
  uploadImage(imageUrl: string): Promise<string>
}
```

Each platform (weixin, zhihu, csdn, juejin, segmentfault) implements this interface. The adapters are registered in a static map in the background script and dispatched by `platformId`.

---

## Cross-Cutting Conventions

### Names

| Category | Convention | Examples |
|----------|-----------|----------|
| Variables/functions | camelCase | `currentStepIndex`, `fetchHot()`, `goToStep()` |
| Types/interfaces | PascalCase | `Article`, `PublishResult`, `WizardStep` |
| Files (TS) | kebab-case | `hot-service.ts`, `model-adapter.ts` |
| Files (Vue) | PascalCase | `StepTopic.vue`, `EditorPage.vue` |
| API routes | kebab-case | `/api/article-types`, `/api/image-models` |
| DB columns | snake_case | `model_id`, `article_type`, `created_at` |
| CSS classes | kebab-case | `prose-preview`, `typewriter-cursor` |
| LocalStorage keys | `aiarticle-` prefixed kebab-case | `aiarticle-theme`, `aiarticle-dark-mode` |

### TypeScript Strictness

| Sub-project | strict | noUnusedLocals | noUnusedParameters | erasableSyntaxOnly |
|-------------|--------|----------------|--------------------|--------------------|
| Frontend (`tsconfig.app.json`) | (inherits from `@vue/tsconfig`) | **yes** | **yes** | **yes** |
| Backend (`tsconfig.json`) | **yes** | no | no | no |
| Extension (`tsconfig.json`) | **yes** | no | no | no |

Frontend has the strictest config with `noUnusedLocals: true` and `noUnusedParameters: true`. Backend and extension rely on `strict: true` only.

### Chinese Language

- UI labels, page titles, messages, and error strings are in Chinese throughout
- `meta.title` on routes use Chinese
- Console logs mix Chinese and English
- Code comments are a mix (some English, some Chinese)

### `any` Type Usage

Used pervasively throughout the codebase:
- `ctx.request.body as any` in route handlers
- `(result as any).api_key` for property deletion
- `catch (e: any)` in error handlers
- `as any` for type coercion in many places

The backend has no `@typescript-eslint` rules to prevent this.

### Async Patterns

- `async/await` used everywhere (no raw `.then()` chains)
- `for await...of` for streaming/async iterables
- `Promise.all()` for parallel requests (e.g., `frontend/src/views/Dashboard.vue`, route `onMounted` blocks)

### No UI Component Library

All components are hand-built with Tailwind CSS v4 utility classes. The project uses `@headlessui/vue` (which provides unstyled, accessible primitives) but no component library like Element Plus or Naive UI. The style system uses CSS custom properties for theming (12 accent colors, dark mode via `.dark` class).

---

## Commit Style

Only one commit exists in the repository history:

```
5b4b88d Initial commit: AiArticle platform MVP
```

No commit style conventions can be inferred beyond this single message.

---

## Notable Anti-Patterns

### Missing Linting/Formatting
No ESLint, Prettier, or Biome configuration exists in any sub-project. Code quality relies solely on the TypeScript compiler.

### Dynamic Imports at Runtime
`backend/src/routes/write.ts` uses dynamic `await import()` at runtime (inside route handlers) rather than top-level static imports:
```typescript
const articleType = article_type_id
  ? await (await import('../models/ArticleType')).ArticleType.findByPk(article_type_id)
  : null
```

### Empty Catch Blocks
Some `catch {}` blocks silently swallow errors (e.g., in `StepTopic.vue` fallback data loading, `EditorPage.vue` offline handling). While intentional for graceful degradation, this pattern hides failures during development.

### `any` Type Pervasiveness
The `as any` pattern is used extensively on `ctx.request.body` in route handlers, bypassing TypeScript safety. No request validation library (e.g., zod, yup) is used.

### Inconsistent Response Envelope
Most endpoints return `{ code, data }`, but some return `{ code, data: { list, total } }` for paginated results, while others return `{ code, data: { rows, count } }`. The format varies by route file.

---

*Convention analysis: 2026-04-29*
