# Platform-Agnostic Publishing Architecture

> **Date**: 2026-05-06
> **Status**: Approved
> **Approach**: Platform Adapter Pattern (方案A)

## 1. Problem Statement

The current AiArticle system is coupled to WeChat throughout the write→publish pipeline:

- Write wizard labels cover image as "公众号封面图" and hardcodes WeChat dimensions (900×383)
- `ArticleDetail.vue` only has a "发布到微信" button — no way to publish to other platforms
- Backend has a full server-side WeChat publish pipeline (`/api/wechat/publish`) but other platforms are not wired up
- 21 platform spec files (`platforms/*.md`) document intent, but only WeChat is implemented
- Chrome extension does not exist yet

**Goal**: Make article generation completely platform-agnostic, enable platform selection at write time, and support publishing to all 22 platforms (21 documented + Xiaohongshu) with per-platform configuration.

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Vue 3)                          │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Write Wizard (3 steps)                   │   │
│  │  StepTopic → StepWrite → StepFinish                  │   │
│  │      │                                        │       │   │
│  │      ├─ Platform selector (NEW)                │       │   │
│  │      ├─ Constraint hints (cover/summary limits)│       │   │
│  │      └─ Pure Markdown generation               │       │   │
│  └──────────────────────────────────────────────────────┘   │
│                          │                                   │
│                          ▼                                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │           ArticleDetail (REFACTORED)                  │   │
│  │  Multi-platform publish panel: one card per platform  │   │
│  │  Per-platform: account, cover, summary, publish btn   │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────┼──────────────────────────────┐
│                    BACKEND (Koa 2)                           │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │        Platform Adapter Registry                      │   │
│  │                                                       │   │
│  │  interface PlatformAdapter {                          │   │
│  │    id, name, outputFormat                             │   │
│  │    constraints (title/summary/content/cover limits)   │   │
│  │    preprocess(markdown) → platform_format             │   │
│  │    publishMethod: 'server-api' | 'browser-extension'  │   │
│  │                    | 'local'                          │   │
│  │    publishViaAPI? / createPublishTask? / export?      │   │
│  │    uploadImage / skipImageDomains                      │   │
│  │  }                                                    │   │
│  │                                                       │   │
│  │  22 adapters: weixin, zhihu, juejin, ..., xiaohongshu│   │
│  └───────────────────┬──────────────────────────────────┘   │
│                      │                                       │
│          ┌───────────┼───────────┐                           │
│          ▼           ▼           ▼                           │
│     Server API   Extension     Local                        │
│  (WeChat/WP)    (Zhihu/CSDN)  (ZIP download)               │
└──────────────────────────────────────────────────────────────┘
```

**Core principle**: Article generation produces pure Markdown with zero platform coupling. Each platform encapsulates its own constraints, format conversion, and publishing logic.

## 3. Platform Survey Summary (22 Platforms)

| # | Platform | Output | Links | Cover | Title Limit | Summary Limit | Method | Auth |
|---|----------|--------|-------|-------|-------------|---------------|--------|------|
| 1 | 微信公众号 | HTML | 禁外链 | 900×383(必需) | 64字 | 120字 | Server API | API creds |
| 2 | 知乎 | HTML | 允许 | 支持(可选) | — | — | Extension | Cookie |
| 3 | 掘金 | Markdown | 允许 | 支持 | — | — | Extension | Cookie |
| 4 | CSDN | Markdown | 允许 | 不支持 | — | — | Extension | Cookie |
| 5 | 百家号 | HTML | 允许 | 不支持 | — | — | Extension | Cookie+Token |
| 6 | B站 | HTML | 禁外链 | 支持 | — | — | Extension | Cookie+CSRF |
| 7 | 微博 | HTML | 允许 | 支持 | — | — | Extension | Cookie |
| 8 | 思否 | Markdown | 允许 | 不支持 | — | — | Extension | Cookie+Token |
| 9 | 开源中国 | Markdown | 允许 | 不支持 | — | — | Extension | Cookie |
| 10 | 语雀 | Lake格式 | 允许 | 不支持 | — | — | Extension | Cookie+CSRF |
| 11 | 博客园 | Markdown | 允许 | 不支持 | — | — | Extension | Cookie+Token |
| 12 | 人人都是PM | HTML | 允许 | 不支持 | — | — | Extension | Cookie+Token |
| 13 | 慕课手记 | Markdown | 允许 | 不支持 | — | — | Extension | JSONP |
| 14 | 51CTO | Markdown | 允许 | 不支持 | — | — | Extension | Cookie+CSRF |
| 15 | 雪球 | 自定义HTML | 允许 | 支持 | — | — | Extension | Cookie |
| 16 | 东方财富 | HTML | 允许 | 支持 | — | — | Extension | Cookie双Token |
| 17 | 豆瓣 | Draft.js | 允许 | 不支持 | — | — | Extension | Cookie+CSRF |
| 18 | 搜狐号 | HTML | 允许 | 支持 | — | — | Extension | Cookie+Token |
| 19 | WordPress | Markdown | 允许 | 不支持 | — | — | Server API | Username/Password |
| 20 | MetaWeblog/Typecho | Markdown | 允许 | 不支持 | — | — | Server API | Username/Password |
| 21 | ZIP下载 | Markdown | — | 不支持 | — | — | Local | None |
| 22 | 小红书 | 纯文本 | 禁外链 | 首图即封面 | 20字 | — | Extension | Cookie |

## 4. PlatformAdapter Interface

```typescript
// backend/src/platforms/types.ts

