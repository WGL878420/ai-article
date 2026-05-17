# Platform-Agnostic Publishing — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Decouple article generation from WeChat, add platform adapter architecture, enable multi-platform publishing from the UI.

**Architecture:** Backend implements a `PlatformAdapter` interface with 22 adapters. Each adapter encapsulates constraints, format conversion, and publishing logic. Frontend adds a platform selector to the write wizard (StepTopic) and replaces the single "发布到微信" button with a per-platform publish panel in ArticleDetail.

**Tech Stack:** Koa 2 + Sequelize + SQLite (backend), Vue 3 + Pinia + Tailwind CSS v4 + TypeScript (frontend)

---

## File Structure Map

### Backend — New Files

```
backend/src/platforms/
├── types.ts                      # PlatformAdapter interface + types
├── registry.ts                   # Adapter registry (Map<string, PlatformAdapter>)
├── publish-engine.ts             # Routes publish to correct adapter
├── weixin/
│   ├── adapter.ts                # WeixinAdapter (server-api)
│   ├── converter.ts              # Migrated from services/wechat-converter.ts
│   ├── wechat-api.ts             # Migrated from services/wechat-api.ts
│   └── constraints.ts            # WeChat-specific limits
├── wordpress/
│   ├── adapter.ts                # WordPress XML-RPC adapter (server-api)
│   ├── xmlrpc-client.ts          # XML-RPC client
│   └── constraints.ts
├── zip-download/
│   ├── adapter.ts                # ZIP download adapter (local)
│   └── constraints.ts
└── zhihu/
    ├── adapter.ts                # Extension platform (constraints + task only)
    └── constraints.ts
```

### Backend — Modified Files

```
backend/src/models/Platform.ts        # Add constraints, publish_method, api_config
backend/src/models/PlatformAccount.ts  # Add auth_type, credentials, platform_config
backend/src/models/PublishLog.ts       # Rename draft_media_id → external_id, make platform_id NOT NULL
backend/src/models/ArticlePlatform.ts  # NEW join table
backend/src/models/index.ts            # Update associations (WechatAccount→PlatformAccount)
backend/src/models/WechatAccount.ts    # MARK DEPRECATED (data migrates to PlatformAccount)
backend/src/routes/publish.ts          # Add /preview, /execute, /batch endpoints
backend/src/routes/platforms.ts        # Add nested /accounts routes
backend/src/routes/wechat.ts           # REMOVE (logic moves to platforms/weixin/)
backend/src/index.ts                   # Remove wechat route, import platform adapters
backend/src/config/database.ts         # Add alter:true for migration (temporary)
```

### Backend — Seed File

```
backend/src/config/seed.ts            # Seed 22 platforms into Platform table
```

### Frontend — New Files

```
frontend/src/components/publish/
├── PlatformCard.vue                   # Single platform publish card
├── PublishPanel.vue                   # Multi-platform publish panel (hosts cards)
└── PlatformSelector.vue               # Platform multi-select grid for StepTopic

frontend/src/views/PlatformAccountManage.vue  # Generic account management (replaces WechatAccountManage)

frontend/src/stores/publish.ts         # Publish state store
```

### Frontend — Modified Files

```
frontend/src/types/index.ts            # Add platform selector types, remove WechatAccount
frontend/src/stores/wizard.ts          # Add selectedPlatforms, platform constraints
frontend/src/components/wizard/StepTopic.vue   # Add PlatformSelector
frontend/src/components/wizard/StepWrite.vue   # Platform-aware cover prompt
frontend/src/components/wizard/StepFinish.vue  # Remove wechat text
frontend/src/views/ArticleDetail.vue            # Replace publish dialog → PublishPanel
frontend/src/views/PlatformManage.vue           # Link to generic accounts
frontend/src/views/WechatAccountManage.vue      # REMOVE
frontend/src/router/index.ts                    # Update routes
```

---

## Phase 1: Backend Adapter Foundation

### Task 1: Define PlatformAdapter types

**Files:**
- Create: `backend/src/platforms/types.ts`

- [ ] **Step 1: Write the types file**

```typescript
// backend/src/platforms/types.ts

export type Capability = 'article' | 'draft' | 'image_upload' | 'tags' | 'cover' | 'categories';
export type PublishMethod = 'server-api' | 'browser-extension' | 'local';
export type OutputFormat = 'html' | 'markdown' | 'lake' | 'draftjs' | 'custom' | 'plaintext';

export interface PlatformConstraints {
  outputFormat: OutputFormat;
  title: { maxChars: number };
  summary: { maxChars: number };
  content: { maxChars: number | null };
  cover: { required: boolean; width: number; height: number };
  links: { allowExternal: boolean; keepDomains: string[] };
  images: { maxCount: number | null };
}

export interface PreprocessOptions {
  noImages?: boolean;
  noLinks?: boolean;
}

export interface ArticleData {
  id: number;
  title: string;
  content: string;       // markdown
  summary: string;
  cover_image: string;
  tags: string;
}

export interface AccountData {
  id: number;
  platform_id: number;
  label: string;
  auth_type: string;
  credentials: string;   // encrypted JSON
  session_key: string;
  platform_config: Record<string, any>;
}

export interface PublishOptions {
  draftOnly?: boolean;
  [key: string]: any;
}

export interface PublishResult {
  success: boolean;
  postId?: string;
  postUrl?: string;
  draftOnly: boolean;
  error?: string;
}

export interface PublishTask {
  articleId: number;
  platformId: number;
  accountId: number;
  content: string;
  title: string;
  options: PublishOptions;
}

export interface PlatformAdapter {
  id: string;
  name: string;
  icon: string;
  homepage: string;
  capabilities: Capability[];
  constraints: PlatformConstraints;
  publishMethod: PublishMethod;

  preprocess(markdown: string, options?: PreprocessOptions): string;
  publishViaAPI?(article: ArticleData, account: AccountData, options?: PublishOptions): Promise<PublishResult>;
  createPublishTask?(article: ArticleData, account: AccountData): Promise<PublishTask>;
  exportLocally?(article: ArticleData): Promise<{ buffer: Buffer; filename: string }>;
  uploadImage(imageUrl: string): Promise<{ url: string }>;
  skipImageDomains: string[];
}
```

- [ ] **Step 2: Verify file compiles**

```bash
cd backend && npx tsc --noEmit src/platforms/types.ts
```

Expected: no type errors.

### Task 2: Build adapter registry

**Files:**
- Create: `backend/src/platforms/registry.ts`

- [ ] **Step 1: Write the registry**

```typescript
// backend/src/platforms/registry.ts
import { PlatformAdapter } from './types'

const adapters = new Map<string, PlatformAdapter>()

export function registerAdapter(adapter: PlatformAdapter): void {
  if (adapters.has(adapter.id)) {
    throw new Error(`Platform adapter "${adapter.id}" already registered`)
  }
  adapters.set(adapter.id, adapter)
}

export function getAdapter(id: string): PlatformAdapter | undefined {
  return adapters.get(id)
}

export function getAdapterOrThrow(id: string): PlatformAdapter {
  const adapter = adapters.get(id)
  if (!adapter) throw new Error(`Unknown platform: "${id}"`)
  return adapter
}

export function getAllAdapters(): PlatformAdapter[] {
  return Array.from(adapters.values())
}

export function getAdaptersByMethod(method: string): PlatformAdapter[] {
  return getAllAdapters().filter(a => a.publishMethod === method)
}

export function getAdapterIds(): string[] {
  return Array.from(adapters.keys())
}
```

- [ ] **Step 2: Verify file compiles**

```bash
cd backend && npx tsc --noEmit src/platforms/registry.ts
```

Expected: no type errors.

### Task 3: Create Weixin adapter (migrate from wechat services)

**Files:**
- Create: `backend/src/platforms/weixin/constraints.ts`
- Create: `backend/src/platforms/weixin/adapter.ts`

- [ ] **Step 1: Write constraints file**

```typescript
// backend/src/platforms/weixin/constraints.ts
import { PlatformConstraints } from '../types'

export const weixinConstraints: PlatformConstraints = {
  outputFormat: 'html',
  title: { maxChars: 64 },
  summary: { maxChars: 120 },
  content: { maxChars: null },
  cover: { required: true, width: 900, height: 383 },
  links: { allowExternal: false, keepDomains: ['mp.weixin.qq.com', 'weixin.qq.com'] },
  images: { maxCount: null },
}
```

