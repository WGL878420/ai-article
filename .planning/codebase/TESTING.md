# Testing Patterns

**Analysis Date:** 2026-04-29

## Current Status: No Tests

**This project has zero tests.** No test framework is installed, no test files exist, and no test configuration is present in any sub-project.

### Evidence

| Check | Frontend | Backend | Chrome Extension |
|-------|----------|---------|-----------------|
| Test framework in `package.json` dependencies | None | None | None |
| Test framework in `package.json` devDependencies | None | None | None |
| Test config file (vitest.config/jest.config) | None | None | None |
| Test script in `package.json` | None | None | None |
| Test files (`*.test.*` / `*.spec.*`) | None | None | None |
| Coverage tooling | None | None | None |

The `coverage/` directory is listed in `.gitignore` (anticipating future coverage setup), but no coverage output exists.

### Root package.json scripts

```json
{
  "scripts": {
    "dev:frontend": "cd frontend && npm run dev",
    "dev:backend": "cd backend && npm run dev",
    "build:frontend": "cd frontend && npm run build",
    "build:backend": "cd backend && npm run build",
    "dev": "concurrently \"npm run dev:frontend\" \"npm run dev:backend\""
  }
}
```

No `test` script exists at any level.

---

## Recommended Test Strategy

Given the three-sub-project structure (Vue 3 frontend, Koa 2 backend, Chrome extension), a tiered approach is recommended:

### Framework Recommendation

| Sub-project | Recommended Framework | Rationale |
|-------------|----------------------|-----------|
| Frontend | **Vitest** | Native Vite integration, same config as build, Vue test utilities available (`@vue/test-utils`), fast, TypeScript-native |
| Backend | **Vitest** | Shared dev experience with frontend, TypeScript-native, supports async/await natively, can test Koa apps via `supertest` |
| Chrome Extension | **Vitest** or **Jest** | Simpler tests for adapter logic; Vitest preferred for consistency |

### Installation

**Frontend:**
```bash
cd frontend
npm install -D vitest @vue/test-utils jsdom
```

**Backend:**
```bash
cd backend
npm install -D vitest supertest @types/supertest
```

### Vitest Configuration

**`frontend/vitest.config.ts`** (recommended):
```typescript
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(viteConfig, defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{ts,vue}'],
      exclude: ['src/main.ts', 'src/router/index.ts'],
    },
  },
}))
```

**`backend/vitest.config.ts`** (recommended):
```typescript
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['src/**/*.{test,spec}.{ts,js}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
    },
    setupFiles: ['./src/test/setup.ts'],
  },
})
```

### Test Scripts to Add

**`frontend/package.json`:**
```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage"
  }
}
```

**`backend/package.json`:**
```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage"
  }
}
```

**Root `package.json`:**
```json
{
  "scripts": {
    "test": "concurrently \"npm run test:frontend\" \"npm run test:backend\"",
    "test:frontend": "cd frontend && npm run test",
    "test:backend": "cd backend && npm run test"
  }
}
```

---

## Testing Priorities by Layer

### 1. Frontend: Store Tests (Highest Priority)

The Pinia stores (`frontend/src/stores/wizard.ts`, `frontend/src/stores/app.ts`) contain core application state logic and are framework-independent, making them ideal for unit testing.

**`frontend/src/stores/__tests__/wizard.test.ts`:**
```typescript
import { setActivePinia, createPinia } from 'pinia'
import { useWizardStore } from '../wizard'

describe('useWizardStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts at step 0 (topic)', () => {
    const store = useWizardStore()
    expect(store.currentStepIndex).toBe(0)
    expect(store.currentStep.id).toBe('topic')
  })

  it('nextStep advances to next step', () => {
    const store = useWizardStore()
    store.nextStep()
    expect(store.currentStepIndex).toBe(1)
  })

  it('canGoNext returns false when topic is empty', () => {
    const store = useWizardStore()
    store.topic = ''
    expect(store.canGoNext()).toBe(false)
  })

  it('canGoNext returns true when topic is set', () => {
    const store = useWizardStore()
    store.topic = 'Test topic'
    expect(store.canGoNext()).toBe(true)
  })

  it('reset clears all state', () => {
    const store = useWizardStore()
    store.topic = 'Test'
    store.nextStep()
    store.reset()
    expect(store.currentStepIndex).toBe(0)
    expect(store.topic).toBe('')
    expect(store.completedSteps.size).toBe(0)
  })
})
```

### 2. Frontend: Component Tests

