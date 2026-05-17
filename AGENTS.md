# AGENTS.md

> **First read:** Before any task, read `docs/REPO_MAP.md` (navigation map), `docs/EXPLAIN.md` (project overview), and `docs/AI_DEEP_ANALYSIS.md` (deep code analysis).
> If they don't exist, run `bash scripts/index-project.sh` to generate the first two, or `npx tsx scripts/deep-index.ts` for deep analysis.

## Project overview

AiArticle is an AI-powered writing and multi-platform publishing platform. Three packages: Vue 3 web app (frontend/), Koa 2 API (backend/), Chrome extension (chrome-extension/). The PRD (`PRD.md`) is the authoritative spec.

## Commands

```bash
# AI 项目索引 — 首次拉取项目后或代码大改后运行
npm run index                             # 生成 docs/REPO_MAP.md + docs/EXPLAIN.md + stack 检测

# Install — each package independently
cd frontend && npm install
cd backend && npm install
cd chrome-extension && npm install

# Dev servers (from root)
npm run dev                              # concurrently starts both
# or individually:
cd frontend && npm run dev               # Vite on :5173
cd backend && npm run dev                # tsc build → node --watch on :3001

# Build
cd frontend && npm run build             # vue-tsc type-check → vite build
cd backend && npm run build              # tsc → dist/
cd chrome-extension && npm run build     # tsc + manual asset copy (manifest, popup, rules, icons → dist/)

# start.sh — alternative launcher; kills existing processes on :5173/:3001 first
./start.sh
```

Backend `.env` keys: `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `PORT`.
DB degrades gracefully — server starts even when MySQL is unreachable.
No linter, formatter, test runner, CI, or pre-commit hooks configured.

## Architecture

```
frontend/          Vue 3 + TypeScript + Vite + Tailwind CSS v4 + Pinia
  src/views/       17 route-level pages, lazy-loaded
  src/stores/      wizard.ts (all write-wizard state), app.ts (theme, sidebar, extension detection)
  src/components/wizard/   S01–S08 step components + WizardSidebar
  src/components/layout/   Sidebar, ExtensionBanner, NavBar, ThemePicker
  Vite proxies /api → localhost:3001, alias '@' → src/

backend/           Koa 2 + TypeScript (commonjs) + Sequelize + MySQL
  src/routes/      models, articles, platforms, write, hot, article-types, styles, stats,
                   image-models, publish, images, gallery, wechat, creative-models, lyrics,
                   music, sensitive, carousel — 17 route files
  src/models/      Article, Model, Platform, PublishLog, WritingStyle, HotSearch, TokenLog,
                   ArticleVersion, ArticleType, ImageModel, ImageStyle, GeneratedImage,
                   WechatAccount, CreativeModel, GeneratedLyrics, GeneratedMusic, CarouselImage
  sequelize.sync() on startup (auto-create tables, no alter — no auto-migration of changed columns)
  Write route /api/write/generate streams AI output via text/event-stream (SSE)

chrome-extension/  Manifest V3, no bundler — tsc + shell copy
  background/      auth-manager, publisher, image-uploader, platform adapters
  content-scripts/ app-bridge.ts — bridges web app ↔ extension via postMessage
  rules/           declarativeNetRequest rules per platform
```

## Key design decisions

- **No UI component library** — components use Tailwind CSS v4 + Headless UI only
- **Wizard state** lives in `useWizardStore` (Pinia). Steps S01–S08 sequential; completed steps tracked in a Set. This store is the single source of truth for the write flow.
- **Chrome extension detection** — content script sets `data-aiarticle-extension` on `documentElement`; the web app polls this attribute + uses postMessage ping/pong for detection (see App.vue onMounted)
- **Tailwind v4** with CSS-variable theming via `data-theme` attribute on `<html>` — 12 preset color themes, persisted in localStorage
- **Code Inspector plugin** — Alt+Shift in dev toggles source navigation (click a DOM element → jump to its component source)
- **Platform adapter interface** (`PlatformAdapter`) defined in the PRD; 21 platform adapters specified in `platforms/*.md`
- **Frontend is ESM**, backend is CommonJS — the two tsconfigs are entirely separate
