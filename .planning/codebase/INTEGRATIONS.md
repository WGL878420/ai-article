# External Integrations

**Analysis Date:** 2026-04-29

## AI Model Integration

**Provider Architecture:**
- Two providers supported via `backend/src/services/model-adapter.ts`:
  - `openai` - OpenAI-compatible APIs (OpenAI GPT-4o, DeepSeek, custom endpoints)
  - `anthropic` - Anthropic Claude

**Streaming (SSE):**
- Article generation uses Server-Sent Events (`text/event-stream`)
- Endpoints: `POST /api/write/generate`, `POST /api/write/outline`
- Streams chunks as `data: {"type":"chunk","content":"..."}` events
- Terminates with `data: {"type":"done","article_id":N}` or `{"type":"error","error":"..."}`

**Non-Streaming:**
- SEO generation (`generateSeo` in `backend/src/services/write-service.ts`) uses non-streaming completion
- Outline generation originally non-streaming, but now streamed via `generateStream`

**Provider Configuration (stored in DB, `models` table):**
| Field | Type | Description |
|-------|------|-------------|
| `provider` | enum | `anthropic` or `openai` (also covers DeepSeek, custom) |
| `model_name` | string | e.g., `claude-sonnet-4-20250514`, `gpt-4o`, `deepseek-chat` |
| `base_url` | string | Custom API endpoint (null for default OpenAI/Anthropic) |
| `api_key` | text | Encrypted with AES-256-GCM via `backend/src/services/encryption.ts` |
| `temperature`, `max_tokens`, `top_p`, `top_k` | various | Model parameters |

**SDK Packages:**
- `openai` ^4.60.0 (`backend/node_modules/openai`)
- `@anthropic-ai/sdk` ^0.24.0 (`backend/node_modules/@anthropic-ai/sdk`)

**Model CRUD:**
- Routes: `backend/src/routes/models.ts`
- Model: `backend/src/models/Model.ts` (Sequelize model `TextModel`)

## Data Storage

**Database:**
- MySQL 8.0+
- Connection config: `backend/src/config/database.ts`
  - Connection pool: max 10, min 0, acquire 30s, idle 10s
  - Charset: `utf8mb4`
  - Defaults: `timestamps: true`, `underscored: false`
- Auto-migration: `sequelize.sync({ alter: true })` on startup (`backend/src/index.ts:104`)
- Graceful degradation: Server starts even if DB is unavailable

**Models (19 total in `backend/src/models/`):**
- `Article.ts` - Core article content
- `Model.ts` - AI text models (TextModel)
- `Platform.ts` - Publishing platforms
- `PublishLog.ts` - Publish operation logs
- `WritingStyle.ts` - Writing style templates
- `ArticleType.ts` - Article type definitions with structure templates
- `ArticleVersion.ts` - Versioned article snapshots
- `HotSearch.ts` - Cached hot search items
- `TokenLog.ts` - Token usage and cost tracking
- `ImageModel.ts` - Image generation model configs
- `ImageStyle.ts` - Image style presets
- `GeneratedImage.ts` - Generated image records
- `WechatAccount.ts` - WeChat Official Account credentials
- `CreativeModel.ts` - Lyrics/music generation models
- `GeneratedLyrics.ts` - Generated lyrics records
- `GeneratedMusic.ts` - Generated music records
- Plus `index.ts` (associations/relations)

**File Storage:**
- Local filesystem for uploaded/generated images (`backend/src/data/`)
- No cloud storage integration detected

**Caching:**
- No dedicated caching layer (Redis, Memcached, etc.)
- Hot search results cached in MySQL with 5-minute TTL (`backend/src/services/hot-service.ts`)
- WeChat access tokens cached in memory (`Map<string, TokenEntry>` with safety buffer)

## Chrome Extension Communication

**Architecture:**
- Web app (Vue 3) <-> Content Script (app-bridge) <-> Background Service Worker
- Channel 1: `window.postMessage` (web app <-> content script)
- Channel 2: `chrome.runtime.sendMessage` (content script <-> background worker)

**Extension Detection:**
- Content script sets `document.documentElement.dataset.aiarticleExtension = 'true'`
- Web app checks via attribute on mount + `setTimeout` retry + `PING_EXTENSION`/`PONG_EXTENSION` postMessage handshake
- `frontend/src/stores/app.ts` - `useAppStore().setExtensionInstalled()`
- `frontend/src/App.vue:9-18` - Detection logic

**Messaging Protocol:**
- Web app -> Extension: `CHECK_INSTALLED`, `CHECK_AUTH`, `GET_ALL_AUTH_STATUS`, `PUBLISH_ARTICLE`
- Extension -> Web app: `INSTALLED`, `AUTH_STATUS`, `ALL_AUTH_STATUS`, `PUBLISH_COMPLETE`, `PUBLISH_PROGRESS`
- All routed through `chrome-extension/src/content-scripts/app-bridge.ts`

**Platform Adapter Interface:**
Defined in `chrome-extension/src/background/adapters/types.ts`:
```typescript
interface PlatformAdapter {
  platformId: string
  platformName: string
  homepage: string
  checkAuth(): Promise<AuthResult>
  publish(title: string, content: string, tags?: string[]): Promise<PublishResult>
  uploadImage(imageUrl: string): Promise<string>
}
```

