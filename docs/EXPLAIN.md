# Overview

**AiArticle** is an AI-powered desktop application for automated article writing and publishing across multiple Chinese content platforms. It combines an Electron shell, a Vue 3 frontend, and a Koa 2 API server backed by SQLite. The repository includes schema for software licensing, platform adapters, and tooling for building native installers.

# What this project does

- **AI Writing Wizard** — An 8-step workflow from topic selection, outline generation, to full article creation with SEO optimization.
- **Multi-platform Publishing** — Supports one-click publishing to over 30 platforms (WeChat Official Accounts, Zhihu, CSDN, Juejin, SegmentFault, etc.).
- **Hot Topics Dashboard** — Automatically refreshes trending topics every 30 minutes to help with topic selection.
- **Creative Generation** — Generates lyrics, music, and article cover images via compatible AI APIs.
- **Platform Account Management** — WebView-based login with per‑account cookie isolation (`partition`) to allow multiple simultaneous sessions.
- **Style & Typography** — 12 preset themes, custom writing styles, and WeChat rich text formatting.
- **Image Management** — AI image generation, upload, and automatic cover image creation for WeChat.
- **Article History & Stats** — Version tracking, publish logs, and usage statistics.
- **Software Licensing** — Hardware‑fingerprint‑bound license with feature toggles.

# Who it is for

Content creators, bloggers, marketing teams, and media professionals who regularly write and publish articles to Chinese platforms. It is aimed at users who want to speed up content production, manage multiple platform accounts in one place, and use AI assistance for writing, images, and music.

# How to run or use it

## Prerequisites
- Node.js ≥ 18, npm ≥ 9
- An OpenAI‑compatible API key (set in `backend/.env`)

## Setup
```bash
# Install dependencies for the three workspaces
cd frontend && npm install && cd ..
cd backend && npm install && cd ..
npm install
```

## Development
```bash
# Full Electron dev mode (frontend + backend + Electron window)
npm run dev

# Or run only the server & Vite dev server (no Electron)
./start.sh
```

## Environment variables
Place a `.env` file in `backend/`:
```
PORT=3001
DB_STORAGE=~/.aiarticle/data.db
OPENAI_API_KEY=sk-xxx
OPENAI_BASE_URL=https://api.openai.com/v1
```

## Build & Package
```bash
npm run build           # electron-vite build
npm run package:mac     # macOS .dmg/.zip
npm run package:win     # Windows installer
npm run package:linux   # Linux AppImage/.deb
```

## License generation
```bash
npm run license:keygen      # Generate RSA key pair
npm run license:generate    # Create a license file
```

# High-level architecture

The application is an Electron desktop app that bundles a **Vue 3** frontend and a **Koa 2** backend. The backend runs as a child process spawned by Electron’s main process and serves a REST API used by the renderer (frontend). Data is stored locally in an SQLite database.

- **Electron main process** (`src/main/`)
  - Creates the BrowserWindow and manages platform authentication via separate WebView partitions.
  - Contains license validation, auto‑updater, and a publish engine that orchestrates adapters.
- **Frontend** (`frontend/`)
  - Vue 3 application with Pinia stores, Vue Router, and Tailwind CSS.
  - Communicates with the Koa backend through HTTP (proxied in dev, or via the bundled server in production).
  - Includes a rich text editor (TipTap) for article editing, collaboration components, and a wizard flow.
- **Backend** (`backend/`)
  - Koa 2 server with Sequelize ORM for SQLite.
  - Provides REST endpoints for articles, accounts, images, music, pipelines, etc.
  - Includes services for AI model interaction (OpenAI SDK), hot topic fetching, sensitive word detection, and WeChat API integration.

The frontend source is inside `frontend/`; the `src/renderer/` in the root is only a build artefact. The backend is compiled to JavaScript and bundled as an extra resource for the Electron app.

# Folder structure & important files

| Path | Role |
|------|------|
| `package.json` | Root Electron project; defines scripts, build config, dependencies |
| `electron.vite.config.ts` | electron‑vite build configuration |
| `src/main/index.ts` | Electron main process entry point |
| `src/main/backend-process.ts` | Spawns the Koa backend as a child process |
| `src/main/auth-manager.ts` | Handles WebView‑based platform authentication |
| `src/main/publish-engine.ts` | Core publishing logic across platforms |
| `src/main/adapters/` | Platform‑specific adapters (weixin, zhihu, csdn, etc.) |
| `src/main/license/` | License validation, hardware fingerprint, key generation |
| `src/preload/index.ts` | Context bridge for secure IPC |
| `frontend/` | Vue 3 frontend source (routed views, components, stores) |
| `frontend/src/views/` | 20+ page components (Dashboard, WriteWizard, ArticleList, etc.) |
| `frontend/src/components/wizard/` | 8‑step writing wizard components |
| `frontend/src/router/index.ts` | Vue Router configuration |
| `frontend/src/stores/` | Pinia stores for auth, app state, wizard, discussion |
| `backend/` | Koa 2 backend (compiled to `dist/`) |
| `backend/src/index.ts` | Koa server entry point, mounts routes & static files |
| `backend/src/models/` | Sequelize models (Article, User, PlatformAccount, etc.) |
| `backend/src/routes/` | API route handlers (articles, platforms, auth, images, etc.) |
| `backend/src/services/` | Business logic (AI, WeChat, hot topics, image processing) |
| `backend/public/` | Built frontend assets (served as static in production) |
| `scripts/generate-keypair.ts` | Generates RSA key pair for licensing |
| `scripts/generate-license.ts` | Creates a signed license file |
| `license.lic` | Application license file |
| `PRD.md` | Product requirements document (Chinese) |
| `docs/` | Additional design documents (auth, discussion, Electron migration) |
| `platforms/` | Markdown files describing each publishing platform’s constraints |

# Notes or limitations

- The project targets Chinese content platforms; most UI text and documentation is in Chinese.
- It uses an **SQLite** database stored at `~/.aiarticle/data.db` – no external database setup is needed.
- AI functionality depends on an **OpenAI‑compatible API**; you must provide your own key and endpoint.
- The licensing system uses **RSA key pairs** (`public_key.pem`, `private_key.pem`) and hardware fingerprint binding. A valid `license.lic` is required for full functionality.
- The backend runs as a child process inside Electron; in production, the compiled backend (`backend/dist`) and its `node_modules` are bundled as extra resources. The build scripts handle pruning dev dependencies.
- Some features listed in the roadmap (e.g., “写作技能市场” – writing skills marketplace) are not yet implemented.
- The frontend includes collaborative editing components (TipTap with Yjs/WebSocket), but the backend collaboration server is basic and may need further configuration.
- Release artifacts (for macOS, Windows) are included in the `release/` folder, which suggests this repository is used for distribution as well as development.