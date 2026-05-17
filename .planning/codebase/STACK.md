# Technology Stack

**Analysis Date:** 2026-04-29

## Languages

**Primary:**
- TypeScript 5.3-6.0 - Used across all three components (frontend, backend, Chrome extension)
  - Frontend: TypeScript ~6.0.2, with `@vue/tsconfig` and `vue-tsc ^3.2.7`
  - Backend: TypeScript ~5.3, target ES2022, commonjs modules
  - Extension: TypeScript ^5.3, target ES2020, ES module (service worker)

**Other:**
- CSS with Tailwind CSS v4 directives (no SCSS/LESS)

## Runtime

**Environment:**
- Node.js 20+ (backend requires ES2022 features and native `fetch()`)
- Browser (frontend served via Vite dev server or static build)
- Chrome Extension Manifest V3 (Service Worker context)

**Package Manager:**
- npm (all three packages)
- Frontend lockfile: `frontend/package-lock.json`
- Backend lockfile: `backend/package-lock.json`
- Extension lockfile: `chrome-extension/package-lock.json`

## Frameworks

**Frontend:**
- Vue 3.5.32 - Composition API with `<script setup lang="ts">` syntax throughout
- Vue Router 4.6.4 - SPA routing with lazy-loaded route components
- Pinia 3.0.4 - State management with Composition API stores (`defineStore`)
- Vite 8.0.10 - Build tool with `@vitejs/plugin-vue` and `@tailwindcss/vite`

**Backend:**
- Koa 2.15 - HTTP server framework
- Sequelize 6.37 - ORM for MySQL
- koa-router 12.0 - Routing
- koa-body 6.0 - Body parsing (multipart, JSON up to 10mb)
- @koa/cors 5.0 - CORS handling

**CSS / Theming:**
- Tailwind CSS 4.2.4 with CSS variable-based theming
- 12 preset color themes via `data-theme` attribute (indigo, blue, teal, emerald, rose, violet, orange, amber, pink, cyan, stone, purple)
- CSS custom properties for semantic surface colors with dark mode overrides
- No UI component library; all components custom-built with Tailwind + Headless UI

**Chrome Extension:**
- Manifest V3
- declarativeNetRequest for request header modification
- Service Worker background script (ES modules)

## Key Dependencies

### Frontend (`frontend/package.json`)

**UI/Interaction:**
- `@headlessui/vue` ^1.7.23 - Accessible UI primitives
- `@heroicons/vue` ^2.2.0 - Icon set
- `lucide-vue-next` ^1.0.0 - Additional icon set
- `vuedraggable` ^4.1.0 - Drag-and-drop (based on SortableJS)

**Content:**
- `highlight.js` ^11.11.1 - Code syntax highlighting
- `marked` ^18.0.2 - Markdown rendering (also used in backend)

**HTTP:**
- `axios` ^1.15.2 - HTTP client for API calls

**Dev/Build:**
- `vite` ^8.0.10 - Build tool with HMR
- `@vitejs/plugin-vue` ^6.0.6 - Vue SFC support
- `vue-tsc` ^3.2.7 - Type checking for Vue SFCs
- `@vue/tsconfig` ^0.9.1 - Shared TS config for Vue
- `code-inspector-plugin` ^1.5.1 - Dev tool for component inspection
- `concurrently` ^9.2.1 - Run frontend+backend concurrently (root package.json)

### Backend (`backend/package.json`)

**AI Integration:**
- `openai` ^4.60.0 - OpenAI-compatible API client (used for GPT-4o, DeepSeek, and custom endpoints)
- `@anthropic-ai/sdk` ^0.24.0 - Anthropic Claude API client

**Database:**
- `sequelize` ^6.37.0 - ORM
- `mysql2` ^3.9.0 - MySQL driver

**Content Processing:**
- `cheerio` ^1.0.0 - HTML parsing (used in hot search scraping)
- `marked` ^18.0.2 - Markdown to HTML conversion (used in WeChat converter)

**Runtime:**
- `dotenv` ^16.4.0 - Environment variable loading
- `node-cron` ^3.0.3 - Scheduled job runner
- `uuid` ^9.0.0 - UUID generation
- `is-generator-function` ^1.1.2 - Koa generator detection

**Dev:**
- `tsx` ^4.7.0 - TypeScript execution (used for migration scripts)
- `@types/koa`, `@types/koa-router`, `@types/node`, `@types/node-cron`, `@types/uuid`

### Chrome Extension (`chrome-extension/package.json`)

- `typescript` ^5.3.0 - Build (no framework)
- `@types/chrome` ^0.1.40 - Chrome API type definitions

## Configuration

**Environment:**
- Backend: `.env` file loaded via `dotenv`
  - `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` - MySQL connection
  - `PORT` - Server port (default 3001)
  - `ENCRYPTION_KEY` - AES-256 key derivation
  - `NODE_ENV` - Development/production mode
- Frontend: Vite proxy (`/api` -> `http://localhost:3001`) for development

**Build:**
- Backend: `tsc` compiles `src/` -> `dist/` (commonjs)
- Frontend: `vue-tsc -b && vite build`
- Extension: `tsc` then copies manifest, popup HTML, rules, icons to `dist/`
- Root: `concurrently` runs both dev servers

## Platform Requirements

**Development:**
- Node.js 20+
- MySQL 8.0+ (backend degrades gracefully if unavailable)
- Chrome/Chromium browser (for extension)

**Production:**
- Node.js 20+ server
- MySQL 8.0+
- Chrome Web Store (for extension distribution)

---

*Stack analysis: 2026-04-29*
