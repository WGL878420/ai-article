# Codebase Concerns

**Analysis Date:** 2026-04-29

## Tech Debt

### Encryption default key is hardcoded

- Issue: The encryption service (`backend/src/services/encryption.ts:9-12`) falls back to a hardcoded default key `'aiarticle-default-key'` with hardcoded salt `'aiarticle-salt'` when `ENCRYPTION_KEY` env var is not set. The code itself warns "INSECURE for production" at line 11.
- Files: `backend/src/services/encryption.ts` (lines 9-14)
- Impact: All encrypted data (WeChat secrets, API keys) can be trivially decrypted by anyone with access to the source code. In a production multi-tenant scenario, this is a critical vulnerability.
- Fix approach: Make `ENCRYPTION_KEY` a required startup variable. Refuse to start if not set. Use `process.exit(1)` instead of silently falling back.

### Widespread `as any` type assertions

- Issue: Nearly every route handler casts `ctx.request.body as any` instead of defining request/response types. Across files like `backend/src/routes/wechat.ts`, `backend/src/routes/articles.ts`, `backend/src/routes/publish.ts`, `backend/src/routes/sensitive.ts`, `backend/src/routes/music.ts`, `backend/src/routes/lyrics.ts`, `backend/src/routes/article-types.ts`, `backend/src/routes/styles.ts`, `backend/src/routes/image-models.ts`, `backend/src/routes/creative-models.ts`.
- Files: `backend/src/routes/*.ts` (all route files)
- Impact: No compile-time safety for request payloads. Invalid/malformed input passes silently and causes runtime errors. Makes it harder to reason about the API contract.
- Fix approach: Define Zod schemas for all request bodies. Use `z.infer` for TypeScript types. Add a validation middleware.

### Creative model single-GET endpoint leaks API keys

- Issue: `backend/src/routes/creative-models.ts:14-18` (`GET /:id`) returns the raw model object including the `api_key` field. The list endpoint (`GET /`) correctly excludes `api_key` via `attributes: { exclude: ['api_key'] }`, but the single-get endpoint does not. Similarly, `image-models.ts:16-18` also returns the full model without excluding `api_key`.
- Files: `backend/src/routes/creative-models.ts` (lines 14-18), `backend/src/routes/image-models.ts` (lines 16-18)
- Impact: Anyone who can guess or enumerate model IDs can retrieve decrypted API keys for creative models and image models.
- Fix approach: Add `attributes: { exclude: ['api_key'] }` to both single-get endpoints.

### Unused dependencies in package.json

- Issue: `backend/package.json` lists `is-generator-function`, `node-cron`, and `uuid` as dependencies. None of these are imported or used anywhere in `backend/src/`. These are dead weight.
- Files: `backend/package.json`
- Impact: Larger node_modules, slower installs, potential outdated dependency warnings, confusion for future developers.
- Fix approach: Remove unused dependencies.

### sequelize.sync() uses default mode (no alter)

- Issue: `backend/src/index.ts:104` calls `await sequelize.sync()` without the `{ alter: true }` option. The CLAUDE.md file states `sequelize.sync({ alter: true })` is used, but the actual code does not pass this option. This means schema changes in model definitions do not propagate to the database.
- Files: `backend/src/index.ts` (line 104), `CLAUDE.md`
- Impact: Schema drift between code and database. Adding new columns requires manual migration. The documented behavior and actual behavior disagree.
- Fix approach: Either add `{ alter: true }` to match the docs, or implement proper migration scripts.

### Duplicate dotenv.config() calls

- Issue: `dotenv.config()` is called in both `backend/src/index.ts:26` and `backend/src/config/database.ts:4`. This results in reading and parsing the `.env` file twice on startup.
- Files: `backend/src/index.ts` (line 26), `backend/src/config/database.ts` (line 4)
- Impact: Minor performance waste, but more importantly it obscures the startup dependency chain -- `database.ts` should receive config via import, not by independently loading dotenv.
- Fix approach: Remove `dotenv.config()` from `database.ts`. Import `database.ts` from `index.ts` after `dotenv.config()` runs.

### No input validation library