type Capability = 'article' | 'draft' | 'image_upload' | 'tags' | 'cover' | 'categories';
type PublishMethod = 'server-api' | 'browser-extension' | 'local';
type OutputFormat = 'html' | 'markdown' | 'lake' | 'draftjs' | 'custom' | 'plaintext';

interface PlatformConstraints {
  outputFormat: OutputFormat;
  title:   { maxChars: number };
  summary: { maxChars: number };
  content: { maxChars: number | null };
  cover:   { required: boolean; width: number; height: number };
  links:   { allowExternal: boolean; keepDomains?: string[] };
  images:  { maxCount: number | null };
}

interface PlatformAdapter {
  // Meta
  id: string;
  name: string;
  icon: string;
  homepage: string;
  capabilities: Capability[];
  constraints: PlatformConstraints;
  publishMethod: PublishMethod;

  // Content pipeline
  preprocess(markdown: string, options?: PreprocessOptions): string;

  // Publishing (at least one must be implemented)
  publishViaAPI?(article: ArticleData, account: AccountData, options?: PublishOptions): Promise<PublishResult>;
  createPublishTask?(article: ArticleData, account: AccountData): Promise<PublishTask>;
  exportLocally?(article: ArticleData): Promise<{ buffer: Buffer; filename: string }>;

  // Image upload
  uploadImage(imageUrl: string): Promise<{ url: string }>;
  skipImageDomains: string[];
}

