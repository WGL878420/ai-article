# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

AiArticle is an AI-powered writing and multi-platform publishing platform. It consists of a Vue 3 web app (writing wizard, article management), a Koa 2 backend (API, AI model orchestration), and a Chrome extension (platform auth + publishing via browser cookies since Chinese content platforms lack open APIs).

The PRD (`PRD.md`) is the authoritative spec — read it before making architectural decisions.

## Development commands

```bash
# Install dependencies
cd frontend && npm install
cd backend && npm install

# Dev servers
cd frontend && npm run dev        # Vite dev server on :5173
cd backend && npm run dev         # tsc build + node --watch on :3001
# Or from root:
npm run dev                       # concurrently runs both

# Build
cd frontend && npm run build      # vue-tsc + vite build
cd backend && npm run build       # tsc
cd chrome-extension && npm run build  # tsc
```

- Backend `.env` needs: `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `PORT`
- The backend starts even if MySQL is unavailable — DB features degrade gracefully

## Architecture

```
frontend/          Vue 3 + TypeScript + Vite + Tailwind CSS v4
  src/
    views/         13 page components, lazy-loaded via Vue Router
    components/
      wizard/      S01–S08 step components + WizardSidebar
      layout/      NavBar, ExtensionBanner, ThemePicker
    stores/
      wizard.ts    Pinia store — all wizard state (topic, outline, content, SEO, images, etc.)
      app.ts       Theme, extension detection, sidebar state
    types/         Shared TS interfaces: Article, Platform, TextModel, HotItem, etc.
    router/        All routes, lazy-loaded

backend/           Koa 2 + TypeScript + Sequelize + MySQL
  src/
    index.ts       App entry: Koa setup, error handler, /health, CORS, koa-body, route mounting
    config/database.ts  Sequelize connection (MySQL, pool:10, utf8mb4 charset)
    models/        Article, Platform, Model (Sequelize models)
    routes/        models, articles, platforms, write (SSE streaming), hot

chrome-extension/  Manifest V3
  src/
    background/    Service worker: auth-manager, publisher, image-uploader, platform adapters
    content-scripts/  app-bridge.ts — bridges Web app ↔ extension via postMessage
    popup/         Extension popup UI
  rules/          declarativeNetRequest rules per platform (weixin, zhihu, csdn, juejin, segmentfault)

platforms/        21 markdown docs — per-platform adapter specs (auth, APIs, headers, error codes)
```

## Key design decisions

- **No UI component library** — all components built from scratch with Tailwind CSS + Headless UI
- **Wizard state** lives in `useWizardStore` (Pinia). Steps are sequential (`S01`–`S08`), completed steps tracked in a `Set`. This store is the single source of truth for the entire write flow.
- **SSE streaming** — `/api/write/generate` uses `text/event-stream` for AI text generation
- **Chrome extension detection** — content script sets `data-aiarticle-extension` attribute on the web app's `documentElement`; the web app checks via `MutationObserver`
- **Platform adapter interface** (`PlatformAdapter`) defined in the PRD — each of the 21 platforms in `platforms/*.md` maps to one adapter in the extension
- **Tailwind v4** with CSS-variable-based theming via `data-theme` attribute — 12 preset color themes, persisted in `localStorage`
- **DB sync** uses `sequelize.sync({ alter: true })` on startup (auto-migration)

## Working rules

- **禁止使用子代理（subagent/Task tool）干活** — 所有代码修改、文件操作、搜索、调试等工作必须由主 Agent 直接完成，不得委派给子代理执行。