- Issue: All input validation is done manually with ad-hoc `if (!x)` checks. There is no schema validation library (Zod, Yup, Joi) in use. This leads to inconsistent validation and missing edge cases.
- Files: All route files in `backend/src/routes/*.ts`
- Impact: Missing validation for edge cases (e.g., negative numbers for pagination, SQL injection vectors in string fields, prototype pollution via object spread in update endpoints).
- Fix approach: Add Zod dependency and create validation middleware.

### `article.update(ctx.request.body as any)` in multiple endpoints is unsafe

- Issue: Routes like `backend/src/routes/articles.ts:46`, `styles.ts:37`, `article-types.ts:37`, `creative-models.ts:36`, `image-models.ts:35` pass the entire request body directly to `model.update()`. This allows overwriting any model field, including `status`, `id`, or internal fields.
- Files: `backend/src/routes/articles.ts` (line 46), `backend/src/routes/styles.ts` (line 37), `backend/src/routes/article-types.ts` (line 37), `backend/src/routes/creative-models.ts` (line 36), `backend/src/routes/image-models.ts` (line 35)
- Impact: Mass assignment vulnerability -- any field on the model can be set via API request, including fields the user should not control.
- Fix approach: Whitelist updatable fields before passing to `model.update()`.

### Hardcoded mock data for Zhihu hot search

- Issue: `backend/src/services/hot-service.ts:95-123` (`fetchZhihu()`) returns hardcoded mock topics instead of real data. The comment on line 96-97 says "Zhihu blocks non-browser requests" but no alternative is implemented.
- Files: `backend/src/services/hot-service.ts` (lines 95-123)
- Impact: Users see fake/outdated trending data for Zhihu. Mock data does not reflect real trends.
- Fix approach: Implement Zhihu scraping via Puppeteer/Playwright, or proxy through the Chrome extension's browser context.

### Hardcoded political keyword filtering

- Issue: `backend/src/services/hot-service.ts:217-228` hardcodes a list of ~23 political keywords for filtering hot search results. The filtering uses case-insensitive substring matching (`title.includes(kw)`), which can produce false positives (e.g., "台湾" also matches "台湾小吃" in a non-political context).
- Files: `backend/src/services/hot-service.ts` (lines 217-233)
- Impact: Over-filtering removes legitimate content. The list is hardcoded and not configurable. Maintaining it requires code changes.
- Fix approach: Move keyword list to a configurable data file or database table. Consider context-aware filtering or an AI-based approach.

## Security Considerations

### Chrome extension postMessage uses '*' for targetOrigin

- Issue: `chrome-extension/src/content-scripts/app-bridge.ts:10,21,27,33,39,47` uses `'*'` as the `targetOrigin` for all `window.postMessage()` calls. The background messages also use `'*'` at line 47.
- Files: `chrome-extension/src/content-scripts/app-bridge.ts` (lines 10, 21, 27, 33, 39, 47)
- Current mitigation: The app-bridge only runs on specific matches (`localhost:5173` and a production domain). The background service worker validates `type` and `payload`.
- Risk: Any other page on the same origin (or any extension with webRequest capabilities) can inject malicious messages. An XSS on the AiArticle web app domain would allow an attacker to use the extension to publish articles to all platform accounts.
- Recommendations: Restrict `targetOrigin` to the specific web app origin. Validate message source origin.

### Sensitive/lyrics/music routes pass raw API keys in Authorization headers via fetch

- Issue: `backend/src/routes/sensitive.ts:63`, `backend/src/routes/lyrics.ts:69`, `backend/src/routes/music.ts:82` directly use `model.api_key` in `Authorization: Bearer ${model.api_key}` headers in raw `fetch()` calls. These are NOT routed through the `model-adapter.ts` service which properly decrypts keys from storage.
- Files: `backend/src/routes/sensitive.ts` (line 63), `backend/src/routes/lyrics.ts` (line 69), `backend/src/routes/music.ts` (line 82)
- Current mitigation: API keys are encrypted at rest in the database via the encryption service.
- Risk: If an attacker gains server access (e.g., via RCE, SSRF, or log access), these raw fetch calls pass the decrypted API key through server memory. The Authorization header value may also be logged by proxy servers.
- Recommendations: Route all AI API calls through `model-adapter.ts` which centralizes key decryption. Do not hardcode fetch calls with raw `model.api_key` in route handlers.

