# 掘金 (Juejin) Platform API Reference

> AI-readable comprehensive reference for the Wechatsync browser extension's Juejin platform integration.
> Adapter source: `packages/core/src/adapters/platforms/juejin.ts`

---

## 1. 平台信息

| Field | Value |
|-------|-------|
| Adapter class | `JuejinAdapter` (extends `CodeAdapter`) |
| Platform ID | `juejin` |
| Platform name | 掘金 |
| Icon URL | `https://lf-web-assets.juejin.cn/obj/juejin-web/xitu_juejin_web/static/favicons/favicon-32x32.png` |
| Homepage | `https://juejin.cn` |
| Capabilities | `article`, `draft`, `image_upload`, `categories`, `tags`, `cover` |
| Output format | `markdown` |
| Logger name | `Juejin` |
| External imports | `signAWS4`, `crc32` from `../../lib` |

**ImageX constants:**
- `IMAGEX_AID` = `'2608'` (application ID for ImageX gen_token)
- `IMAGEX_SERVICE_ID` = `'73owjymdk6'` (ImageX service ID)

---

## 2. 预处理配置 (preprocessConfig)

```typescript
readonly preprocessConfig = {
  outputFormat: 'markdown' as const,
}
```

Minimal preprocessing: only the default `processCodeBlocks: true`, `removeEmptyElements: true`, `processLazyImages: true`, etc. from `DEFAULT_PREPROCESS_CONFIG` are applied on top. No platform-specific content transformation flags are needed because Juejin accepts standard Markdown.

---

## 3. 认证机制 (checkAuth)

### API Call

| Field | Value |
|-------|-------|
| URL | `https://api.juejin.cn/user_api/v1/user/get` |
| Method | `GET` |
| Credentials | `include` |
| Headers | (none) |

### Response Parsing

**Response type:**
```typescript
interface JuejinUserResponse {
  data?: {
    user_id?: string       // User ID (existence proves auth)
    user_name?: string     // Username
    avatar_large?: string  // Large avatar URL
  }
}
```

**Auth success determination:** `data.data?.user_id` is truthy.

**User info mapping:**
- `userId` = `data.data.user_id`
- `username` = `data.data.user_name`
- `avatar` = `data.data.avatar_large`

**Auth failure determination:**
- Fetch throws -> `{ isAuthenticated: false, error: error.message }`
- `data.data?.user_id` is falsy -> `{ isAuthenticated: false }`

### CSRF Token Extraction (getCsrfToken)

Juejin uses a ByteDance web security SDK CSRF token system. The token is obtained separately:

| Field | Value |
|-------|-------|
| URL | `https://api.juejin.cn/user_api/v1/sys/token` |
| Method | `HEAD` |
| Headers | `x-secsdk-csrf-request: 1`, `x-secsdk-csrf-version: 1.2.10` |
| Credentials | `include` |

**Token extraction from response headers:**
```typescript
const wareToken = response.headers.get('x-ware-csrf-token')
```

**Token format:** `"0,{actual_token},86370000,success,{session_id}"` (comma-separated)

**Parsing:** `wareToken.split(',')[1]` extracts the actual CSRF token from index 1.

**Caching:** The token is cached in `this.cachedCsrfToken`. On subsequent calls, the cached value is returned immediately without a new HEAD request.

---

