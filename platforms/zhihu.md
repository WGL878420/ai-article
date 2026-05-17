# 知乎 (Zhihu) Platform API Reference

> AI-readable comprehensive reference for the Wechatsync browser extension's Zhihu platform integration.
> Adapter source: `packages/core/src/adapters/platforms/zhihu.ts`

---

## 1. 平台信息

| Field | Value |
|-------|-------|
| Adapter class | `ZhihuAdapter` (extends `CodeAdapter`) |
| Platform ID | `zhihu` |
| Platform name | 知乎 |
| Icon URL | `https://static.zhihu.com/static/favicon.ico` |
| Homepage | `https://www.zhihu.com` |
| Capabilities | `article`, `draft`, `image_upload`, `tags`, `cover` |
| Output format | `html` |
| Logger name | `Zhihu` |
| External dependency | `js-md5` (imported as `jsMd5` function) |

---

## 2. 预处理配置 (preprocessConfig)

```typescript
readonly preprocessConfig = {
  outputFormat: 'html' as const,
  removeSpecialTags: true,
  removeSpecialTagsWithParent: true,
  processCodeBlocks: true,
  convertSectionToDiv: true,
  removeTrailingBr: true,
  unwrapSingleChildContainers: true,
  unwrapNestedFigures: true,
  compactHtml: true,
  removeEmptyLines: true,
  removeEmptyDivs: true,
  removeNestedEmptyContainers: true,
}
```

**Field semantics:**
- `removeSpecialTags`: removes WeChat-specific tags (e.g., `mpprofile`, `qqmusic`)
- `removeSpecialTagsWithParent`: when removing a special tag, also removes its parent element (Zhihu-specific requirement to prevent orphan containers)
- `convertSectionToDiv`: `<section>` is converted to `<div>` because Zhihu's Draft.js editor does not recognize `<section>`
- `removeTrailingBr`: removes trailing `<br>` tags at the end of block elements (avoids Draft.js creating empty paragraphs)
- `unwrapSingleChildContainers`: if a container (div/section) has exactly one child element, remove the wrapper and keep only the child
- `unwrapNestedFigures`: `<figure>` wrapped inside another `<figure>` will be unwrapped (only the inner content is kept)
- `compactHtml`: removes whitespace between HTML tags to prevent the ProseMirror/Draft.js editor from generating unwanted blank text nodes

---

## 3. 认证机制 (checkAuth)

### API Call

| Field | Value |
|-------|-------|
| URL | `https://www.zhihu.com/api/v4/me` |
| Method | `GET` |
| Credentials | `include` (browser cookies sent automatically) |
| Headers | `x-requested-with: fetch` |

### Response Parsing

**Response type:**
```typescript
interface ZhihuMeResponse {
  id?: string        // User ID (existence proves authentication)
  name?: string      // Display name
  avatar_url?: string // Avatar image URL
}
```

**Auth success determination:** `data.id` is truthy (a non-empty string).

**User info mapping:**
- `userId` = `data.id`
- `username` = `data.name`
- `avatar` = `data.avatar_url`

**Auth failure determination:**
- The fetch throws an exception (network error / CORS / not logged in) -> `isAuthenticated: false` with error message
- The response JSON has no `id` field -> `isAuthenticated: false`

No token/cookie extraction is required; authentication relies entirely on browser cookies sent via `credentials: 'include'`.

---

## 4. Header 规则 (HEADER_RULES)