interface PublishResult {
  success: boolean;
  postId?: string;
  postUrl?: string;
  draftOnly: boolean;
  error?: string;
}
```

### Per-Platform Adapter Summary

| Platform | OutputFormat | preprocess Key Logic | publishMethod | Special Handling |
|----------|-------------|---------------------|---------------|-----------------|
| weixin | html | CSS inline + external link stripping + LaTeX→image | server-api | access_token + material upload |
| zhihu | html | figure wrap + table→Draft.js + style strip | browser-extension | OSS signed upload |
| juejin | markdown | pass-through | browser-extension | AWS4-signed ImageX upload |
| csdn | markdown | pass-through | browser-extension | Dual markdown+HTML content |
| baijiahao | html | pass-through | browser-extension | JSONP response + page-scraped token |
| bilibili | html | external link stripping | browser-extension | Cookie CSRF |
| weibo | html | pass-through | browser-extension | Dual upload (async + direct) |
| segmentfault | markdown | pass-through | browser-extension | Session token extraction |
| oschina | markdown | pass-through | browser-extension | contentType auto-detect |
| yuque | lake | markdown→Lake via API | browser-extension | 3-phase publish + CSRF token |
| cnblogs | markdown | pass-through | browser-extension | Large body (40+ fields) |
| woshipm | html | pass-through | browser-extension | WordPress AJAX backend |
| imooc | markdown | pass-through | browser-extension | JSONP auth + WebUploader |
| 51cto | markdown | pass-through | browser-extension | 3-stage Tencent COS upload |
| xueqiu | custom | heading→h4 + list strip + Remarkable | browser-extension | Custom markdown renderer |
| eastmoney | html | aggressive cleanup (14 flags) + div wrap | browser-extension | Nested JSON response + deviceid |
| douban | draftjs | markdown→Draft.js RawContentState JSON | browser-extension | Full Draft.js entityMap |
| sohu | html | pass-through | browser-extension | Multi-sub-account + sp-cm header |
| wordpress | markdown | pass-through | server-api | XML-RPC + wp.newPost |
| metaweblog-typecho | markdown | pass-through | server-api | XML-RPC + metaWeblog.newPost |
| zip-download | markdown | prepend title heading | local | JSZip + chrome.downloads |
| xiaohongshu | plaintext | markdown→plaintext + truncate 1000 chars | browser-extension | Short content, no code blocks |

## 5. Data Models

### Platform (enhanced)

```typescript
// Existing fields: id, name, type, status
// New fields:
{
  constraints: {           // JSON column — synced from adapter, user-overridable
    titleMaxChars: number,
    summaryMaxChars: number,
    contentMaxChars: number | null,
    coverWidth: number,
    coverHeight: number,
    coverRequired: boolean,
    outputFormat: string,
    allowExternalLinks: boolean,
    maxImages: number | null
  },
  publish_method: 'server-api' | 'browser-extension' | 'local',
  api_config: object | null  // JSON — encrypted, only for server-api platforms
}
```

### PlatformAccount (unified — replaces WechatAccount)

```typescript
{
  id: number,
  platform_id: number,     // → Platform
  label: string,           // "我的公众号"
  auth_type: 'api_credentials' | 'browser_session' | 'none',
  credentials: string,     // encrypted JSON
  session_key: string,     // extension session identifier
  auth_status: 'authorized' | 'expired' | 'unauthenticated',
  last_auth_at: Date,
  status: 'enabled' | 'disabled',
  platform_config: object  // JSON: { author?, default_tags?, default_category? }
}
```

### PublishLog (cleaned up)

```typescript
{
  id: number,
  article_id: number,
  platform_id: number,       // → Platform (NOT nullable)
  account_id: number,        // → PlatformAccount
  status: 'pending' | 'publishing' | 'success' | 'failed',
  platform_url: string,
  external_id: string,       // generic: wechat appMsgId, zhihu draftId, etc.
  error_message: string,
  retry_count: number,
  published_at: Date
}
```

### ArticlePlatform (NEW — join table)

```typescript
{
  article_id: number,   // → Article
  platform_id: number   // → Platform
}
// Records which platforms were selected when the article was written
```

### Migration plan

1. Add new columns to `Platform`, `PlatformAccount`, `PublishLog`
2. Migrate `WechatAccount` data → `PlatformAccount` (auth_type='api_credentials')
3. Drop `WechatAccount` table, drop `draft_media_id` from `PublishLog`
4. Create `ArticlePlatform` join table

## 6. Backend Route Changes

### New routes

```
POST /api/publish/preview
  Body: { article_id, platform_ids[] }
  → For each platform: run preprocess(), return preview HTML/text + constraint violations

POST /api/publish/execute
  Body: { article_id, platform_id, account_id, options }
  → Routes to adapter.publishViaAPI() or adapter.createPublishTask()