## Platform Publishing (Chrome Extension)

**Implemented Adapters (5):**
- WeChat (`chrome-extension/src/background/adapters/weixin.ts`) - mp.weixin.qq.com
- Zhihu (`chrome-extension/src/background/adapters/zhihu.ts`) - zhuanlan.zhihu.com
- CSDN (`chrome-extension/src/background/adapters/csdn.ts`) - editor.csdn.net / bizapi.csdn.net
- Juejin (`chrome-extension/src/background/adapters/juejin.ts`) - juejin.cn
- SegmentFault (`chrome-extension/src/background/adapters/segmentfault.ts`) - segmentfault.com

**Host Permissions (for above 5 platforms + CDNs + image services):**
- `https://mp.weixin.qq.com/*`
- `https://zhuanlan.zhihu.com/*`, `https://www.zhihu.com/*`
- `https://bizapi.csdn.net/*`, `https://editor.csdn.net/*`
- `https://juejin.cn/*`
- `https://segmentfault.com/*`
- Various CDN and image service domains (csdnimg.cn, zhimg.com, bytedanceapi.com, etc.)

**declarativeNetRequest Rules:**
- `chrome-extension/rules/weixin.json` - Headers for WeChat
- `chrome-extension/rules/zhihu.json` - Headers for Zhihu
- `chrome-extension/rules/csdn.json` - Headers for CSDN
- `chrome-extension/rules/juejin.json` - Headers for Juejin
- `chrome-extension/rules/segmentfault.json` - Headers for SegmentFault

**Platform Specs (documented, 21 total):**
- `platforms/weixin.md`, `platforms/zhihu.md`, `platforms/csdn.md`, `platforms/juejin.md`, `platforms/segmentfault.md`
- Additional documented platforms (no adapter yet): baijiahao, bilibili, cnblogs, cto51, douban, eastmoney, imooc, oschina, sohu, weibo, woshipm, xueqiu, yuque, wordpress, metaweblog-typecho, zip-download

## WeChat Official Account API (Server-side)

**Service:** `backend/src/services/wechat-api.ts`
- Access token management (`getAccessToken`) with in-memory caching (24h TTL, 5-min safety buffer)
- Image upload (`uploadImage`, `uploadCoverImage`)
- Draft creation (`createDraft`)
- Uses native `fetch()` (no extra HTTP library)
- Error handling via custom `WechatApiError` class

**Content Conversion:** `backend/src/services/wechat-converter.ts`
- `convertMarkdown()` - Converts markdown to WeChat-compatible HTML
- Strips external links (only weixin.qq.com links preserved)
- Injects inline CSS styles for WeChat rendering
- Extracts title, digest, and local image paths from markdown

**Routes:** `backend/src/routes/wechat.ts`
- CRUD for WeChat accounts (`/api/wechat/accounts`)
- Draft publish (`/api/wechat/publish`) - uploads images, creates draft
- Secrets encrypted with AES-256-GCM, masked in API responses

## Hot Search / Trending Topics

**Service:** `backend/src/services/hot-service.ts`
- Scrapes Weibo hot search via `https://weibo.com/ajax/side/hotSearch` with Referer header
- Uses `cheerio` for HTML parsing (some sources)
- Results cached in `HotSearch` table with 5-minute TTL
- Graceful fallback: returns stale cache if fetch fails

**Route:** `backend/src/routes/hot.ts`

## Authentication & Identity

**Auth Provider:**
- Custom (no OAuth/SSO provider)
- Chrome extension handles platform authentication via cookies (not API keys)
- WeChat uses server-side OAuth (`client_credential` grant type)
- Platform auth status stored in-memory in extension with 24h TTL

## Monitoring & Observability

**Error Tracking:**
- None detected (no Sentry, Datadog, etc.)

**Logs:**
- Console-based logging (`console.log`, `console.error`) throughout
- DB logging enabled in development mode (`NODE_ENV === 'development'`)
- No structured logging library

## CI/CD & Deployment

**Hosting:**
- Not detected (no Dockerfile, deployment configs, or platform-specific files)

**CI Pipeline:**
- None detected (no GitHub Actions, CircleCI, etc.)

**Environment Configuration:**
- Backend `.env` file with database credentials and encryption key
- Frontend Vite `server.proxy` for development API forwarding

## Security

**Encryption:**
- `backend/src/services/encryption.ts` - AES-256-GCM symmetric encryption
- Used for: API keys in DB (`TextModel.api_key`), WeChat secrets
- Key derivation via `crypto.scryptSync(ENCRYPTION_KEY, 'aiarticle-salt', 32)`
- Warning: Uses default key if `ENCRYPTION_KEY` env var not set

**API Key Storage:**
- Model API keys stored in `models.api_key` column, encrypted
- WeChat secrets stored in `wechat_accounts.secret` column, encrypted

## Webhooks & Callbacks

**Incoming:**
- None detected

**Outgoing:**
- None detected (no webhook callbacks configured)

---

*Integration audit: 2026-04-29*