The adapter registers declarative `declarativeNetRequest` rules to inject the `x-requested-with: fetch` header. Zhihu's backend API rejects requests without this header.

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://www.zhihu.com/api/*',
    headers: { 'x-requested-with': 'fetch' },
    resourceTypes: ['xmlhttprequest'],
  },
  {
    urlFilter: '*://zhuanlan.zhihu.com/api/*',
    headers: { 'x-requested-with': 'fetch' },
    resourceTypes: ['xmlhttprequest'],
  },
  {
    urlFilter: '*://api.zhihu.com/*',
    headers: { 'x-requested-with': 'fetch' },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

These rules apply only to `xmlhttprequest` resource types. They are added before any publish operation via `withHeaderRules()` and automatically removed after completion.

---

## 5. 发布流程 (publish)

The publish flow creates a draft on Zhihu's Zhuanlan (专栏) platform. Only draft creation and update are performed; no auto-publish step exists.

### Step 1: Create Draft

| Field | Value |
|-------|-------|
| URL | `https://zhuanlan.zhihu.com/api/articles/drafts` |
| Method | `POST` |
| Credentials | `include` |
| Headers | `Content-Type: application/json`, `x-requested-with: fetch` |

**Request body:**
```json
{
  "title": "<article.title>",
  "content": "",
  "delta_time": 0
}
```

- `title`: the article title from `article.title`
- `content`: always empty string initially (content is uploaded in step 4)
- `delta_time`: always `0`, represents editing duration

**Response parsing:**

The adapter first reads the response as text, then attempts JSON parsing:

```typescript
interface CreateDraftResponse {
  id?: string  // Draft ID (required for subsequent steps)
}
```

**Success:** response status is OK (2xx) AND `createData.id` is truthy.

**Failure:** throws Error with status code and response text preview.

On success, extracts `draftId = createData.id`.

### Step 2: Process Content

The adapter uses preprocessed HTML from `article.html`. Then:

1. **Image processing**: calls `processImages()` which finds all `<img>` tags in the HTML, skips images hosted on `zhimg.com`, `pic1.zhimg.com`, `pic2.zhimg.com`, `pic3.zhimg.com`, `pic4.zhimg.com`, and uploads all other images via `uploadImageByUrl()`.

2. **Content transformation**: calls `transformContent()` which:
   - Converts tables to Zhihu Draft.js format
   - Wraps `<img>` tags in `<figure>` elements
   - Converts `<pre><code class="language-xxx">` to `<pre lang="xxx"><code>`
   - Strips non-Zhihu `data-*` attributes (keeps `data-draft-*`)
   - Strips all `style` attributes

### Step 3: Update Draft Content

| Field | Value |
|-------|-------|
| URL | `https://zhuanlan.zhihu.com/api/articles/{draftId}/draft` |
| Method | `PATCH` |
| Credentials | `include` |
| Headers | `Content-Type: application/json`, `x-requested-with: fetch` |

**Request body:**
```json
{
  "title": "<article.title>",
  "content": "<processed HTML content>"
}
```

**Response:** The PATCH endpoint may return a 204 (no content) or other 2xx response. The adapter checks only `response.ok`. No response body is parsed from this step.

### Step 4: Construct Result

```typescript
// postId and postUrl construction:
const draftUrl = `https://zhuanlan.zhihu.com/p/${draftId}/edit`

return {
  platform: 'zhihu',
  success: true,
  postId: draftId,           // The draft ID string
  postUrl: draftUrl,         // Editor URL pattern
  draftOnly: options?.draftOnly ?? true, // Default true (only saves draft)
  timestamp: Date.now(),
}
```

**Error handling:** The entire publish flow is wrapped in `withHeaderRules()`. If any step throws, the catch block returns:
```typescript
{ platform: 'zhihu', success: false, error: error.message, timestamp: Date.now() }
```

---

## 6. 图片上传

Zhihu supports two image upload paths: URL-based upload and binary upload (for data URIs or explicit Blob uploads).

### 6.1 URL Upload (uploadImageByUrl)

This method is called by `processImages()` for each external image URL in the content.

#### Data URI detection

If `src.startsWith('data:')`, the data URI is fetched as a Blob and upload proceeds via the binary upload path (`uploadImageBinaryInternal`).

#### Remote URL upload

| Field | Value |
|-------|-------|
| URL | `https://zhuanlan.zhihu.com/api/uploaded_images` |
| Method | `POST` |
| Credentials | `include` |
| Headers | `x-requested-with: fetch`, `Content-Type: application/x-www-form-urlencoded` |
| Body | `URLSearchParams` |

**Request body (form-encoded):**
```
url=<src>&source=article
```

- `url`: the remote image URL
- `source`: always `"article"`

**Response type:**
```typescript
interface UploadedImageResponse {
  src?: string   // Zhihu-hosted image URL
  hash?: string  // Image hash
}
```

**Success:** `data.src` is truthy -> `{ url: data.src }`
**Failure:** throws `"图片上传失败"`

### 6.2 Binary Upload (uploadImageBinaryInternal)

This is the full binary upload flow used for data URIs, Blobs, and the `uploadImage()` public method.

#### Step 1: Compute MD5 Hash

```typescript
const buffer = await file.arrayBuffer()
const imageHash = jsMd5(buffer)  // Uses js-md5 library
```

#### Step 2: Request Upload Credentials

| Field | Value |
|-------|-------|
| URL | `https://api.zhihu.com/images` |
| Method | `POST` |
| Credentials | `include` |
| Headers | `Content-Type: application/json` |

**Request body:**
```json
{
  "image_hash": "<MD5 hex hash of image bytes>",
  "source": "article"
}
```

**Response type:**
```typescript
interface ImageTokenResponse {
  upload_file: {
    state: number           // 1 = image already exists, 2 = need upload
    image_id: string        // Used to poll for processing status
    object_key: string      // OSS object key (path in bucket)
  }
  upload_token: {
    access_id: string       // OSS AccessKeyId
    access_key: string      // OSS AccessKeySecret (for HMAC-SHA1 signing)
    access_token: string    // OSS SecurityToken (STS)
  }
}
```

#### Step 3: Check if Image Already Exists

If `uploadFile.state === 1`, the image has already been uploaded previously. The adapter polls for processing completion:

**Polling:**
| Field | Value |
|-------|-------|
| URL | `https://api.zhihu.com/images/{imageId}` |
| Method | `GET` |
| Credentials | `include` |

**Polling response:**
```typescript
interface ImageStatusResponse {
  status?: string          // "completed" when ready
  original_hash?: string   // The final hash used in the CDN URL
}
```

Polling loop: up to 10 retries, 1 second delay between retries. Completes when `status === 'completed'` or `original_hash` is truthy.

If the image already exists, returns: `https://pic4.zhimg.com/{original_hash}`

#### Step 4: Upload to Alibaba Cloud OSS

If the image does not exist (`state !== 1`), upload proceeds to Alibaba Cloud OSS (Object Storage Service).

**Storage details:**
- **Provider**: Alibaba Cloud OSS
- **Bucket**: `zhihu-pics`
- **Endpoint**: `https://zhihu-pics-upload.zhimg.com`
- **User-Agent**: `aliyun-sdk-js/6.8.0`

**OSS V1 Signature (manual implementation):**

The signature uses the OSS Authorization header with HMAC-SHA1.

**Canonicalized OSS Headers** (sorted alphabetically, each line ending with `\n`):
```
x-oss-date:{GMT_date_string}\nx-oss-security-token:{access_token}\nx-oss-user-agent:aliyun-sdk-js/6.8.0
```

**Canonicalized Resource:**
```
/zhihu-pics/{object_key}
```

**String to Sign (OSS V1 format):**
```
PUT\n
\n                          (Content-MD5: empty)
{content_type}\n
{GMT_date}\n
{canonicalized_oss_headers}\n
{canonicalized_resource}
```

Note: the date in the String to Sign and the `x-oss-date` header must be identical, formatted as GMT (UTC string via `Date.toUTCString()`).

**HMAC-SHA1 signing** (using Web Crypto API):
```typescript
// 1. Import key
const cryptoKey = await crypto.subtle.importKey(
  'raw',
  new TextEncoder().encode(access_key),
  { name: 'HMAC', hash: 'SHA-1' },
  false,
  ['sign']
)
// 2. Sign the string to sign
const signature = await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(stringToSign))
// 3. Base64 encode the binary signature
const base64Signature = btoa(String.fromCharCode(...new Uint8Array(signature)))
```

**Authorization header:**
```
OSS {access_id}:{base64_signature}
```

**Upload request:**
| Field | Value |
|-------|-------|
| URL | `https://zhihu-pics-upload.zhimg.com/{object_key}` |
| Method | `PUT` |
| Headers | `Content-Type: {blob.type}`, `Authorization: OSS {access_id}:{signature}`, `x-oss-date: {GMT_date}`, `x-oss-security-token: {access_token}`, `x-oss-user-agent: aliyun-sdk-js/6.8.0` |
| Body | Raw binary Blob |

**Additional dynamic header rule** (added before upload, removed after):
```typescript
{
  urlFilter: '*://zhihu-pics-upload.zhimg.com/*',
  headers: {
    'Origin': 'https://zhuanlan.zhihu.com',
    'Referer': 'https://zhuanlan.zhihu.com/',
  },
  resourceTypes: ['xmlhttprequest'],
}
```

**Success:** response.status is OK (2xx).

#### Step 5: Construct Final URL

After successful upload:
- If the file is a GIF (`file.type === 'image/gif'`), append `.gif` to the object key.
- Final URL: `https://pic4.zhimg.com/{object_key}`

Note: the object key already contains an extension for non-GIF files, but the Adapter explicitly adds `.gif` for GIFs.

#### Step 6: Wait for Image Processing (timeout handling)

```typescript
private async waitForImageReady(imageId: string): Promise<{ original_hash: string }> {
  const maxRetries = 10
  for (let i = 0; i < maxRetries; i++) {
    const response = await this.runtime.fetch(`https://api.zhihu.com/images/${imageId}`, {
      credentials: 'include',
    })
    const data = await response.json() as { status?: string; original_hash?: string }
    if (data.status === 'completed' || data.original_hash) {
      return data as { original_hash: string }
    }
    await new Promise(resolve => setTimeout(resolve, 1000))
  }
  throw new Error('Image processing timeout')
}
```

---

## 7. 平台特有处理逻辑

### 7.1 Table Transformation (transformTables)

Zhihu's Draft.js editor requires tables in a specific format.

**Step 1: Unwrap tables from `<figure>`.**
```
<figure>...<table>...</table>...</figure>  ->  <table>...</table>
```

**Step 2: Restructure tables into Zhihu Draft.js format.**

The algorithm:
1. Extract `<thead>` rows and convert `<td>` to `<th>` within them.
2. Extract `<tbody>` rows as body content.
3. If no `<tbody>`, use the entire content minus `<thead>`.
4. If no `<thead>`, check if the first row is all `<th>` (and contains no `<td>`). If so, treat it as the header row.
5. Assemble output: `<table data-draft-node="block" data-draft-type="table" data-size="normal" data-row-style="normal"><tbody>{headerRows}{bodyRows}</tbody></table>`

**Regex pattern** (high-level):
```
<table...>(content)</table>
  -> <table data-draft-node="block" data-draft-type="table" data-size="normal" data-row-style="normal">
       <tbody>{headerRows + bodyRows}</tbody>
     </table>