POST /api/publish/batch
  Body: { article_id, targets: [{platform_id, account_id}...] }
  → Sequential publish to all targets, returns per-platform results

GET  /api/publish/pending
  → Extension polls this for pending browser-extension tasks

PUT  /api/publish/logs/:id
  → Extension reports publish result (existing endpoint, keep)

GET  /api/platforms/:id/accounts
  → List accounts for a given platform

POST /api/platforms/:id/accounts
PUT  /api/platforms/:id/accounts/:accountId
DELETE /api/platforms/:id/accounts/:accountId
  → CRUD for platform accounts
```

### Removed routes

```
/api/wechat/* — all wechat-specific endpoints removed
  /api/wechat/accounts → migrated to /api/platforms/wechat_account_type/accounts
  /api/wechat/publish  → migrated to /api/publish/execute (routes via weixin adapter)
```

### Removed files

```
backend/src/routes/wechat.ts
backend/src/models/WechatAccount.ts
backend/src/utils/wechat-api.ts      → migrated to platforms/weixin/wechat-api.ts
backend/src/utils/wechat-converter.ts → migrated to platforms/weixin/converter.ts
```

## 7. Adapter Directory Structure

```
backend/src/platforms/
├── registry.ts                    # Adapter registry (Map<id, adapter>)
├── types.ts                       # PlatformAdapter interface
├── publish-engine.ts              # Routes publish to correct adapter
│
├── weixin/                        # Server-API platform
│   ├── adapter.ts                 # implements PlatformAdapter
│   ├── converter.ts               # Markdown → WeChat HTML
│   ├── wechat-api.ts              # access_token, material upload, draft create
│   └── constraints.ts             # { title:64, summary:120, cover:{900,383,required} }
│
├── zhihu/                         # Extension platform
│   ├── adapter.ts                 # constraints + createPublishTask only
│   ├── converter.ts               # Markdown → HTML → Draft.js format
│   └── constraints.ts
│
├── xiaohongshu/                   # Extension platform
│   ├── adapter.ts
│   ├── converter.ts               # Markdown → plaintext, truncate 1000 chars
│   └── constraints.ts             # { title:20, content:1000, images:9 }
│
├── wordpress/                     # Server-API platform
│   ├── adapter.ts
│   ├── xmlrpc-client.ts
│   └── constraints.ts
│
├── juejin/                        # Extension platform (constraints only)
│   ├── adapter.ts
│   └── constraints.ts
│
├── csdn/
│   ├── adapter.ts
│   └── constraints.ts
│
├── ... (all other platforms)
│
└── zip-download/                  # Local platform
    ├── adapter.ts
    └── constraints.ts
```

## 8. Content Transformation Pipeline

Each platform runs an independent transformation pipeline when publishing:

```
                  article.content (Markdown)
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
     [WeChat]          [Zhihu]        [Xiaohongshu]
          │                │                │
    markdown→HTML     markdown→HTML     markdown→text
    CSS inline        table→Draft.js    truncate 1000
    strip ext links   figure wrap       strip tables
    LaTeX→image       strip styles      strip lists
    upload images      upload to OSS    upload images
          │                │                │
          ▼                ▼                ▼
      WeChat HTML      Zhihu HTML       Xiaohongshu text
```

Pipelines run independently — a failure in one does not affect others.

## 9. Frontend Changes

### 9.1 StepTopic — Platform Selector (NEW)

Add a multi-select platform grid to the topic step. User selects target platforms before writing. The selection is stored in wizard store and sent to the backend with the article.

Selected platforms display constraint hints inline:
- WeChat: 封面900×383必需, 标题≤64字, 禁外链
- Zhihu: 封面可选, 支持标签
- Xiaohongshu: 正文≤1000字, 标题≤20字

### 9.2 StepWrite/StepFinish — Platform-Aware Writing

- Cover generation: if multiple platforms selected with different cover sizes, generate at the **maximum required** dimensions
- Toolbar hints: show constraint warnings when content exceeds selected platform limits
- Remove all WeChat-specific UI text ("公众号封面图" → "文章封面图")

### 9.3 ArticleDetail — Multi-Platform Publish Panel (REFACTORED)

Replace the single "发布到微信" button with a platform card grid. Each selected platform gets a card showing:
- Account selector dropdown
- Cover preview + regenerate button
- Summary/description input (with char counter)
- Per-platform publish button
- Status indicator (draft/success/failed)

Plus a "一键全发" (publish all) button that sequentiallly publishes to all selected platforms.

### 9.4 New Views

- `/platforms/:id/accounts` — Manage platform accounts (CRUD)
- Replace current `/wechat-accounts` with the generic account management

## 10. Chrome Extension (Future)

The extension is a dependency for 17 of 22 platforms. Design outline:

```
chrome-extension/
├── background/
│   ├── auth-manager.ts         # Manage browser login sessions
│   ├── publish-daemon.ts       # Poll GET /api/publish/pending
│   ├── platform-adapters/      # 22 extension-side DOM publishers
│   │   ├── zhihu.ts
│   │   ├── juejin.ts
│   │   ├── csdn.ts
│   │   └── ...
│   └── image-uploader.ts
├── content-scripts/
│   └── app-bridge.ts           # postMessage bridge (existing)
└── rules/
    └── declarativeNetRequest rules per platform
```

**Extension-backend state machine**:
```
pending → (extension polls & picks up) → publishing → (extension reports) → success/failed
```

The extension is NOT in scope for the current implementation phase. The architecture supports it via `createPublishTask()` + `PUT /publish/logs/:id`.

## 11. Implementation Phases

### Phase 1: Foundation (backend adapter system)
1. Define `PlatformAdapter` interface + registry
2. Implement `WeixinAdapter` (migrate existing code from wechat.ts)
3. Create unified `publish-engine.ts`
4. Database schema migration (Platform, PlatformAccount, PublishLog, ArticlePlatform)
5. New API routes (`/api/publish/*`, `/api/platforms/:id/accounts`)

### Phase 2: Clean WeChat bias from frontend
1. Remove WeChat-specific text from StepWrite, StepFinish
2. Add platform selector to StepTopic
3. Add constraint hints to wizard
4. Refactor ArticleDetail → multi-platform publish panel
5. Generic platform account management view

### Phase 3: Implement remaining adapters
1. WordPress + MetaWeblog/Typecho (server-api, XML-RPC)
2. ZIP download adapter
3. Extension-platform adapters (constraints + createPublishTask — 17 platforms)

### Phase 4: Content conversion pipeline
1. Per-platform preprocessors (converter modules)
2. Preview endpoint (`/api/publish/preview`)
3. Batch publish endpoint (`/api/publish/batch`)

### Phase 5: Chrome extension (out of current scope)
1. auth-manager + publish-daemon
2. 17 DOM-based platform publishers
3. declarativeNetRequest rules

## 12. Design Decisions

1. **Adapter pattern over config-driven**: Many platforms (WeChat access_token flow, Juejin ImageX AWS4 signing, Douban Draft.js conversion) have complex logic that cannot be expressed as JSON config. Adapters give full code control.

2. **Server-side converters**: Content transformation (Markdown→platform format) happens server-side, not in the extension. The extension only handles DOM-based publishing.

3. **Maximum-denominator cover**: When multiple platforms selected, generate the largest required cover. Individual platforms can regenerate their own later.

4. **Per-platform publish cards**: Each platform gets its own card in ArticleDetail, rather than a unified publish form. This accommodates wildly different platform requirements.

5. **Unified PlatformAccount model**: WechatAccount is merged into PlatformAccount with an `auth_type` discriminator. Cleans up the polymorphic `account_id` on PublishLog.

6. **ArticlePlatform join table**: Records which platforms an article was written for, enabling constraint checking at write time and filtering at publish time.