Vue components should be tested with `@vue/test-utils` for:
- **`WizardSidebar.vue`** — step navigation buttons, completion state display
- **`ThemePicker.vue`** — theme selection UI
- **`StepTopic.vue`** — model selection, hot topic interaction
- **`Sidebar.vue`** — navigation links, active route highlighting, theme dots

### 3. Backend: Service Tests (Highest Priority)

The backend services contain critical business logic independent of HTTP/Koa:

| Service | What to Test |
|---------|-------------|
| `backend/src/services/encryption.ts` | Encrypt/decrypt round-trip, different key handling |
| `backend/src/services/sensitive-service.ts` | Sensitive word detection, text replacement |
| `backend/src/services/model-adapter.ts` | Prompt parameter building (mock external APIs) |

**`backend/src/services/__tests__/sensitive-service.test.ts`:**
```typescript
import { describe, it, expect } from 'vitest'

// Note: sensitive-service.ts reads files from disk — this may need mocking
describe('checkSensitive', () => {
  it('detects sensitive words in text', () => {
    // Implementation depends on sensitive-words.txt content
  })
})

describe('replaceAll', () => {
  it('replaces words case-insensitively', () => {
    const result = replaceAll('Hello World', new Map([['world', 'Earth']]))
    expect(result).toBe('Hello Earth')
  })
})
```

### 4. Backend: Route Handler Tests

Koa route handlers should be tested via `supertest` with a helper that constructs a Koa app:

```typescript
import Koa from 'koa'
import supertest from 'supertest'
import { articleRoutes } from '../routes/articles'

function createTestApp() {
  const app = new Koa()
  app.use(articleRoutes.routes())
  return supertest(app.callback())
}

describe('GET /articles', () => {
  it('returns 200 with article list', async () => {
    const res = await createTestApp().get('/articles')
    expect(res.status).toBe(200)
    expect(res.body.code).toBe(200)
    expect(res.body.data).toHaveProperty('list')
  })
})
```

### 5. Chrome Extension Tests

The platform adapter implementations are well-isolated and testable:

| Test Target | What to Test |
|-------------|-------------|
| `chrome-extension/src/background/adapters/types.ts` | Interface contracts (no runtime tests needed) |
| Adapter implementations | Each adapter's `checkAuth`, `publish`, `uploadImage` — though these make real HTTP calls, testing with mock fetch is appropriate |

---

## Mocking Strategy

### Frontend
- **Axios**: Mock via `vi.mock('axios')` or use MSW (Mock Service Worker) for API mocking in component tests
- **Pinia**: Use `setActivePinia(createPinia())` in `beforeEach` for isolated store tests
- **localStorage**: Use `vi.stubGlobal('localStorage', ...)` or built-in JSDOM implementation
- **Vue Router**: Use `createRouter({ ... })` with test history for component integration tests

### Backend
- **Sequelize**: Mock models via `vi.mock('../models/Article')` to avoid database dependency
- **External HTTP**: Mock `fetch` calls in services (hot-service, wechat-api)
- **Koa context**: Construct mock `ctx` objects with `{ request, response, params, query, body, status }`

---

## File Organization

Recommended test file placement:

```
frontend/src/
├── stores/
│   ├── wizard.ts
│   ├── app.ts
│   └── __tests__/
│       ├── wizard.test.ts
│       └── app.test.ts
├── components/
│   ├── wizard/
│   │   ├── StepTopic.vue
│   │   └── __tests__/
│   │       └── StepTopic.test.ts
│   └── layout/
│       ├── Sidebar.vue
│       └── __tests__/
│           └── Sidebar.test.ts

backend/src/
├── services/
│   ├── encryption.ts
│   ├── sensitive-service.ts
│   └── __tests__/
│       ├── encryption.test.ts
│       └── sensitive-service.test.ts
├── routes/
│   ├── articles.ts
│   └── __tests__/
│       └── articles.test.ts
├── test/
│   └── setup.ts          # Global test setup (DB mocking, env vars)
```

**Naming convention:** Co-located `__tests__/` directories with `.test.ts` extension (Vite/Vitest default resolution).

---

## Coverage Targets (Recommended)

| Area | Target | Rationale |
|------|--------|-----------|
| Pinia stores | 100% | Small state surface, high business value |
| Encryption service | 100% | Security-critical, deterministic logic |
| Sensitive word service | 100% | Compliance-critical, deterministic logic |
| Model adapter (non-API path) | 90%+ | Core abstraction, complex branching |
| Vue components | 70%+ | UI logic (navigation, selection, form state) |
| Route handlers | 60%+ | CRUD patterns are repetitive; test custom logic |
| Chrome extension adapters | 50%+ | HTTP-heavy, test helper logic |

---

*Testing analysis: 2026-04-29*