```

### 7.2 Image Wrapping

All `<img>` tags are wrapped in `<figure>` elements because Zhihu's Draft.js editor recognizes images only within `<figure>` tags.

```
Regex: /<img([^>]+)src="([^"]+)"([^>]*)>/gi
Replace: <figure><img$1src="$2"$3></figure>
```

### 7.3 Code Block Format

```
Regex: /<pre><code class="language-(\w+)">/gi
Replace: <pre lang="$1"><code>
```

This converts standard Prism/Highlight.js code block format to Zhihu's `lang` attribute format.

### 7.4 Style/Attribute Stripping

- All `data-*` attributes EXCEPT `data-draft-*` are removed:
  ```
  Regex: /\s*data-(?!draft)[a-z-]+="[^"]*"/gi
  Replace: "" (empty string)
  ```
- All `style` attributes are removed:
  ```
  Regex: /\s*style="[^"]*"/gi
  Replace: "" (empty string)
  ```

### 7.5 Image Skip Patterns

During image processing, the following domains are skipped (already hosted on Zhihu CDN):
- `zhimg.com`
- `pic1.zhimg.com`
- `pic2.zhimg.com`
- `pic3.zhimg.com`
- `pic4.zhimg.com`

---

## 8. 错误码映射

Zhihu's adapter does not have an explicit error code mapping. All errors are handled as exceptions with descriptive Chinese-language messages:

| Condition | Error Message |
|-----------|---------------|
| Draft creation HTTP failure | `创建草稿失败: {status} - {responseText}` |
| Draft creation non-JSON response | `创建草稿失败: 响应不是有效 JSON - {responseText}` |
| Draft creation missing ID | `创建草稿失败: 无效响应` |
| Draft update HTTP failure | `更新草稿失败: {status}` |
| Image upload failure (URL) | `图片上传失败` |
| Image already exists but processing timeout | `Image processing timeout` |
| OSS upload HTTP failure | `OSS upload failed: {status}` |
| checkAuth network failure | `{error.message}` (from caught Error) |

All publish errors are wrapped in: `{ success: false, error: error.message }`