### WeChat API secret in URL query parameter

- Issue: `backend/src/services/wechat-api.ts:61-63` passes the WeChat app secret directly as a URL query parameter: `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${appid}&secret=${secret}`. This is a WeChat API requirement, but the URL is not sanitized for logging, and may appear in proxy logs, server access logs, or error traces.
- Files: `backend/src/services/wechat-api.ts` (lines 61-63)
- Current mitigation: The secret is encrypted at rest in the database and only decrypted at runtime.
- Risk: Full secret exposure in any log output that captures URLs. The URL string is a single string so it can leak into error messages, debug output, and monitoring dashboards.
- Recommendations: Add explicit log masking around WeChat API calls. Ensure no logging middleware captures query parameters. Consider using a reverse proxy that masks query params.

## Performance Bottlenecks

### SSE streaming lacks backpressure and disconnect handling

- Issue: `backend/src/routes/write.ts:39-72` uses `for await (const chunk of generateArticle(...))` writing to `ctx.res.write()`. If the client disconnects, the generator still runs until the next write attempt. There is no listener for the `close` event to abort the AI generation.
- Files: `backend/src/routes/write.ts` (lines 39-72), `backend/src/services/write-service.ts` (lines 37-41)
- Cause: Koa's `ctx.res` is the raw Node.js `http.ServerResponse`. The code does not attach a `close` event handler. The AbortController from the frontend only stops the client from receiving, not the server from generating.
- Improvement path: Add `ctx.req.on('close', () => { /* abort generation */ })` before the streaming loop. Pass an AbortSignal through the generator chain to the underlying AI SDK calls.

### DB connection pool of 10 is small for concurrent SSE streams

- Issue: `backend/src/config/database.ts:18` sets `pool: { max: 10 }`. Each SSE stream may open one or more DB queries (for writing TokenLog, article creation). With multiple concurrent writes, the pool could exhaust.
- Files: `backend/src/config/database.ts` (lines 17-22)
- Cause: The pool `max: 10` is the Sequelize default. No tuning has been done for this application's workload.
- Improvement path: Increase pool size based on expected concurrent users. Add connection pool monitoring.

### No rate limiting on any API endpoint

- Issue: No rate limiter middleware is applied to any route. All endpoints (`/api/models`, `/api/write/generate`, `/api/hot/`, `/api/images/generate`, etc.) are unprotected.
- Files: `backend/src/index.ts` (no rate limiting middleware)
- Cause: Not implemented.
- Improvement path: Add `koa-ratelimit` or similar middleware. Apply stricter limits to AI generation endpoints (which consume paid API tokens).

## Extension Fragility

### Only 5 of 21 documented platforms have adapters implemented

- Issue: The `platforms/` directory contains 21 markdown spec documents, but `chrome-extension/src/background/index.ts:16-22` only registers 5 adapters (weixin, zhihu, csdn, juejin, segmentfault). The remaining 16 platforms (baijiahao, bilibili, cnblogs, cto51, douban, eastmoney, imooc, oschina, sohu, weibo, wordpress, woshipm, xueqiu, yuque, zip-download, metaweblog-typecho) have no implementation.
- Files: `chrome-extension/src/background/index.ts` (lines 16-22), `platforms/` (21 markdown files)
- Impact: 16 of 21 promised platforms are non-functional. The platform management UI may still show them, leading to user confusion.
- Fix approach: Either implement the remaining adapters or hide non-implemented platforms from the UI.

### Platform adapters use undocumented internal APIs that will break without notice

- Issue: All 5 platform adapters (`chrome-extension/src/background/adapters/*.ts`) call undocumented/unofficial internal API endpoints:
  - WeChat: `https://mp.weixin.qq.com/cgi-bin/appmsg?action=checkall` and `action=list_ex`
  - Zhihu: `https://zhuanlan.zhihu.com/api/drafts` (private API)
  - CSDN: `https://editor.csdn.net/md?not_checkout=1&articleId=`
  - Juejin: `https://api.juejin.cn/content_api/v1/article_draft/create`
  - SegmentFault: `https://segmentfault.com/gateway/article/draft/save`