- [ ] **Step 2: Read the existing wechat-api.ts and wechat-converter.ts**

Read these files to understand current function signatures:
- `backend/src/services/wechat-api.ts`
- `backend/src/services/wechat-converter.ts`

- [ ] **Step 3: Write the Weixin adapter**

```typescript
// backend/src/platforms/weixin/adapter.ts
import { PlatformAdapter, ArticleData, AccountData, PublishOptions, PublishResult } from '../types'
import { weixinConstraints } from './constraints'
import { convertMarkdownToWechatHtml } from './converter'
import { publishToWechatDraft } from './wechat-api'

export class WeixinAdapter implements PlatformAdapter {
  id = 'weixin'
  name = '微信公众号'
  icon = 'https://mp.weixin.qq.com/favicon.ico'
  homepage = 'https://mp.weixin.qq.com'
  capabilities = ['article', 'draft', 'image_upload', 'cover'] as const
  constraints = weixinConstraints
  publishMethod = 'server-api' as const
  skipImageDomains = ['mmbiz.qpic.cn', 'mmbiz.qlogo.cn']

  preprocess(markdown: string): string {
    return convertMarkdownToWechatHtml(markdown)
  }

  async publishViaAPI(article: ArticleData, account: AccountData, options?: PublishOptions): Promise<PublishResult> {
    return publishToWechatDraft(article, account, options)
  }

  async uploadImage(imageUrl: string): Promise<{ url: string }> {
    // WeChat image upload is handled during publish, not separately
    return { url: imageUrl }
  }
}

export const weixinAdapter = new WeixinAdapter()
```

- [ ] **Step 4: Migrate converter from services/wechat-converter.ts**

Copy the content of `backend/src/services/wechat-converter.ts` into `backend/src/platforms/weixin/converter.ts`.
Update imports to pull from the new location. Rename the main export to `convertMarkdownToWechatHtml`.

- [ ] **Step 5: Migrate API client from services/wechat-api.ts**

Copy the content of `backend/src/services/wechat-api.ts` into `backend/src/platforms/weixin/wechat-api.ts`.
Update imports. Rename the publish function to `publishToWechatDraft`. Change the signature to:

```typescript
export async function publishToWechatDraft(
  article: ArticleData,
  account: AccountData,
  options?: PublishOptions
): Promise<PublishResult>
```

Parse account credentials from `account.credentials` (JSON: `{ appid, secret }`) and author from `account.platform_config?.author`.

- [ ] **Step 6: Verify adapter compiles**

```bash
cd backend && npx tsc --noEmit
```