## 4. Header 规则 (HEADER_RULES)

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://api.juejin.cn/*',
    headers: {
      'Origin': 'https://juejin.cn',
      'Referer': 'https://juejin.cn/',
    },
    resourceTypes: ['xmlhttprequest'],
  },
  {
    urlFilter: '*://imagex.bytedanceapi.com/*',
    headers: {
      'Origin': 'https://juejin.cn',
      'Referer': 'https://juejin.cn/',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

The `Origin` and `Referer` headers are injected into both the Juejin API and ImageX API domains to satisfy CORS and anti-CSRF checks.

---

## 5. 发布流程 (publish)

### Step 1: Obtain CSRF Token

```typescript
const csrfToken = await this.getCsrfToken()
```

See Section 3 above for the CSRF token retrieval mechanism.

### Step 2: Process Markdown Content

The adapter uses preprocessed markdown from `article.markdown`. If empty, falls back to empty string.

Images in the markdown (`![alt](url)` syntax) are processed via `processImages()` with the following skip patterns:
- Domains containing: `juejin.cn`, `p1-juejin`, `p3-juejin`, `p6-juejin`, `p9-juejin`, `byteimg.com`

### Step 3: Create Draft

| Field | Value |
|-------|-------|
| URL | `https://api.juejin.cn/content_api/v1/article_draft/create` |
| Method | `POST` |
| Credentials | `include` |
| Headers | `Content-Type: application/json`, `x-secsdk-csrf-token: {csrfToken}` |

**Request body:**
```json
{
  "brief_content": "",
  "category_id": "0",
  "cover_image": "",
  "edit_type": 10,
  "html_content": "deprecated",
  "link_url": "",
  "mark_content": "<article.markdown>",
  "tag_ids": [],
  "title": "<article.title>"
}
```

**Field descriptions:**
| Field | Value | Notes |
|-------|-------|-------|
| `brief_content` | `""` | Summary/abstract (empty) |
| `category_id` | `"0"` | Category ID (0 = default/unspecified) |
| `cover_image` | `""` | Cover image URL (empty) |
| `edit_type` | `10` | Editor type (10 = Markdown editor) |
| `html_content` | `"deprecated"` | Legacy field, always "deprecated" |
| `link_url` | `""` | External link (empty) |
| `mark_content` | markdown | The full markdown content |
| `tag_ids` | `[]` | Tag IDs (empty array) |
| `title` | `article.title` | Article title |

### Step 4: Parse Response

**Response type:**
```typescript
interface CreateDraftResponse {
  data?: {
    id?: string           // Draft ID
  }
  err_msg?: string        // Business error message
  err_no?: number         // Business error code (0 = success)
}
```

**Success:** response.status is OK AND `data.err_no` is `0` (or undefined) AND `data.data?.id` is truthy.

**Failure conditions:**
- HTTP error status -> `创建草稿失败: {status} - {responseText}`
- Non-JSON response -> `创建草稿失败: 响应不是有效 JSON`
- `data.err_no !== 0` -> `{data.err_msg}` or `创建草稿失败: 错误码 {err_no}`
- No `data.data?.id` -> `{data.err_msg}` or `创建草稿失败: 无效响应`

### Step 5: Construct Result

```typescript
const draftUrl = `https://juejin.cn/editor/drafts/${draftId}`

return {
  platform: 'juejin',
  success: true,
  postId: draftId,          // The draft ID string
  postUrl: draftUrl,        // Draft editor URL
  draftOnly: options?.draftOnly ?? true,
  timestamp: Date.now(),
}
```

---

## 6. 图片上传

Juejin uses ByteDance's **ImageX** image service with an **AWS Signature V4** authentication flow. All images are uploaded to ByteDance TOS (Toutiao Object Storage).

### 6.1 ImageX Constants

```
IMAGEX_AID = '2608'
IMAGEX_SERVICE_ID = '73owjymdk6'
```

A UUID is generated at adapter instantiation:
```typescript
function generateUUID(): string {
  return 'xxxxxxxxxxxxxxxx'.replace(/x/g, () =>
    Math.floor(Math.random() * 16).toString(16)
  ) + Date.now().toString()
}
```

### 6.2 URL Upload (uploadImageByUrl)

Handles both remote URLs and data URIs.

**Data URI detection:** If `src.startsWith('data:')`, fetches as Blob and proceeds to binary upload.

**Remote URL download:** Uses `this.runtime.fetch(src, { method: 'GET' })`. If download fails (non-OK status), returns `{ url: src }` (keeps original URL as fallback).

**Error handling:** On any failure, returns `{ url: src }` (silently keeps original image URL). No exception is thrown from this method.

### 6.3 Binary Upload (uploadImageBinaryInternal)

Complete ImageX upload flow:

#### Step 1: Get ImageX Token (getImageXToken)

| Field | Value |
|-------|-------|
| URL | `https://api.juejin.cn/imagex/v2/gen_token?aid=2608&uuid={uuid}&client=web` |
| Method | `GET` |
| Credentials | `include` |
| Headers | `Content-Type: application/json` |

**Response type:**
```typescript
interface ImageXTokenResponse {
  data?: {
    token: {
      AccessKeyId: string         // AWS Access Key ID
      SecretAccessKey: string     // AWS Secret Access Key
      SessionToken: string        // AWS STS Session Token
      ExpiredTime: string         // ISO date: "2026-01-14T00:15:24+08:00"
      CurrentTime: string         // Current server time (ISO)
    }
  }
  err_no?: number
  err_msg?: string
}
```

**Token caching:** The token is cached and reused. Cache validity check: `Date.now() < this.imageXTokenExpiry - 60000` (60-second safety margin before expiry). ExpiredTime is parsed via `new Date(tokenData.ExpiredTime).getTime()`.

**Internal token type:**
```typescript
interface ImageXToken {
  AccessKeyId: string
  SecretAccessKey: string
  SessionToken: string
  ExpiredTime: number  // Unix timestamp in milliseconds
}
```

#### Step 2: Apply for Upload (applyImageUpload)

| Field | Value |
|-------|-------|
| URL | `https://imagex.bytedanceapi.com/?Action=ApplyImageUpload&Version=2018-08-01&ServiceId=73owjymdk6` |
| Method | `GET` |
| Signing | AWS4-HMAC-SHA256 |

**AWS4 signing parameters:**
```typescript
{
  method: 'GET',
  url: '<the full URL>',
  accessKeyId: token.AccessKeyId,
  secretAccessKey: token.SecretAccessKey,
  securityToken: token.SessionToken,
  region: 'cn-north-1',
  service: 'imagex',
}
```

The signed headers (authorization, x-amz-date, x-amz-security-token) are spread into the request headers.

**Response type:**
```typescript
interface ImageXApplyUploadResponse {
  ResponseMetadata: {
    RequestId: string
    Action: string
    Version: string
    Service: string
    Region: string
  }
  Result: {
    RequestId: string
    UploadAddress: {
      StoreInfos: Array<{
        StoreUri: string     // Object path in TOS bucket
        Auth: string         // Pre-signed authorization for PUT
        UploadID: string     // Upload identifier
      }>
      UploadHosts: string[]  // TOS upload hostnames
      SessionKey: string     // Session key for commit step
    }
  }
}
```

The first element of `StoreInfos` and `UploadHosts` is used.

#### Step 3: Upload to TOS (uploadToTOS)

| Field | Value |
|-------|-------|
| URL | `https://{UploadHosts[0]}/{StoreInfos[0].StoreUri}` |
| Method | `PUT` |
| Body | Raw binary Blob |

**Headers:**
| Header | Value |
|--------|-------|
| `Authorization` | `StoreInfos[0].Auth` (pre-signed, from apply step) |
| `Content-Type` | `file.type` or `application/octet-stream` |
| `Content-CRC32` | CRC32 checksum of file content |

**CRC32 computation:**
```typescript
const arrayBuffer = await file.arrayBuffer()
const uint8Array = new Uint8Array(arrayBuffer)
const crc32Value = crc32(uint8Array)  // Returns 8-char lowercase hex string
```

The CRC32 algorithm is a standard CRC-32/ISO-HDLC implementation with:
- Initial value: `0xFFFFFFFF`
- Polynomial: `0xEDB88320` (reflected)
- Final XOR: `0xFFFFFFFF`
- Output: hex string, zero-padded to 8 chars

#### Step 4: Commit Upload (commitImageUpload)

| Field | Value |
|-------|-------|
| URL | `https://imagex.bytedanceapi.com/?Action=CommitImageUpload&Version=2018-08-01&SessionKey={encodedSessionKey}&ServiceId=73owjymdk6` |
| Method | `POST` |
| Signing | AWS4-HMAC-SHA256 (same params as apply, but method='POST') |

**Note:** `SessionKey` is URL-encoded via `encodeURIComponent()`.

**Headers:**
- `authorization` (from AWS4 signing)
- `x-amz-date` (from AWS4 signing)
- `x-amz-security-token` (from AWS4 signing)
- `Content-Length: 0` (empty POST body)

**Response type:**
```typescript
interface ImageXCommitUploadResponse {
  ResponseMetadata: {
    RequestId: string
    Action: string
    Version: string
    Service: string
    Region: string
  }
  Result: {
    RequestId: string
    Results: Array<{
      Uri: string           // Object URI in TOS
      UriStatus: number     // Status code
    }>
    PluginResult: Array<{
      FileName: string
      ImageUri: string
      ImageWidth: number
      ImageHeight: number
      ImageMd5: string
      ImageFormat: string   // e.g., "jpeg", "png"
      ImageSize: number     // File size in bytes
    }>
  }
}
```

#### Step 5: Get Image URL (getImageUrl)

| Field | Value |
|-------|-------|
| URL | `https://api.juejin.cn/imagex/v2/get_img_url?aid=2608&uuid={uuid}&uri={encodedUri}&img_type=private` |
| Method | `GET` |
| Credentials | `include` |
| Headers | `Content-Type: application/json` |

**Note:** The `uri` parameter comes from `StoreInfos[0].StoreUri` (from the apply step).

**Response type:**
```typescript
interface GetImageUrlResponse {
  data?: {
    main_url?: string    // Primary image URL
    backup_url?: string  // Backup image URL
  }
  err_no?: number        // 0 = success
  err_msg?: string
}
```

**Success:** `err_no` is 0 AND (`data?.main_url` or `data?.backup_url`) is truthy. Returns `main_url` (preferred) or `backup_url`.

### 6.4 AWS Signature V4 Implementation Details

Full implementation is in `packages/core/src/lib/aws4.ts`.

**Algorithm:** `AWS4-HMAC-SHA256`

**Canonical Request format:**
```
{METHOD}\n
{path}\n
{canonicalQueryString}\n
{canonicalHeaders}\n
{signedHeaders}\n
{payloadHash}
```

**String to Sign:**
```
AWS4-HMAC-SHA256\n
{amzDate}\n
{dateStamp}/{region}/{service}/aws4_request\n
{canonicalRequestHash}
```

**Signing key derivation:**
```
kDate    = HMAC-SHA256("AWS4" + secretAccessKey, dateStamp)
kRegion  = HMAC-SHA256(kDate, region)
kService = HMAC-SHA256(kRegion, service)
kSigning = HMAC-SHA256(kService, "aws4_request")
```

**Authorization header:**
```
AWS4-HMAC-SHA256 Credential={accessKeyId}/{dateStamp}/{region}/{service}/aws4_request, SignedHeaders={signedHeaders}, Signature={hexSignature}
```

**Query string canonicalization:** Parameters are sorted alphabetically by key and each `key=value` pair is individually `encodeURIComponent`-encoded.

**Date formats:**
- `amzDate`: `YYYYMMDD'T'HHmmss'Z'` (ISO 8601 without separators)
- `dateStamp`: `YYYYMMDD`

---

## 7. 平台特有处理逻辑

### 7.1 UUID Generation

A UUID-like string is generated once per adapter instance using:
```typescript
'xxxxxxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16))
+ Date.now().toString()
```
This produces a ~29-character unique identifier used for the ImageX `uuid` and `client` query parameters.

### 7.2 getCategories

Juejin is the only adapter among the 5 that implements `getCategories()`.

| Field | Value |
|-------|-------|
| URL | `https://api.juejin.cn/tag_api/v1/query_category_briefs` |
| Method | `GET` |
| Credentials | `include` |

**Response type:**
```typescript
interface CategoryBriefResponse {
  data?: Array<{
    category_id: string
    category_name: string
  }>
}
```

**Mapping:**
```typescript
data.map(c => ({
  id: c.category_id,
  name: c.category_name,
}))
```

### 7.3 Image Upload Fallback

The `uploadImageByUrl` method never throws. On any failure (download error, upload error, invalid token), it returns `{ url: src }` (the original URL). This ensures that image upload failures do not block the publish flow.

---

## 8. 错误码映射

Juejin's adapter does not have an explicit error code mapping table. All errors are handled as exceptions with Chinese-language messages:

| Condition | Error Message |
|-----------|---------------|
| CSRF token not in response headers | `Failed to get CSRF token` |
| CSRF token format invalid | `Invalid CSRF token format` |
| Draft creation HTTP failure | `创建草稿失败: {status} - {responseText}` |
| Draft creation non-JSON response | `创建草稿失败: 响应不是有效 JSON` |
| Draft creation business error | `{data.err_msg}` or `创建草稿失败: 错误码 {err_no}` |
| Draft creation missing ID | `{data.err_msg}` or `创建草稿失败: 无效响应` |
| ImageX token fetch error | `{data.err_msg}` or `Failed to get ImageX token: err_no={err_no}` |
| ImageX token invalid response | `Invalid ImageX token response: {responseText}` |
| ImageX gen_token non-JSON | `Invalid JSON response from gen_token: {responseText}` |
| ApplyImageUpload failure | `Failed to apply image upload` |
| TOS upload HTTP failure | `TOS upload failed: {status} {text}` |
| CommitImageUpload failure | `Failed to commit image upload` |
| Get image URL failure | `{data.err_msg}` or `Failed to get image URL` |
| Get image URL invalid response | `Invalid image URL response` |
| checkAuth network failure | `{error.message}` |