- Files: `chrome-extension/src/background/adapters/weixin.ts`, `zhihu.ts`, `csdn.ts`, `juejin.ts`, `segmentfault.ts`
- Impact: Any of these platforms can change their internal API surface at any time without notice, breaking the publishing feature. No versioning, no deprecation headers, no changelogs.
- Fix approach: Add a platform API version tracking mechanism. Implement a "canary check" that verifies API endpoints work before attempting publishes. Provide clear error messages when a platform breaks.

### Auth detection uses unreliable heuristic

- Issue: `chrome-extension/src/content-scripts/platform-auth.ts:18` checks `document.cookie.length > 0` to detect authentication. This returns `true` for any cookie, including non-auth cookies like analytics cookies.
- Files: `chrome-extension/src/content-scripts/platform-auth.ts` (line 18)
- Impact: False positive auth detection -- the extension may report a platform as "authenticated" when the user is not actually logged in, causing publish failures later.
- Fix approach: Check for platform-specific auth tokens or DOM elements that indicate actual login state. Use the per-platform auth check APIs instead.

### Adapter uploadImage implementations are stubs for most platforms

- Issue: The `uploadImage` method in `zhihu.ts:39-41`, `juejin.ts:38-40`, `segmentfault.ts:38-40`, and `weixin.ts:39-45` all just `return imageUrl` without actually uploading. Only `csdn.ts:39-56` has a real upload implementation.
- Files: `chrome-extension/src/background/adapters/zhihu.ts` (lines 39-41), `juejin.ts` (lines 38-40), `segmentfault.ts` (lines 38-40), `weixin.ts` (lines 39-45)
- Impact: If an article contains local images, publishing to these platforms will fail because image URLs are not uploaded. The publish may succeed with broken images.
- Fix approach: Implement per-platform image upload logic for each adapter.

### Extension authStore is in-memory, lost on service worker restart

- Issue: `chrome-extension/src/background/index.ts:24` defines `authStore = new Map<string, AuthInfo>()` as an in-memory Map. Manifest V3 service workers can be terminated and restarted at any time, which clears this cache.
- Files: `chrome-extension/src/background/index.ts` (line 24)
- Impact: After service worker idle termination (usually ~30 seconds of inactivity), the cached auth states are lost. Next auth check will re-query all platforms, causing delays.
- Fix approach: Persist auth state in `chrome.storage.session` (or `chrome.storage.local`) and hydrate the store on service worker startup.

## Fragile Areas

### WeChat publish flow has multiple points of failure

- Files: `backend/src/routes/wechat.ts` (lines 107-261)
- Why fragile: The WeChat publish flow (lines 128-251) spans ~123 lines of sequential steps per account: decrypt secret, get token, convert markdown, upload inline images (loop), upload cover image (with placeholder fallback), create draft. At any step, an error can occur. The cover image flow alone has 4 nested try-catch blocks (lines 147, 162, 177, 190). The `(article as any).cover_image` access at lines 156-158 bypasses the typed model property, meaning if the column name changes, this breaks silently.
- Safe modification: Wrap the entire per-account flow in a single try-catch instead of multiple nested ones. Use the typed `article.cover_image` property. Extract each stage into a separate function.
- Test coverage: No unit tests for the publish flow. Only manual testing possible.

### `cover_image` field accessed via `as any` throughout the codebase

- Issue: `backend/src/routes/wechat.ts:156-158` accesses `article.cover_image` as `(article as any).cover_image`. The `cover_image` field IS properly declared on the `Article` model at `backend/src/models/Article.ts:16` (`declare cover_image: string | null`), but the code bypasses the type system.
- Files: `backend/src/routes/wechat.ts` (lines 156-158)
- Why fragile: If the field is renamed or removed from the model, the compiler will not catch it. This is a type safety violation that can lead to runtime errors.
- Fix approach: Use `article.cover_image` directly (the typed property). Remove the `as any` cast.

### Sensitive words file path is resolved relative to dist directory

- Issue: `backend/src/services/sensitive-service.ts:10` resolves the sensitive words file as `path.resolve(__dirname, '../../src/data/sensitive-words.txt')`. This depends on `__dirname` at runtime, which points to `dist/services/`. The `src/data/` directory may not be available in production builds if only `dist/` is deployed.
- Files: `backend/src/services/sensitive-service.ts` (lines 9-19)
- Why fragile: If the dist directory structure changes (e.g., different tsconfig output), or if `src/data/` is not included in the deployment artifact, the file fails to load silently. The module-level `wordSet` singleton (line 4) means this only fails once.
- Fix approach: Copy the sensitive words file to `dist/` during build. Use `path.join(__dirname, '../../data/sensitive-words.txt')` instead.