Expected: no type errors (may have some due to other unmodified files — that's OK for now).

### Task 4: Create extension-platform stub adapters (zhihu as example)

**Files:**
- Create: `backend/src/platforms/zhihu/constraints.ts`
- Create: `backend/src/platforms/zhihu/adapter.ts`

- [ ] **Step 1: Write Zhihu constraints**

```typescript
// backend/src/platforms/zhihu/constraints.ts
import { PlatformConstraints } from '../types'

export const zhihuConstraints: PlatformConstraints = {
  outputFormat: 'html',
  title: { maxChars: 0 },
  summary: { maxChars: 0 },
  content: { maxChars: null },
  cover: { required: false, width: 0, height: 0 },
  links: { allowExternal: true, keepDomains: [] },
  images: { maxCount: null },
}
```

Note: `maxChars: 0` means "no limit". Use `maxChars > 0` to check in constraint validation.

- [ ] **Step 2: Write Zhihu adapter (stub)**

```typescript
// backend/src/platforms/zhihu/adapter.ts
import { PlatformAdapter, ArticleData, AccountData, PublishTask } from '../types'
import { zhihuConstraints } from './constraints'

export class ZhihuAdapter implements PlatformAdapter {
  id = 'zhihu'
  name = '知乎'
  icon = 'https://static.zhihu.com/static/favicon.ico'
  homepage = 'https://www.zhihu.com'
  capabilities = ['article', 'draft', 'image_upload', 'tags', 'cover']
  constraints = zhihuConstraints
  publishMethod = 'browser-extension' as const
  skipImageDomains = ['zhimg.com', 'pic1.zhimg.com', 'pic2.zhimg.com', 'pic3.zhimg.com', 'pic4.zhimg.com']

  preprocess(markdown: string): string {
    // Browser-extension platforms return markdown as-is — conversion happens in extension
    return markdown
  }

  createPublishTask(article: ArticleData, account: AccountData): PublishTask {
    return {
      articleId: article.id,
      platformId: 0, // filled by publish-engine based on platform type lookup
      accountId: account.id,
      content: article.content,
      title: article.title,
      options: { draftOnly: true },
    }
  }

  async uploadImage(imageUrl: string): Promise<{ url: string }> {
    return { url: imageUrl }
  }
}

export const zhihuAdapter = new ZhihuAdapter()
```

### Task 5: Create WordPress adapter (server-api)

**Files:**
- Create: `backend/src/platforms/wordpress/constraints.ts`
- Create: `backend/src/platforms/wordpress/adapter.ts`
- Create: `backend/src/platforms/wordpress/xmlrpc-client.ts`

- [ ] **Step 1: Write WordPress constraints**

```typescript
// backend/src/platforms/wordpress/constraints.ts
import { PlatformConstraints } from '../types'

export const wordpressConstraints: PlatformConstraints = {
  outputFormat: 'markdown',
  title: { maxChars: 0 },
  summary: { maxChars: 0 },
  content: { maxChars: null },
  cover: { required: false, width: 0, height: 0 },
  links: { allowExternal: true, keepDomains: [] },
  images: { maxCount: null },
}
```

- [ ] **Step 2: Write XML-RPC client**

```typescript
// backend/src/platforms/wordpress/xmlrpc-client.ts
interface WordPressConfig {
  url: string
  username: string
  password: string
}

export async function wpNewPost(config: WordPressConfig, post: {
  title: string
  content: string
  status: 'draft' | 'publish'
}): Promise<{ postId: string; postUrl: string }> {
  const xml = `<?xml version="1.0"?>
<methodCall>
  <methodName>wp.newPost</methodName>
  <params>
    <param><value><int>0</int></value></param>
    <param><value><string>${escapeXml(config.username)}</string></value></param>
    <param><value><string>${escapeXml(config.password)}</string></value></param>
    <param><value><struct>
      <member><name>post_title</name><value><string>${escapeXml(post.title)}</string></value></member>
      <member><name>post_content</name><value><string>${escapeXml(post.content)}</string></value></member>
      <member><name>post_status</name><value><string>${post.status}</string></value></member>
      <member><name>post_type</name><value><string>post</string></value></member>
    </struct></value></param>
  </params>
</methodCall>`

  const endpoint = config.url.replace(/\/$/, '') + '/xmlrpc.php'
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/xml' },
    body: xml,
  })

  if (!response.ok) throw new Error(`WordPress XML-RPC failed: ${response.status}`)

  const text = await response.text()
  const idMatch = text.match(/<string>(\d+)<\/string>/)
  if (!idMatch) throw new Error('Failed to parse WordPress post ID')

  const postId = idMatch[1]
  const postUrl = `${config.url.replace(/\/$/, '')}/?p=${postId}`

  return { postId, postUrl }
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
```

- [ ] **Step 3: Write WordPress adapter**

```typescript
// backend/src/platforms/wordpress/adapter.ts
import { PlatformAdapter, ArticleData, AccountData, PublishOptions, PublishResult } from '../types'
import { wordpressConstraints } from './constraints'
import { wpNewPost } from './xmlrpc-client'

export class WordPressAdapter implements PlatformAdapter {
  id = 'wordpress'
  name = 'WordPress'
  icon = ''
  homepage = ''
  capabilities = ['article', 'draft', 'categories', 'tags']
  constraints = wordpressConstraints
  publishMethod = 'server-api' as const
  skipImageDomains: string[] = []

  preprocess(markdown: string): string {
    return markdown
  }

  async publishViaAPI(article: ArticleData, account: AccountData, options?: PublishOptions): Promise<PublishResult> {
    try {
      const creds = JSON.parse(account.credentials)
      const { postId, postUrl } = await wpNewPost(
        { url: creds.url, username: creds.username, password: creds.password },
        {
          title: article.title,
          content: article.content,
          status: options?.draftOnly !== false ? 'draft' : 'publish',
        }
      )
      return {
        success: true,
        postId,
        postUrl,
        draftOnly: options?.draftOnly !== false,
      }
    } catch (e: any) {
      return { success: false, error: e.message, draftOnly: true }
    }
  }

  async uploadImage(imageUrl: string): Promise<{ url: string }> {
    return { url: imageUrl }
  }
}

export const wordpressAdapter = new WordPressAdapter()
```

### Task 6: Create ZIP download adapter (local)

**Files:**
- Create: `backend/src/platforms/zip-download/constraints.ts`
- Create: `backend/src/platforms/zip-download/adapter.ts`

- [ ] **Step 1: Write ZIP constraints**

```typescript
// backend/src/platforms/zip-download/constraints.ts
import { PlatformConstraints } from '../types'

export const zipConstraints: PlatformConstraints = {
  outputFormat: 'markdown',
  title: { maxChars: 0 },
  summary: { maxChars: 0 },
  content: { maxChars: null },
  cover: { required: false, width: 0, height: 0 },
  links: { allowExternal: true, keepDomains: [] },
  images: { maxCount: null },
}
```

- [ ] **Step 2: Write ZIP adapter**

```typescript
// backend/src/platforms/zip-download/adapter.ts
import { PlatformAdapter, ArticleData } from '../types'
import { zipConstraints } from './constraints'
import * as JSZip from 'jszip'

export class ZipAdapter implements PlatformAdapter {
  id = 'zip-download'
  name = 'Markdown 压缩包'
  icon = ''
  homepage = ''
  capabilities = ['article']
  constraints = zipConstraints
  publishMethod = 'local' as const
  skipImageDomains: string[] = []

  preprocess(markdown: string): string {
    return markdown
  }

  async exportLocally(article: ArticleData): Promise<{ buffer: Buffer; filename: string }> {
    const zip = new JSZip()
    const titleHeading = article.content.startsWith('# ')
      ? article.content
      : `# ${article.title}\n\n${article.content}`
    zip.file('article.md', titleHeading)

    const safeName = article.title
      .replace(/[<>:"/\\|?*]/g, '_')
      .replace(/[\x00-\x1f]/g, '')
      .replace(/\.+$/, '')
      .substring(0, 200) || 'article'

    const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
    return { buffer, filename: `${safeName}.zip` }
  }

  async uploadImage(imageUrl: string): Promise<{ url: string }> {
    return { url: imageUrl }
  }
}

export const zipAdapter = new ZipAdapter()
```

Note: Install `jszip` and `@types/jszip` if not already in the project.

### Task 7: Register all adapters in entry point

**Files:**
- Modify: `backend/src/index.ts` (add adapter registration)

- [ ] **Step 1: Add adapter imports and registration**

In `backend/src/index.ts`, add after the model imports:

```typescript
// Platform adapters
import { registerAdapter } from './platforms/registry'
import { weixinAdapter } from './platforms/weixin/adapter'
import { zhihuAdapter } from './platforms/zhihu/adapter'
import { wordpressAdapter } from './platforms/wordpress/adapter'
import { zipAdapter } from './platforms/zip-download/adapter'

// Register adapters
registerAdapter(weixinAdapter)
registerAdapter(zhihuAdapter)
registerAdapter(wordpressAdapter)
registerAdapter(zipAdapter)
console.log('[Adapters] Registered:', weixinAdapter.name, zhihuAdapter.name, wordpressAdapter.name, zipAdapter.name)
```

### Task 8: Build publish engine

**Files:**
- Create: `backend/src/platforms/publish-engine.ts`

- [ ] **Step 1: Write the publish engine**

```typescript
// backend/src/platforms/publish-engine.ts
import { getAdapterOrThrow } from './registry'
import { ArticleData, AccountData, PublishOptions, PublishResult } from './types'

export async function executePublish(
  platformId: string,
  article: ArticleData,
  account: AccountData,
  options?: PublishOptions
): Promise<PublishResult> {
  const adapter = getAdapterOrThrow(platformId)

  if (adapter.publishMethod === 'local') {
    throw new Error('Local platforms use exportLocally() instead of executePublish()')
  }

  if (adapter.publishMethod === 'server-api' && adapter.publishViaAPI) {
    return adapter.publishViaAPI(article, account, options)
  }

  if (adapter.publishMethod === 'browser-extension' && adapter.createPublishTask) {
    const task = adapter.createPublishTask(article, account)
    // The task is saved as a PublishLog with status='pending'
    // Extension picks it up via GET /api/publish/pending
    return {
      success: true,
      postId: undefined,
      postUrl: undefined,
      draftOnly: true,
    }
  }

  throw new Error(`Platform "${platformId}" has no executable publish method`)
}

export async function preprocessForPlatform(
  platformId: string,
  markdown: string
): Promise<{ content: string; constraintViolations: string[] }> {
  const adapter = getAdapterOrThrow(platformId)
  const content = adapter.preprocess(markdown)
  const violations: string[] = []

  const { constraints } = adapter
  if (constraints.title.maxChars > 0) {
    // title check happens in route handler
  }
  if (constraints.content.maxChars && markdown.length > constraints.content.maxChars) {
    violations.push(`正文超出字数限制: ${markdown.length}/${constraints.content.maxChars}`)
  }

  return { content, constraintViolations: violations }
}
```

### Task 9: Add `alter: true` to database sync for migration

**Files:**
- Modify: `backend/src/config/database.ts`

- [ ] **Step 1: Enable alter mode temporarily**

Change the sync line in `backend/src/index.ts` (around line 175):

```typescript
// Before:
await sequelize.sync()

// After (temporary — for this migration only):
await sequelize.sync({ alter: true })
```

Warning comment: `// TODO: remove alter:true after migration, add proper migration system`

### Task 10: Update Platform model with new fields

**Files:**
- Modify: `backend/src/models/Platform.ts`

- [ ] **Step 1: Read current Platform model**

Read `backend/src/models/Platform.ts`.

- [ ] **Step 2: Add new fields**

Add to the model definition:

```typescript
const Platform = sequelize.define('Platform', {
  // ... existing fields (id, name, type, auth_status, auth_info, status, last_auth_at)
  
  // NEW fields:
  constraints: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const raw = this.getDataValue('constraints')
      return raw ? JSON.parse(raw) : null
    },
    set(value: object | null) {
      this.setDataValue('constraints', value ? JSON.stringify(value) : null)
    },
  },
  publish_method: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'browser-extension',
  },
  api_config: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const raw = this.getDataValue('api_config')
      return raw ? JSON.parse(raw) : null
    },
    set(value: object | null) {
      this.setDataValue('api_config', value ? JSON.stringify(value) : null)
    },
  },
})
```

### Task 11: Update PlatformAccount model for unified accounts

**Files:**
- Modify: `backend/src/models/PlatformAccount.ts`

- [ ] **Step 1: Read current PlatformAccount model**

Read `backend/src/models/PlatformAccount.ts`.

- [ ] **Step 2: Add new fields**

Add to the model definition:

```typescript
auth_type: {
  type: DataTypes.STRING(20),
  allowNull: false,
  defaultValue: 'browser_session',
},
credentials: {
  type: DataTypes.TEXT,
  allowNull: true,
},
platform_config: {
  type: DataTypes.TEXT,
  allowNull: true,
  get() {
    const raw = this.getDataValue('platform_config')
    return raw ? JSON.parse(raw) : null
  },
  set(value: object | null) {
    this.setDataValue('platform_config', value ? JSON.stringify(value) : null)
  },
},
```

### Task 12: Update PublishLog model

**Files:**
- Modify: `backend/src/models/PublishLog.ts`

- [ ] **Step 1: Replace draft_media_id with external_id**

```typescript
// Remove:
draft_media_id: { type: DataTypes.STRING(100), allowNull: true },

// Add:
external_id: { type: DataTypes.STRING(200), allowNull: true },
```

- [ ] **Step 2: Make platform_id NOT NULL**

Change `platform_id` from `allowNull: true` to `allowNull: false`.

### Task 13: Create ArticlePlatform join table

**Files:**
- Create: `backend/src/models/ArticlePlatform.ts`

- [ ] **Step 1: Write the join model**

```typescript
// backend/src/models/ArticlePlatform.ts
import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database'

export const ArticlePlatform = sequelize.define('ArticlePlatform', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  article_id: { type: DataTypes.INTEGER, allowNull: false },
  platform_id: { type: DataTypes.INTEGER, allowNull: false },
}, {
  tableName: 'article_platforms',
  timestamps: false,
})
```

- [ ] **Step 2: Import the model in index.ts**

Add to `backend/src/index.ts` after other model imports:

```typescript
import './models/ArticlePlatform'
```

### Task 14: Update model associations

**Files:**
- Modify: `backend/src/models/index.ts`

- [ ] **Step 1: Update imports and associations**

Replace the WechatAccount import and association. Remove:

```typescript
import { WechatAccount } from './WechatAccount'
// ... 
PublishLog.belongsTo(WechatAccount, { foreignKey: 'account_id', as: 'wechat_account' })
WechatAccount.hasMany(PublishLog, { foreignKey: 'account_id' })
```

Replace with a unified `PublishLog.belongsTo(PlatformAccount)` and drop the polymorphic `account_id` usage. Since `PublishLog` already has `belongsTo(PlatformAccount, { foreignKey: 'account_id', as: 'account' })`, the current code works — just remove the WechatAccount association.

Also add:

```typescript
import { ArticlePlatform } from './ArticlePlatform'
import { Article } from './Article'
import { Platform } from './Platform'

ArticlePlatform.belongsTo(Article, { foreignKey: 'article_id' })
ArticlePlatform.belongsTo(Platform, { foreignKey: 'platform_id' })
Article.hasMany(ArticlePlatform, { foreignKey: 'article_id' })
Platform.hasMany(ArticlePlatform, { foreignKey: 'platform_id' })
```

### Task 15: Migrate WechatAccount data to PlatformAccount

**Files:**
- Create: `backend/src/config/migrate-wechat.ts` (one-time migration script)

- [ ] **Step 1: Write migration script**

```typescript
// backend/src/config/migrate-wechat.ts
import { sequelize } from './database'

async function migrateWechatAccounts() {
  await sequelize.authenticate()
  
  // Find the weixin platform id
  const [platform] = await sequelize.query(
    `SELECT id FROM Platforms WHERE type = 'weixin' LIMIT 1`
  ) as any[]
  
  if (!platform || !platform.length) {
    console.log('No weixin platform found, skipping migration')
    process.exit(0)
  }
  const platformId = platform[0].id

  // Copy WechatAccounts → PlatformAccounts
  const [wechatAccounts] = await sequelize.query(
    `SELECT id, name, appid, secret, author, status FROM WechatAccounts`
  ) as any[]

  if (!wechatAccounts || !wechatAccounts.length) {
    console.log('No WechatAccounts to migrate')
    process.exit(0)
  }

  for (const wa of wechatAccounts) {
    const credentials = JSON.stringify({ appid: wa.appid, secret: wa.secret })
    const platformConfig = JSON.stringify({ author: wa.author })

    await sequelize.query(
      `INSERT INTO PlatformAccounts (platform_id, label, auth_type, credentials, platform_config, auth_status, status, created_at, updated_at)
       VALUES (?, ?, 'api_credentials', ?, ?, 'authorized', ?, datetime('now'), datetime('now'))`,
      { replacements: [platformId, wa.name, credentials, platformConfig, wa.status] }
    )
  }

  console.log(`Migrated ${wechatAccounts.length} WechatAccounts to PlatformAccounts`)
  process.exit(0)
}

migrateWechatAccounts().catch(err => {
  console.error('Migration failed:', err)
  process.exit(1)
})
```

Run with: `cd backend && npx ts-node src/config/migrate-wechat.ts`

### Task 16: Seed 22 platforms into Platform table

**Files:**
- Create: `backend/src/config/seed-platforms.ts`

- [ ] **Step 1: Write seed script**

```typescript
// backend/src/config/seed-platforms.ts
import { sequelize } from './database'

const platforms = [
  { type: 'weixin',            name: '微信公众号',         publish_method: 'server-api' },
  { type: 'zhihu',             name: '知乎',               publish_method: 'browser-extension' },
  { type: 'juejin',            name: '掘金',               publish_method: 'browser-extension' },
  { type: 'csdn',              name: 'CSDN',               publish_method: 'browser-extension' },
  { type: 'baijiahao',         name: '百家号',             publish_method: 'browser-extension' },
  { type: 'bilibili',          name: '哔哩哔哩',           publish_method: 'browser-extension' },
  { type: 'weibo',             name: '微博',               publish_method: 'browser-extension' },
  { type: 'segmentfault',      name: '思否',               publish_method: 'browser-extension' },
  { type: 'oschina',           name: '开源中国',           publish_method: 'browser-extension' },
  { type: 'yuque',             name: '语雀',               publish_method: 'browser-extension' },
  { type: 'cnblogs',           name: '博客园',             publish_method: 'browser-extension' },
  { type: 'woshipm',           name: '人人都是产品经理',   publish_method: 'browser-extension' },
  { type: 'imooc',             name: '慕课手记',           publish_method: 'browser-extension' },
  { type: '51cto',             name: '51CTO',              publish_method: 'browser-extension' },
  { type: 'xueqiu',            name: '雪球',               publish_method: 'browser-extension' },
  { type: 'eastmoney',         name: '东方财富',           publish_method: 'browser-extension' },
  { type: 'douban',            name: '豆瓣',               publish_method: 'browser-extension' },
  { type: 'sohu',              name: '搜狐号',             publish_method: 'browser-extension' },
  { type: 'wordpress',         name: 'WordPress',          publish_method: 'server-api' },
  { type: 'metaweblog-typecho',name: 'MetaWeblog/Typecho', publish_method: 'server-api' },
  { type: 'zip-download',      name: 'Markdown压缩包下载', publish_method: 'local' },
  { type: 'xiaohongshu',       name: '小红书',             publish_method: 'browser-extension' },
]

async function seed() {
  await sequelize.authenticate()
  
  for (const p of platforms) {
    const [existing] = await sequelize.query(
      `SELECT id FROM Platforms WHERE type = ? LIMIT 1`,
      { replacements: [p.type] }
    ) as any[]
    
    if (!existing || !existing.length) {
      await sequelize.query(
        `INSERT INTO Platforms (type, name, publish_method, status, created_at, updated_at)
         VALUES (?, ?, ?, 'enabled', datetime('now'), datetime('now'))`,
        { replacements: [p.type, p.name, p.publish_method] }
      )
      console.log(`Seeded: ${p.name}`)
    } else {
      // Update existing
      await sequelize.query(
        `UPDATE Platforms SET publish_method = ?, name = ? WHERE type = ?`,
        { replacements: [p.publish_method, p.name, p.type] }
      )
      console.log(`Updated: ${p.name}`)
    }
  }
  
  console.log('Seed complete')
  process.exit(0)
}

seed().catch(err => {
  console.error('Seed failed:', err)
  process.exit(1)
})
```

### Task 17: Verify backend compiles and starts

- [ ] **Step 1: TypeScript compile check**

```bash
cd backend && npx tsc --noEmit
```

- [ ] **Step 2: Start the server**

```bash
cd backend && npm run dev
```

Expected: server starts, "Models synced" appears, "22 platforms seeded" appears, adapters registered.

- [ ] **Step 3: Remove alter: true**

After migration runs successfully, change back to `sequelize.sync()` without alter.

---

## Phase 2: Backend Route Refactoring

### Task 18: Add publish preview/execute/batch endpoints

**Files:**
- Modify: `backend/src/routes/publish.ts`

- [ ] **Step 1: Read current publish route**

Read `backend/src/routes/publish.ts`.

- [ ] **Step 2: Add new endpoints**

Add three new routes to the existing publish router:

```typescript
// POST /api/publish/preview — preview content for platforms
router.post('/preview', async (ctx: Context) => {
  const { article_id, platform_ids } = ctx.request.body as {
    article_id: number
    platform_ids: number[]
  }

  const article = await Article.findByPk(article_id)
  if (!article) { ctx.status = 404; ctx.body = { message: 'Article not found' }; return }

  const platforms = await Platform.findAll({ where: { id: platform_ids } })

  const previews = await Promise.all(platforms.map(async (p) => {
    try {
      const { content, constraintViolations } = await preprocessForPlatform(p.type, article.content)
      const constraints = p.get('constraints')
      const violations = [...constraintViolations]
      if (constraints?.title?.maxChars > 0 && article.title.length > constraints.title.maxChars) {
        violations.push(`标题超出字数限制: ${article.title.length}/${constraints.title.maxChars}`)
      }
      if (constraints?.summary?.maxChars > 0 && (article.summary || '').length > constraints.summary.maxChars) {
        violations.push(`摘要超出字数限制: ${(article.summary||'').length}/${constraints.summary.maxChars}`)
      }
      return {
        platform_id: p.id,
        platform_type: p.type,
        platform_name: p.name,
        content_preview: content.substring(0, 500),
        constraint_violations: violations,
        ok: violations.length === 0,
      }
    } catch (e: any) {
      return {
        platform_id: p.id,
        platform_type: p.type,
        platform_name: p.name,
        constraint_violations: [e.message],
        ok: false,
      }
    }
  }))

  ctx.body = { data: { previews } }
})

// POST /api/publish/execute — publish to a single platform
router.post('/execute', async (ctx: Context) => {
  const { article_id, platform_type, account_id } = ctx.request.body as {
    article_id: number
    platform_type: string
    account_id: number
  }

  const article = await Article.findByPk(article_id)
  if (!article) { ctx.status = 404; ctx.body = { message: 'Article not found' }; return }

  const account = await PlatformAccount.findByPk(account_id)
  if (!account) { ctx.status = 404; ctx.body = { message: 'Account not found' }; return }

  try {
    const result = await executePublish(platform_type, {
      id: article.id,
      title: article.title,
      content: article.content,
      summary: article.summary || '',
      cover_image: article.cover_image || '',
      tags: article.tags || '',
    }, {
      id: account.id,
      platform_id: account.platform_id,
      label: account.label,
      auth_type: account.auth_type,
      credentials: account.credentials,
      session_key: account.session_key,
      platform_config: account.platform_config,
    })

    // Create publish log
    const platform = await Platform.findOne({ where: { type: platform_type } })
    await PublishLog.create({
      article_id: article.id,
      platform_id: platform?.id,
      account_id: account.id,
      status: result.success ? 'success' : 'failed',
      external_id: result.postId || null,
      platform_url: result.postUrl || null,
      error_message: result.error || null,
      published_at: result.success ? new Date() : null,
    })

    // Mark article as published if any platform succeeded
    if (result.success) {
      article.status = 'published'
      await article.save()
    }

    ctx.body = { data: { result } }
  } catch (e: any) {
    ctx.status = 500
    ctx.body = { message: e.message }
  }
})

// POST /api/publish/batch — publish to multiple platforms
router.post('/batch', async (ctx: Context) => {
  const { article_id, targets } = ctx.request.body as {
    article_id: number
    targets: Array<{ platform_type: string; account_id: number }>
  }

  const results: Array<{ platform_type: string; success: boolean; postUrl?: string; error?: string }> = []

  for (const target of targets) {
    try {
      const article = await Article.findByPk(article_id)
      if (!article) continue

      const account = await PlatformAccount.findByPk(target.account_id)
      if (!account) { results.push({ platform_type: target.platform_type, success: false, error: 'Account not found' }); continue }

      const result = await executePublish(target.platform_type, {
        id: article.id, title: article.title, content: article.content,
        summary: article.summary || '', cover_image: article.cover_image || '', tags: article.tags || '',
      }, {
        id: account.id, platform_id: account.platform_id, label: account.label,
        auth_type: account.auth_type, credentials: account.credentials,
        session_key: account.session_key, platform_config: account.platform_config,
      })

      const platform = await Platform.findOne({ where: { type: target.platform_type } })
      await PublishLog.create({
        article_id: article.id,
        platform_id: platform?.id,
        account_id: account.id,
        status: result.success ? 'success' : 'failed',
        external_id: result.postId || null,
        platform_url: result.postUrl || null,
        error_message: result.error || null,
        published_at: result.success ? new Date() : null,
      })

      results.push({ platform_type: target.platform_type, success: result.success, postUrl: result.postUrl, error: result.error })
    } catch (e: any) {
      results.push({ platform_type: target.platform_type, success: false, error: e.message })
    }
  }

  // Check if any succeeded
  const anySuccess = results.some(r => r.success)
  if (anySuccess) {
    const article = await Article.findByPk(article_id)
    if (article) { article.status = 'published'; await article.save() }
  }

  ctx.body = { data: { results } }
})
```

Add the necessary imports at the top of the file:

```typescript
import { executePublish, preprocessForPlatform } from '../platforms/publish-engine'
import { Article } from '../models/Article'
import { Platform } from '../models/Platform'
import { PlatformAccount } from '../models/PlatformAccount'
import { PublishLog } from '../models/PublishLog'
```

### Task 19: Add platform account management routes

**Files:**
- Modify: `backend/src/routes/platforms.ts`

- [ ] **Step 1: Add nested account routes**

Append to the existing platform routes file:

```typescript
// GET /api/platforms/:id/accounts — list accounts for a platform
router.get('/:id/accounts', async (ctx: Context) => {
  const platformId = Number(ctx.params.id)
  const accounts = await PlatformAccount.findAll({
    where: { platform_id: platformId },
    attributes: { exclude: ['credentials'] },  // don't expose secrets in list
  })
  ctx.body = { data: accounts }
})

// POST /api/platforms/:id/accounts — create account for a platform
router.post('/:id/accounts', async (ctx: Context) => {
  const platformId = Number(ctx.params.id)
  const { label, auth_type, credentials, platform_config } = ctx.request.body as any

  const platform = await Platform.findByPk(platformId)
  if (!platform) { ctx.status = 404; ctx.body = { message: 'Platform not found' }; return }

  const account = await PlatformAccount.create({
    platform_id: platformId,
    label,
    auth_type: auth_type || 'browser_session',
    credentials: credentials ? JSON.stringify(credentials) : null,
    platform_config: platform_config || null,
    auth_status: 'authorized',
    status: 'enabled',
  })

  ctx.status = 201
  ctx.body = { data: account }
})

// PUT /api/platforms/:id/accounts/:accountId — update account
router.put('/:id/accounts/:accountId', async (ctx: Context) => {
  const accountId = Number(ctx.params.accountId)
  const { label, credentials, platform_config, status } = ctx.request.body as any

  const account = await PlatformAccount.findByPk(accountId)
  if (!account) { ctx.status = 404; ctx.body = { message: 'Account not found' }; return }

  if (label !== undefined) account.label = label
  if (credentials !== undefined) account.credentials = JSON.stringify(credentials)
  if (platform_config !== undefined) account.platform_config = platform_config
  if (status !== undefined) account.status = status
  await account.save()

  ctx.body = { data: account }
})

// DELETE /api/platforms/:id/accounts/:accountId — delete account
router.delete('/:id/accounts/:accountId', async (ctx: Context) => {
  const accountId = Number(ctx.params.accountId)
  const account = await PlatformAccount.findByPk(accountId)
  if (!account) { ctx.status = 404; ctx.body = { message: 'Account not found' }; return }

  await account.destroy()
  ctx.status = 204
})
```

Note: These routes must be defined BEFORE the `/:id` catch-all route in the existing platforms router. Re-order routes so `/:id/accounts` and `/:id/accounts/:accountId` come before `/:id`.

### Task 20: Remove wechat route, update entry point

**Files:**
- Modify: `backend/src/index.ts`

- [ ] **Step 1: Remove wechat route import and registration**

Remove:
```typescript
import wechatRoutes from './routes/wechat'
// ... and
router.use(wechatRoutes.routes())
```

- [ ] **Step 2: Remove WechatAccount model import**

Remove:
```typescript
import './models/WechatAccount'
```

### Task 21: Verify backend compiles and all routes work

- [ ] **Step 1: Build check**

```bash
cd backend && npm run build
```

Expected: successful build with no errors.

- [ ] **Step 2: Start and test endpoints**

```bash
cd backend && npm run dev
```

Test with curl:
```bash
# List platforms (should show 22)
curl http://localhost:3001/api/platforms | jq '.data | length'

# Get platform accounts
curl http://localhost:3001/api/platforms/1/accounts

# Test publish preview
curl -X POST http://localhost:3001/api/publish/preview \
  -H 'Content-Type: application/json' \
  -d '{"article_id": 1, "platform_ids": [1]}'
```

---

## Phase 3: Frontend — Clean WeChat Bias

### Task 22: Update types for platform selection

**Files:**
- Modify: `frontend/src/types/index.ts`

- [ ] **Step 1: Add platform-related types, remove WechatAccount**

Add at the end of the file:

```typescript
export interface PlatformConstraints {
  outputFormat: string
  title: { maxChars: number }
  summary: { maxChars: number }
  content: { maxChars: number | null }
  cover: { required: boolean; width: number; height: number }
  links: { allowExternal: boolean; keepDomains: string[] }
  images: { maxCount: number | null }
}

export interface PlatformInfo {
  id: number
  name: string
  type: string
  publish_method: 'server-api' | 'browser-extension' | 'local'
  constraints: PlatformConstraints | null
  status: 'enabled' | 'disabled'
}

export interface PlatformAccount {
  id: number
  platform_id: number
  label: string
  auth_type: 'api_credentials' | 'browser_session' | 'none'
  auth_status: string
  status: 'enabled' | 'disabled'
  platform_config: Record<string, any> | null
  last_auth_at: string | null
}

export interface PublishResult {
  platform_type: string
  success: boolean
  postId?: string
  postUrl?: string
  error?: string
}
```

Mark `WechatAccount` as deprecated but keep for backward compat during transition.

### Task 23: Update wizard store for platform selection

**Files:**
- Modify: `frontend/src/stores/wizard.ts`

- [ ] **Step 1: Add platform state**

Add to the `useWizardStore`:

```typescript
// Platform selection
const selectedPlatformIds = ref<number[]>([])

// Loaded platform info (fetched when step loaded)
const availablePlatforms = ref<PlatformInfo[]>([])
const loadingPlatforms = ref(false)

async function fetchAvailablePlatforms() {
  loadingPlatforms.value = true
  try {
    const { default: axios } = await import('axios')
    const res = await axios.get('/api/platforms')
    availablePlatforms.value = (res.data.data || []).filter(
      (p: PlatformInfo) => p.status === 'enabled'
    )
  } catch { /* ignore */ }
  loadingPlatforms.value = false
}

function togglePlatform(platformId: number) {
  const idx = selectedPlatformIds.value.indexOf(platformId)
  if (idx >= 0) {
    selectedPlatformIds.value.splice(idx, 1)
  } else {
    selectedPlatformIds.value.push(platformId)
  }
}

// Computed: max cover dimensions from selected platforms
const maxCoverDimensions = computed(() => {
  let w = 0, h = 0
  for (const pid of selectedPlatformIds.value) {
    const p = availablePlatforms.value.find(p => p.id === pid)
    if (p?.constraints?.cover?.required) {
      w = Math.max(w, p.constraints.cover.width)
      h = Math.max(h, p.constraints.cover.height)
    }
  }
  return { width: w || 900, height: h || 383 }
})
```

Export these new properties.

### Task 24: Fix StepWrite cover generation prompt

**Files:**
- Modify: `frontend/src/components/wizard/StepWrite.vue`

- [ ] **Step 1: Replace the hardcoded wechat cover prompt**

Find the `generateCover` function. Change:

```typescript
// Before:
prompt: `为文章"${wizard.topic}"生成一张微信公众号封面图，尺寸900x383，风格现代简洁有视觉冲击力，适合作为文章封面`,

// After:
prompt: `为文章"${wizard.topic}"生成一张文章封面图，风格现代简洁有视觉冲击力，适合作为文章封面`,
```

### Task 25: Fix StepFinish wechat UI text

**Files:**
- Modify: `frontend/src/components/wizard/StepFinish.vue`

- [ ] **Step 1: Fix cover regeneration prompt**

Same change as StepWrite — remove "微信公众号" from the prompt:

```typescript
// Before:
prompt: `为文章"${wizard.topic}"生成一张微信公众号封面图，尺寸900x383，风格现代简洁有视觉冲击力`,

// After:
prompt: `为文章"${wizard.topic}"生成一张文章封面图，风格现代简洁有视觉冲击力`,
```

- [ ] **Step 2: Fix cover label text**

```html
<!-- Before: -->
<span class="text-xs font-medium text-body">公众号封面图 <span class="text-hint font-normal">(必需，900×383)</span></span>

<!-- After: -->
<span class="text-xs font-medium text-body">文章封面图 <span v-if="wizard.selectedPlatformIds.length" class="text-hint font-normal">({{ coverHint }})</span></span>
```

Add computed:

```typescript
const coverHint = computed(() => {
  if (!wizard.selectedPlatformIds.length) return ''
  const dims = wizard.maxCoverDimensions
  return `${dims.width}×${dims.height}`
})
```

- [ ] **Step 3: Fix warning text**

```html
<!-- Before: -->
尚未生成封面图，发布到公众号前请先生成

<!-- After: -->
尚未生成封面图，建议在发布前生成
```

- [ ] **Step 4: Fix button text**

```html
<!-- Before: -->
保存并发布

<!-- After: -->
查看文章
```

### Task 26: Fix ArticleDetail cover prompt

**Files:**
- Modify: `frontend/src/views/ArticleDetail.vue`

- [ ] **Step 1: Replace wechat cover prompt**

Find all occurrences of `"为文章"${...}"生成微信公众号封面图` and replace with:

```typescript
`为文章"${article.value.title}"生成文章封面图，风格现代简洁有视觉冲击力`
```

---

## Phase 4: Frontend — Platform Selector + Publish Panel

### Task 27: Create PlatformSelector component

**Files:**
- Create: `frontend/src/components/publish/PlatformSelector.vue`

- [ ] **Step 1: Write the component**

```vue
<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <label class="text-sm font-medium text-body">发布平台 <span class="text-hint font-normal">(可多选)</span></label>
      <button v-if="selectedCount > 0" class="text-xs text-primary hover:underline" @click="clearAll">清除</button>
    </div>

    <div v-if="loading" class="flex items-center gap-2 text-sm text-hint">
      <Loader2 class="h-3.5 w-3.5 animate-spin" /> 加载平台列表...
    </div>

    <div v-else class="grid grid-cols-3 gap-2">
      <button
        v-for="platform in platforms"
        :key="platform.id"
        class="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-colors"
        :class="isSelected(platform.id)
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-border bg-surface hover:border-hint text-body'"
        @click="$emit('toggle', platform.id)"
      >
        <span class="truncate">{{ platform.name }}</span>
      </button>
    </div>

    <!-- Constraint hints for selected platforms -->
    <div v-if="selectedPlatforms.length" class="space-y-1 rounded-lg bg-amber-50 dark:bg-amber-950 p-3">
      <div class="text-xs font-medium text-amber-800 dark:text-amber-200 mb-1">已选平台提醒</div>
      <div v-for="p in selectedPlatforms" :key="p.id" class="text-xs text-amber-700 dark:text-amber-300">
        · {{ p.name }}:
        <span v-if="p.constraints?.cover?.required">
          封面{{ p.constraints.cover.width }}×{{ p.constraints.cover.height }}必需
        </span>
        <span v-if="p.constraints?.title?.maxChars > 0">
          标题≤{{ p.constraints.title.maxChars }}字
        </span>
        <span v-if="p.constraints?.content?.maxChars">
          正文≤{{ p.constraints.content.maxChars }}字
        </span>
        <span v-if="p.constraints?.links && !p.constraints.links.allowExternal">
          禁止外链
        </span>
        <span v-if="p.publish_method === 'browser-extension'">
          需登录浏览器扩展
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Loader2 } from 'lucide-vue-next'
import type { PlatformInfo } from '@/types'

const props = defineProps<{
  platforms: PlatformInfo[]
  selectedIds: number[]
  loading: boolean
}>()

const emit = defineEmits<{
  toggle: [platformId: number]
}>()

const selectedCount = computed(() => props.selectedIds.length)

const selectedPlatforms = computed(() =>
  props.platforms.filter(p => props.selectedIds.includes(p.id))
)

function isSelected(id: number) {
  return props.selectedIds.includes(id)
}

function clearAll() {
  props.selectedIds.forEach(id => emit('toggle', id))
}
</script>
```

### Task 28: Integrate PlatformSelector into StepTopic

**Files:**
- Modify: `frontend/src/components/wizard/StepTopic.vue`

- [ ] **Step 1: Add PlatformSelector to template**

Add after the model/skills section, before topic input:

```html
<PlatformSelector
  :platforms="wizard.availablePlatforms"
  :selected-ids="wizard.selectedPlatformIds"
  :loading="wizard.loadingPlatforms"
  @toggle="wizard.togglePlatform"
/>
```

- [ ] **Step 2: Fetch platforms on mount**

In the `onMounted` or `watch`:

```typescript
wizard.fetchAvailablePlatforms()
```

### Task 29: Create PlatformCard component

**Files:**
- Create: `frontend/src/components/publish/PlatformCard.vue`

- [ ] **Step 1: Write the component**

```vue
<template>
  <div class="rounded-xl border border-border bg-surface p-4 space-y-3">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium text-body">{{ platform.name }}</span>
        <span v-if="platform.publish_method === 'browser-extension'" class="rounded bg-amber-100 dark:bg-amber-900 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
          需扩展
        </span>
        <span v-else-if="platform.publish_method === 'server-api'" class="rounded bg-green-100 dark:bg-green-900 px-1.5 py-0.5 text-[10px] font-medium text-green-700 dark:text-green-300">
          API
        </span>
      </div>
      <span v-if="pubResult" class="text-xs" :class="pubResult.success ? 'text-green-600' : 'text-red-500'">
        {{ pubResult.success ? '已发布 ✓' : '失败' }}
      </span>
      <span v-else-if="publishing" class="flex items-center gap-1 text-xs text-hint">
        <Loader2 class="h-3 w-3 animate-spin" /> 发布中...
      </span>
    </div>

    <!-- Account selector -->
    <div>
      <label class="text-xs text-hint mb-1 block">发布账号</label>
      <select
        v-model="selectedAccountId"
        class="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-body"
        :disabled="publishing"
      >
        <option :value="0" disabled>选择账号...</option>
        <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
          {{ acc.label }} ({{ acc.auth_status }})
        </option>
      </select>
    </div>

    <!-- Cover -->
    <div v-if="platform.constraints?.cover?.required || coverUrl">
      <label class="text-xs text-hint mb-1 block">
        封面图
        <span v-if="platform.constraints?.cover?.required" class="text-amber-600">
          (必需，{{ platform.constraints.cover.width }}×{{ platform.constraints.cover.height }})
        </span>
      </label>
      <div class="flex items-center gap-2">
        <img v-if="coverUrl" :src="coverUrl" class="h-16 w-auto rounded object-cover" />
        <button
          class="rounded-lg border border-border px-3 py-1.5 text-xs text-body hover:bg-hover"
          :disabled="publishing"
          @click="$emit('regenerateCover')"
        >
          {{ coverUrl ? '重新生成' : '生成封面' }}
        </button>
      </div>
    </div>

    <!-- Summary (for wechat-like platforms) -->
    <div v-if="platform.constraints?.summary?.maxChars > 0">
      <label class="text-xs text-hint mb-1 block">
        摘要
        <span class="text-hint">({{ (summary || '').length }}/{{ platform.constraints.summary.maxChars }})</span>
      </label>
      <textarea
        v-model="summary"
        :maxlength="platform.constraints.summary.maxChars"
        rows="2"
        class="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-body resize-none"
        :disabled="publishing"
        placeholder="摘要将默认使用文章第一段"
      />
    </div>

    <!-- Tags -->
    <div v-if="platform.capabilities?.includes('tags') || platform.constraints?.tags">
      <label class="text-xs text-hint mb-1 block">标签</label>
      <input
        v-model="tags"
        class="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-body"
        :disabled="publishing"
        placeholder="用逗号分隔多个标签"
      />
    </div>

    <!-- Publish button -->
    <button
      class="w-full rounded-lg py-2 text-sm font-medium transition-colors"
      :class="publishing
        ? 'bg-muted text-hint cursor-not-allowed'
        : selectedAccountId
          ? 'bg-primary text-white hover:bg-primary/90'
          : 'bg-muted text-hint cursor-not-allowed'"
      :disabled="!selectedAccountId || publishing"
      @click="$emit('publish', { platformType: platform.type, accountId: selectedAccountId })"
    >
      {{ publishing ? '发布中...' : pubResult?.success ? '重新发布' : `发布到${platform.name}` }}
    </button>

    <!-- Result -->
    <div v-if="pubResult && !pubResult.success" class="rounded bg-red-50 dark:bg-red-950 px-3 py-2 text-xs text-red-600 dark:text-red-400">
      {{ pubResult.error || '发布失败' }}
    </div>
    <div v-if="pubResult?.postUrl" class="rounded bg-green-50 dark:bg-green-950 px-3 py-2 text-xs">
      <a :href="pubResult.postUrl" target="_blank" class="text-primary hover:underline">
        查看文章 → {{ pubResult.postUrl }}
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Loader2 } from 'lucide-vue-next'
import type { PlatformInfo, PlatformAccount, PublishResult } from '@/types'

const props = defineProps<{
  platform: PlatformInfo
  accounts: PlatformAccount[]
  coverUrl: string
  initialSummary: string
  initialTags: string
  publishing: boolean
  pubResult: PublishResult | null
}>()

const emit = defineEmits<{
  publish: [{ platformType: string; accountId: number }]
  regenerateCover: []
}>()

const selectedAccountId = ref<number>(0)
const summary = ref(props.initialSummary)
const tags = ref(props.initialTags)

watch(() => props.initialSummary, (v) => { summary.value = v })
watch(() => props.initialTags, (v) => { tags.value = v })
</script>
```

### Task 30: Create PublishPanel component (hosts all PlatformCards)

**Files:**
- Create: `frontend/src/components/publish/PublishPanel.vue`

- [ ] **Step 1: Write the component**

```vue
<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h3 class="text-lg font-semibold text-body">发布文章</h3>
      <button
        v-if="anyPublishable"
        class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
        :disabled="batchPublishing"
        @click="publishAll"
      >
        <Loader2 v-if="batchPublishing" class="mr-1 h-3.5 w-3.5 inline animate-spin" />
        {{ batchPublishing ? '发布中...' : '一键全发' }}
      </button>
    </div>

    <div v-if="loading" class="text-sm text-hint">加载平台信息...</div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <PlatformCard
        v-for="target in targets"
        :key="target.platform.id"
        :platform="target.platform"
        :accounts="getAccountsForPlatform(target.platform.id)"
        :cover-url="coverUrl"
        :initial-summary="article?.summary || ''"
        :initial-tags="article?.tags || ''"
        :publishing="target.publishing"
        :pub-result="target.result"
        @publish="handlePublish"
        @regenerate-cover="handleRegenerateCover(target.platform)"
      />
    </div>

    <div v-if="!targets.length && !loading" class="text-center text-sm text-hint py-8">
      请先在写文章时选择发布平台
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { Loader2 } from 'lucide-vue-next'
import axios from 'axios'
import PlatformCard from './PlatformCard.vue'
import type { PlatformInfo, PlatformAccount, PublishResult, ArticlePlatform } from '@/types'

const props = defineProps<{
  articleId: number
  coverUrl: string
}>()

const article = ref<any>(null)
const platforms = ref<PlatformInfo[]>([])
const accounts = ref<PlatformAccount[]>([])
const loading = ref(true)
const batchPublishing = ref(false)

interface TargetState {
  platform: PlatformInfo
  publishing: boolean
  result: PublishResult | null
}

const targets = ref<TargetState[]>([])

onMounted(async () => {
  try {
    const [articleRes, platformsRes, articlePlatformsRes] = await Promise.all([
      axios.get(`/api/articles/${props.articleId}`),
      axios.get('/api/platforms'),
      axios.get(`/api/articles/${props.articleId}/platforms`),  // NEW endpoint
    ])
    article.value = articleRes.data.data
    const allPlatforms: PlatformInfo[] = platformsRes.data.data || []
    const articlePlatforms: ArticlePlatform[] = articlePlatformsRes.data.data || []

    // Filter to platforms selected during writing
    const selectedPlatformIds = articlePlatforms.map((ap: any) => ap.platform_id)
    targets.value = allPlatforms
      .filter(p => selectedPlatformIds.includes(p.id) && p.status === 'enabled')
      .map(p => ({ platform: p, publishing: false, result: null }))

    // Load accounts
    const accountResults = await Promise.all(
      targets.value.map(t => axios.get(`/api/platforms/${t.platform.id}/accounts`).catch(() => ({ data: { data: [] } })))
    )
    accounts.value = accountResults.flatMap(r => (r.data.data || []))
  } catch (e) { /* ignore */ }
  loading.value = false
})

function getAccountsForPlatform(platformId: number): PlatformAccount[] {
  return accounts.value.filter(a => a.platform_id === platformId && a.status === 'enabled')
}

const anyPublishable = computed(() =>
  targets.value.some(t => getAccountsForPlatform(t.platform.id).length > 0)
)

async function handlePublish({ platformType, accountId }: { platformType: string; accountId: number }) {
  const target = targets.value.find(t => t.platform.type === platformType)
  if (!target) return
  target.publishing = true
  target.result = null

  try {
    const res = await axios.post('/api/publish/execute', {
      article_id: props.articleId,
      platform_type: platformType,
      account_id: accountId,
    })
    target.result = res.data.data?.result || { platform_type: platformType, success: true }
  } catch (e: any) {
    target.result = {
      platform_type: platformType,
      success: false,
      error: e?.response?.data?.message || e.message || '网络错误',
    }
  }
  target.publishing = false
}

async function publishAll() {
  batchPublishing.value = true
  const publishable = targets.value.filter(t => getAccountsForPlatform(t.platform.id).length > 0)

  for (const target of publishable) {
    const accounts = getAccountsForPlatform(target.platform.id)
    if (accounts.length) {
      target.publishing = true
      try {
        const res = await axios.post('/api/publish/execute', {
          article_id: props.articleId,
          platform_type: target.platform.type,
          account_id: accounts[0].id,
        })
        target.result = res.data.data?.result || { platform_type: target.platform.type, success: true }
      } catch (e: any) {
        target.result = {
          platform_type: target.platform.type,
          success: false,
          error: e?.response?.data?.message || e.message || '发布失败',
        }
      }
      target.publishing = false
    }
  }
  batchPublishing.value = false
}

function handleRegenerateCover(platform: PlatformInfo) {
  // Emit to parent or trigger cover generation
}
</script>
```

### Task 31: Replace publish dialog in ArticleDetail with PublishPanel

**Files:**
- Modify: `frontend/src/views/ArticleDetail.vue`

- [ ] **Step 1: Replace publish section**

Remove the entire `publishToWechat` flow (the dialog, the `publishToWechat` function, the `selectedAccountIds` ref, the wechat accounts fetch). Replace the "发布到微信" button area with:

```html
<PublishPanel :article-id="article.id" :cover-url="article.cover_image || ''" />
```

- [ ] **Step 2: Update imports**

Remove wechat-related imports, add PublishPanel import.

### Task 32: Create PlatformAccountManage view (replaces WechatAccountManage)

**Files:**
- Create: `frontend/src/views/PlatformAccountManage.vue`

- [ ] **Step 1: Write generic account management view**

This replaces the wechat-specific account management. It accepts a `platformId` route param, loads the platform info, and provides CRUD for accounts under that platform. For server-api platforms (WeChat, WordPress), show credential fields (appid/secret or username/password/url). For extension platforms, show session status.

Key template:
```vue
<template>
  <div class="p-6 max-w-2xl mx-auto">
    <div class="flex items-center gap-3 mb-6">
      <button @click="$router.back()" class="text-hint hover:text-body">
        <ChevronLeft class="h-5 w-5" />
      </button>
      <h1 class="text-xl font-semibold text-body">{{ platform?.name }} — 账号管理</h1>
    </div>

    <!-- Account list -->
    <div class="space-y-3">
      <div v-for="acc in accounts" :key="acc.id" class="rounded-xl border border-border p-4">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-body">{{ acc.label }}</span>
          <span class="text-xs" :class="acc.status === 'enabled' ? 'text-green-600' : 'text-hint'">
            {{ acc.status === 'enabled' ? '已启用' : '已禁用' }}
          </span>
        </div>
        <div class="text-xs text-hint mt-1">
          {{ acc.auth_type === 'api_credentials' ? 'API凭证' : '浏览器会话' }}
          · {{ acc.auth_status }}
        </div>
        <div class="flex gap-2 mt-3">
          <button class="text-xs text-primary hover:underline" @click="editAccount(acc)">编辑</button>
          <button class="text-xs text-red-500 hover:underline" @click="deleteAccount(acc.id)">删除</button>
        </div>
      </div>
    </div>

    <!-- Add account form -->
    <div class="mt-6 rounded-xl border border-border p-4">
      <h3 class="text-sm font-medium text-body mb-3">添加账号</h3>
      <!-- form fields depend on platform.publish_method -->
      <input v-model="newLabel" placeholder="账号名称" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2" />
      
      <template v-if="platform?.publish_method === 'server-api'">
        <template v-if="platform?.type === 'weixin'">
          <input v-model="newAppid" placeholder="AppID" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2" />
          <input v-model="newSecret" type="password" placeholder="AppSecret" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2" />
          <input v-model="newAuthor" placeholder="作者名称" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2" />
        </template>
        <template v-else>
          <input v-model="newUrl" placeholder="站点URL (如 https://example.com)" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2" />
          <input v-model="newUsername" placeholder="用户名" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2" />
          <input v-model="newPassword" type="password" placeholder="密码" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2" />
        </template>
      </template>

      <button class="rounded-lg bg-primary px-4 py-2 text-sm text-white" @click="addAccount">添加</button>
    </div>
  </div>
</template>
```

- [ ] **Step 2: Update router for new route**

In `frontend/src/router/index.ts`:

```typescript
// Add:
{ path: '/platforms/:id/accounts', name: 'platform-accounts', component: () => import('../views/PlatformAccountManage.vue') }

// Remove or redirect:
// { path: '/wechat-accounts', name: 'wechat-accounts', ... }
```

### Task 33: Update article detail backend to return selected platforms

**Files:**
- Modify: `backend/src/routes/articles.ts`

- [ ] **Step 1: Add article-platforms endpoint**

```typescript
// GET /api/articles/:id/platforms — get platforms selected for this article
router.get('/:id/platforms', async (ctx: Context) => {
  const articleId = Number(ctx.params.id)
  const articlePlatforms = await ArticlePlatform.findAll({
    where: { article_id: articleId },
  })
  ctx.body = { data: articlePlatforms }
})
```

### Task 34: Save selected platforms when article is created

**Files:**
- Modify: `backend/src/routes/articles.ts` (or `write.ts`)

- [ ] **Step 1: Update article creation to accept platform_ids**

In `POST /api/articles` and `POST /api/write/generate` (when `save_as_article`):

When creating an article, if `platform_ids` array is provided, create `ArticlePlatform` join records:

```typescript
if (body.platform_ids && Array.isArray(body.platform_ids)) {
  const { ArticlePlatform } = require('../models/ArticlePlatform')
  await ArticlePlatform.bulkCreate(
    body.platform_ids.map((pid: number) => ({
      article_id: article.id,
      platform_id: pid,
    }))
  )
}
```

### Task 35: Update frontend wizard to save platform_ids with article

**Files:**
- Modify: `frontend/src/stores/wizard.ts`

- [ ] **Step 1: Include platform_ids in draft save**

In `saveDraft()`, add `platform_ids: selectedPlatformIds.value` to the request body.

### Task 36: Final verification

- [ ] **Step 1: Full frontend build**

```bash
cd frontend && npm run build
```

Expected: successful build with no TypeScript or Vite errors.

- [ ] **Step 2: Start both dev servers**

```bash
npm run dev
```

- [ ] **Step 3: Manual smoke test**

1. Go to `/write` → verify platform selector appears in StepTopic
2. Select WeChat + Zhihu → verify constraint hints show
3. Write an article → verify cover prompt does not mention WeChat
4. Save as draft → go to ArticleDetail
5. Verify PublishPanel shows both platform cards
6. Test WeChat publish with configured account
7. Test preview endpoint via browser console

- [ ] **Step 4: Run TypeScript check on both**

```bash
cd frontend && npx vue-tsc --noEmit
cd backend && npx tsc --noEmit
```