## Dependencies at Risk

### Unpinned minor versions in frontend package.json

- Risk: `frontend/package.json` uses `^` for all dependencies (e.g., `"vue": "^3.5.32"`, `"axios": "^1.15.2"`, `"tailwindcss": "^4.2.4"`). Tailwind CSS v4 has undergone rapid API changes. Vue 3's ecosystem also changes frequently. The `"typescript": "~6.0.2"` with tilde is slightly better but still allows patch updates.
- Files: `frontend/package.json` (all dependencies)
- Impact: `npm install` at different times can produce different `node_modules` trees, leading to "works on my machine" bugs. Breaking changes in minor releases of fast-moving packages like Tailwind v4 could break the build.
- Migration plan: Use `--save-exact` (or pin to exact versions). Use `package-lock.json` in CI to ensure reproducible builds (it exists in the repo root but not in `frontend/`).

### `openai` v4 and `@anthropic-ai/sdk` v0.24 may have breaking changes

- Risk: The OpenAI SDK is at `^4.60.0` and Anthropic SDK at `^0.24.0` (pre-1.0). Both SDKs have undergone frequent breaking changes. The `model-adapter.ts` service depends on specific streaming API patterns.
- Files: `backend/package.json`, `backend/src/services/model-adapter.ts`
- Impact: Upgrading either SDK could break the SSE streaming or completion endpoints. There are no integration tests that would catch this.
- Migration plan: Pin both SDKs to exact versions. Add integration tests that verify streaming works.

## Missing Critical Features

### No user authentication/authorization

- Problem: The entire application has no authentication system. Any user with access to the backend can access all endpoints, manage all models (including viewing API keys via the creative-models single-GET endpoint), create/publish articles, manage WeChat accounts with full secret access.
- Blocks: Multi-user deployment, production SaaS offering, any kind of access control.
- Files: `backend/src/index.ts` (all routes are public)

### No CSRF protection

- Problem: CORS is configured with `credentials: true` (`backend/src/index.ts:71`), but there is no CSRF token mechanism. Any authenticated session (if auth is added later) could be exploited.
- Files: `backend/src/index.ts` (line 71)

### No artifact copy in build step for sensitive words file

- Problem: The sensitive words data file at `backend/src/data/sensitive-words.txt` is not copied to `dist/` during `tsc` build. The build script only runs `tsc` (as seen in `backend/package.json` line 7), which does not copy non-TypeScript files.
- Files: `backend/package.json` (line 7: `"build": "tsc"`)
- Impact: In production builds, the sensitive words file may not be found, causing the service to silently run without sensitive word filtering.

## Test Coverage Gaps

### No test files exist anywhere in the codebase

- Files: Entire project (backend, frontend, chrome-extension)
- What's not tested: All functionality -- API endpoints, SSE streaming, platform adapters, encryption/decryption, DB models, content conversion, hot search caching logic, sensitive word filtering, Chrome extension message handling, Vue components, Pinia stores.
- Risk: Every change is a blind deployment. The absence of any test infrastructure means regressions cannot be caught. The SSE streaming endpoint, WeChat publish flow, and platform adapters are particularly high-risk areas.
- Priority: High

### Key areas with highest risk due to lack of tests

- **SSE streaming** (`backend/src/routes/write.ts`, `backend/src/services/write-service.ts`, `backend/src/services/model-adapter.ts`): AI API calls cost money per invocation. Without tests, debugging requires actual API calls.
- **WeChat publish flow** (`backend/src/routes/wechat.ts`): The 123-line sequential flow with nested error handling is the most complex route in the codebase.
- **Encryption roundtrip** (`backend/src/services/encryption.ts`): If the encryption/decryption logic breaks (salt change, algorithm version change), all stored secrets become unrecoverable.
- **Chrome extension adapters** (`chrome-extension/src/background/adapters/*.ts`): These call undocumented platform APIs and have no automated verification.

---

*Concerns audit: 2026-04-29*
