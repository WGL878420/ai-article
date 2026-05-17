# MetaWeblog / Typecho (XML-RPC)

## Overview

- NOT a `CodeAdapter` subclass. This is a module exporting standalone functions.
- Supports both standard MetaWeblog API and Typecho-specific endpoints.
- Protocol: XML-RPC (XML over HTTP POST)
- Content-Type: `text/xml`
- Standard MetaWeblog endpoint: `{siteUrl}/xmlrpc.php`
- Typecho endpoint: `{siteUrl}/action/xmlrpc`

## Credentials Interface

```ts
interface MetaWeblogCredentials {
  url: string
  username: string
  password: string
  endpoint?: string   // optional; if not provided, defaults to {url}/xmlrpc.php
}
```

## Image Upload Result

```ts
interface ImageUploadResult {
  url: string
}
```

---

## XML Construction (differs from WordPress)

Key differences from the WordPress XML-RPC module:

1. Uses `<i4>` type instead of `<int>` for numbers -- better compatibility with older XML-RPC implementations.
2. Compact XML format: no whitespace between tags, no `encoding="UTF-8"` in the XML declaration.
3. Booleans are handled as a top-level type in `buildXmlRpcRequest` (WordPress only handled them inside structs).

### escapeXml(str: string): string

```ts
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
```

### buildXmlRpcRequest(method: string, params: unknown[]): string

Builds a COMPACT XML-RPC methodCall. No extra whitespace between tags.

Parameter type coercion:

| JavaScript Type       | XML-RPC Type   |
|-----------------------|----------------|
| string                | `<string>`     |
| number                | `<i4>`         |
| boolean               | `<boolean>`    |
| object (non-null)     | `<struct>`     |
| fallback              | `<string>`     |

Output format (compact, single line):

```xml
<?xml version="1.0"?><methodCall><methodName>{method}</methodName><params>{paramXml}</params></methodCall>
```

### objectToXmlRpcStruct(obj: Record<string, unknown>): string

Converts an object to `<member>` elements:

| JavaScript Type       | XML-RPC Type   |
|-----------------------|----------------|
| string                | `<string>`     |
| number                | `<i4>`         |
| boolean               | `<boolean>`    |
| Uint8Array            | `<base64>`     |
| other                 | `<string>`     |

### arrayBufferToBase64(buffer: Uint8Array): string

```ts
function arrayBufferToBase64(buffer: Uint8Array): string {
  let binary = ''
  const len = buffer.byteLength
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(buffer[i])
  }
  return btoa(binary)
}
```

---

## XML Parsing

### parseXmlRpcResponse(xml: string)

```ts
{ success: boolean; value?: unknown; error?: string }
```

Logic (handles `<i4>` in addition to `<int>` and `<string>`):

1. If `<fault>` present: extract error via `/<string>([^<]+)<\/string>/`. Return `{ success: false, error: ... }`.
2. Try matching `<string>` values: `/<string>([^<]*)<\/string>/`
3. Try matching `<int>` values: `/<int>([^<]*)<\/int>/`
4. Try matching `<i4>` values: `/<i4>([^<]*)<\/i4>/`
5. If `<array>` or `<struct>` present: return `{ success: true, value: {} }`.
6. Default: `{ success: true }`.

### extractLatestPostId(xml: string): string | null

Used when Typecho returns `postId=0`. Extracts the first `postid` field from a `metaWeblog.getRecentPosts` response:

```ts
const postIdMatch = xml.match(
  /<name>postid<\/name>\s*<value>(?:<string>)?([^<]+)(?:<\/string>)?<\/value>/
)
return postIdMatch ? postIdMatch[1] : null
```

### getLatestPostId(credentials, endpoint)

```ts
async function getLatestPostId(
  credentials: MetaWeblogCredentials,
  endpoint: string
): Promise<string | null>
```

1. Builds an XML-RPC request for `metaWeblog.getRecentPosts` with params: `[0, username, password, 1]` (blogId=0, numberOfPosts=1).
2. POSTs to the given endpoint.
3. Calls `extractLatestPostId(xml)` on the response.
4. Returns the post ID or null.

---

## Endpoint Resolution

### getEndpoint(credentials: MetaWeblogCredentials): string

```ts
function getEndpoint(credentials: MetaWeblogCredentials): string {
  if (credentials.endpoint) {
    return credentials.endpoint
  }
  return credentials.url.replace(/\/$/, '') + '/xmlrpc.php'
}
```

If the user provides a custom `endpoint` in credentials, use it. Otherwise, default to `/xmlrpc.php`.

---

## MIME to Extension Map

```ts
const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/bmp': 'bmp',
  'image/svg+xml': 'svg',
}
```

### generateImageFilename(mimeType: string): string

```ts
function generateImageFilename(mimeType: string): string {
  const ext = MIME_TO_EXT[mimeType] || 'png'
  return `image_${Date.now()}.${ext}`
}
```

---

## Retry Constants

```ts
const MAX_RETRY_ATTEMPTS = 10
const RETRY_DELAY_MS = 1000   // base delay, multiplied by attempt number
```

### delay(ms: number): Promise<void>

```ts
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
```

---

## testConnection(credentials: MetaWeblogCredentials)

### Signature

```ts
async function testConnection(
  credentials: MetaWeblogCredentials
): Promise<{ success: boolean; error?: string }>
```

### Logic

1. Resolve endpoint via `getEndpoint(credentials)`.
2. Build XML-RPC for `blogger.getUsersBlogs`:

```xml
<?xml version="1.0"?><methodCall><methodName>blogger.getUsersBlogs</methodName><params><param><value><string></string></value></param><param><value><string>{username}</string></value></param><param><value><string>{password}</string></value></param></params></methodCall>
```

Parameters: `['', username, password]` -- the first parameter (appKey) is an empty string (not used but required by the spec).

3. POST to the endpoint with `Content-Type: text/xml`.
4. Check response ok, parse XML, return result.
5. On catch: return error.

---

## testTypechoConnection(credentials: MetaWeblogCredentials)

### Signature

```ts
async function testTypechoConnection(
  credentials: MetaWeblogCredentials
): Promise<{ success: boolean; error?: string }>
```

### Logic

1. Hardcodes endpoint: `credentials.url.replace(/\/$/, '') + '/action/xmlrpc'` (ignores `credentials.endpoint`).
2. Uses `metaWeblog.getUsersBlogs` (instead of `blogger.getUsersBlogs`).
3. Parameters: `['', username, password]` -- appKey is empty string.
4. POST, parse, return.

---

## uploadImage(credentials, imageData, filename, mimeType)

### Signature

```ts
async function uploadImage(
  credentials: MetaWeblogCredentials,
  imageData: Uint8Array,
  filename: string,
  mimeType: string
): Promise<{ success: boolean; url?: string; error?: string }>
```

### Logic

1. Resolve endpoint via `getEndpoint(credentials)`.
2. Build the media object. **Sends BOTH `bits` and `bytes`** for maximum compatibility:

```ts
const mediaObject: Record<string, unknown> = {
  name: filename,
  type: mimeType,
  bits: imageData,       // standard MetaWeblog field (Uint8Array -> <base64>)
  bytes: imageData,      // Typecho field (Uint8Array -> <base64>)
}
```

3. Uses `metaWeblog.newMediaObject` (standard MetaWeblog API, also supported by WordPress).
4. Parameters: `[0, username, password, mediaObject]` -- blogId is 0.

```
Method:  POST
URL:     {endpoint}
Headers: Content-Type: text/xml
Body:    XML-RPC methodCall for metaWeblog.newMediaObject
```

5. Parse response XML. Extract URL via regex:

```ts
/<name>url<\/name>\s*<value>(?:<string>)?([^<]+)(?:<\/string>)?<\/value>/
```

6. Check for fault. Return `{ success: true, url: ... }` or error.

---

## uploadTypechoImage(credentials, imageData, filename, mimeType)

### Signature

```ts
async function uploadTypechoImage(
  credentials: MetaWeblogCredentials,
  imageData: Uint8Array,
  filename: string,
  mimeType: string
): Promise<{ success: boolean; url?: string; error?: string }>
```

### Logic

1. Hardcodes endpoint: `credentials.url.replace(/\/$/, '') + '/action/xmlrpc'`.
2. Same media object construction as `uploadImage` (both `bits` and `bytes`).
3. Uses `metaWeblog.newMediaObject` with params: `[0, username, password, mediaObject]`.
4. Same URL extraction and error handling as `uploadImage`.

---

## uploadImageByUrl(credentials, imageUrl, signal?)

### Signature

```ts
async function uploadImageByUrl(
  credentials: MetaWeblogCredentials,
  imageUrl: string,
  signal?: AbortSignal
): Promise<ImageUploadResult | null>
```

Identical retry logic to the WordPress version:

1. Loop from attempt 1 to `MAX_RETRY_ATTEMPTS` (10).
2. Check `signal?.aborted` -- return null if canceled.
3. Call `doUploadImageByUrl(credentials, imageUrl, signal)`.
4. On success: return result (log if retry was needed).
5. On failure: apply exponential backoff `RETRY_DELAY_MS * attempt`.
6. After all retries: log and return null.

### doUploadImageByUrl(credentials, imageUrl, signal?)

1. Create `AbortController`, 30-second timeout.
2. Chain external signal if provided.
3. Download image via `fetch(imageUrl, { signal })`.
4. Clear timeout on response.
5. Check response ok, get blob, convert to `Uint8Array`.
6. Get MIME type (`blob.type || 'image/jpeg'`), generate filename.
7. Call `uploadImage(credentials, imageData, filename, mimeType)`.
8. If upload succeeds with URL: return `{ url }`.
9. Otherwise: log and return null (triggers retry).
10. On error: clear timeout, re-throw (triggers retry).

---

## processArticleImages(credentials, content, onProgress?, signal?)

### Signature

```ts
async function processArticleImages(
  credentials: MetaWeblogCredentials,
  content: string,
  onProgress?: (current: number, total: number) => void,
  signal?: AbortSignal
): Promise<{ content: string; failedImages: number }>
```

### Logic (identical to WordPress version)

1. Extract all images: HTML via `/<img[^>]+src="([^"]+)"[^>]*>/gi`, Markdown via `parseMarkdownImages(content)`.
2. No images: return `{ content, failedImages: 0 }`.
3. For each image:
   - Check abort signal.
   - Skip empty src and `data:` URIs.
   - Skip same-domain images (hostname matches `credentials.url` hostname).
   - Deduplicate via `uploadedMap`.
   - Upload via `uploadImageByUrl(credentials, src, signal)`.
   - On success: replace in content, add to map.
   - On failure: increment `failedImages`, skip, continue.
   - 300ms delay between uploads.
   - Call `onProgress?.(processed, matches.length)`.
4. Return `{ content: result, failedImages }`.

---

## publish(credentials, article, options?)

### Signature

```ts
async function publish(
  credentials: MetaWeblogCredentials,
  article: { title: string; content: string },
  options?: {
    draftOnly?: boolean
    processImages?: boolean
    onImageProgress?: (current: number, total: number) => void
  }
): Promise<{
  success: boolean
  postId?: string
  postUrl?: string
  message?: string
  error?: string
}>
```

### Logic

1. Resolve endpoint via `getEndpoint(credentials)`.
2. Image processing (if `options?.processImages !== false`):
   - Calls `processArticleImages(credentials, content, options?.onImageProgress)`.
   - Updates content, captures `failedImages`.

3. Build post struct:

```ts
const post = {
  title: article.title,
  description: content,     // MetaWeblog uses 'description' instead of 'post_content'
  categories: [],
}
```

4. Build XML-RPC for `metaWeblog.newPost`:

Parameters: `['0', username, password, post, !options?.draftOnly]`

- blogId is the **string `'0'`** (not number 0 -- different from Typecho).
- `publish` flag: `true` if NOT draftOnly, `false` if draftOnly.

5. POST, parse response.

6. Build URLs:

```ts
const baseUrl = credentials.url.replace(/\/$/, '')
const postUrl = options?.draftOnly
  ? `${baseUrl}/admin/manage-posts.php?cid=${postId}`
  : `${baseUrl}/archives/${postId}/`
```

7. Add message if failed images: `"{n} 张图片上传失败"`.

8. Return: `{ success: true, postId, postUrl, message }`.

---

## publishToTypecho(credentials, article, options?)

### Signature

```ts
async function publishToTypecho(
  credentials: MetaWeblogCredentials,
  article: { title: string; content: string },
  options?: {
    draftOnly?: boolean
    processImages?: boolean
    onImageProgress?: (current: number, total: number) => void
    signal?: AbortSignal
  }
): Promise<{
  success: boolean
  postId?: string
  postUrl?: string
  message?: string
  error?: string
}>
```

### Logic

1. Hardcode endpoint: `credentials.url.replace(/\/$/, '') + '/action/xmlrpc'`.
2. Create Typecho-specific credentials for image processing:

```ts
const typechoCredentials = { ...credentials, endpoint }
```

3. Image processing (if `options?.processImages !== false`):
   - Calls `processArticleImages(typechoCredentials, content, options?.onImageProgress, options?.signal)`.
   - Updates content, captures `failedImages`.

4. Build post struct:

```ts
const post = {
  title: article.title,
  description: content.trim(),    // Typecho: content is trimmed
}
```

Note: Typecho post does NOT include `categories` (unlike generic MetaWeblog).

5. Build XML-RPC for `metaWeblog.newPost`:

Parameters: `[0, username, password, post, false]`

- blogId is the **number `0`** (not string `'0'` -- different from generic MetaWeblog).
- publish flag is **fixed to `false`** (always save as draft/unpublished in Typecho).

6. POST, parse response.

7. **Typecho postId=0 handling:**

```ts
let postId = String(result.value)

if (!postId || postId === '0') {
  const latestId = await getLatestPostId(credentials, endpoint)
  if (latestId) {
    postId = latestId
  }
}
```

Typecho's `metaWeblog.newPost` can return `"0"` even on success. The code queries `metaWeblog.getRecentPosts` with `numberOfPosts=1` to get the actual post ID.

8. Build URL:

```ts
if (postId && postId !== '0') {
  postUrl = `${baseUrl}/admin/write-post.php?cid=${postId}`
} else {
  postUrl = `${baseUrl}/admin/manage-posts.php`    // fallback
}
```

9. Return: `{ success: true, postId, postUrl, message }`.

---

## URL Formats

### MetaWeblog (generic)

| Type       | URL                                                  |
|------------|------------------------------------------------------|
| Draft      | `{siteUrl}/admin/manage-posts.php?cid={postId}`      |
| Published  | `{siteUrl}/archives/{postId}/`                       |

### Typecho

| Type       | URL                                                  |
|------------|------------------------------------------------------|
| Draft      | `{siteUrl}/admin/write-post.php?cid={postId}`        |
| Fallback   | `{siteUrl}/admin/manage-posts.php` (if postId is 0)  |

---

## XML-RPC Methods Used

| Function                | XML-RPC Method              | Parameters                                          |
|-------------------------|-----------------------------|-----------------------------------------------------|
| testConnection          | blogger.getUsersBlogs       | '', username, password                              |
| testTypechoConnection   | metaWeblog.getUsersBlogs    | '', username, password                              |
| uploadImage             | metaWeblog.newMediaObject   | 0, username, password, {name, type, bits, bytes}    |
| uploadTypechoImage      | metaWeblog.newMediaObject   | 0, username, password, {name, type, bits, bytes}    |
| publish                 | metaWeblog.newPost          | '0', username, password, {title, description, categories}, publish_flag |
| publishToTypecho        | metaWeblog.newPost          | 0, username, password, {title, description}, false  |
| getLatestPostId         | metaWeblog.getRecentPosts   | 0, username, password, 1                            |

---

## Key differences from WordPress XML-RPC

1. **Type coercion**: Uses `<i4>` for numbers instead of `<int>` (wider compatibility).
2. **Compact XML**: No whitespace between tags, no `encoding="UTF-8"`.
3. **Boolean top-level handling**: `buildXmlRpcRequest` handles boolean params (WordPress only handled them inside structs).
4. **Media object**: Sends BOTH `bits` and `bytes` fields for maximum compatibility (Typecho expects `bytes`).
5. **API method**: Uses `metaWeblog.newMediaObject` instead of `wp.uploadFile` (works on both MetaWeblog and WordPress).
6. **BlogId type**: Generic MetaWeblog uses string `'0'`, Typecho uses number `0`.
7. **Typecho postId workaround**: Queries `getRecentPosts` when `newPost` returns 0.
8. **Fixed publish=false on Typecho**: Always saves as unpublished/draft.
9. **Content trimming**: Typecho trims content (`content.trim()`).
10. **No categories in Typecho post**: Generic MetaWeblog includes `categories: []` in the post struct.

---

## Shared Retry Infrastructure (identical to WordPress)

Both MetaWeblog and WordPress share the same retry pattern:

- `MAX_RETRY_ATTEMPTS = 10`
- `RETRY_DELAY_MS = 1000` base, exponential backoff (`delayMs = attempt * RETRY_DELAY_MS`)
- 30-second timeout per image download
- `AbortSignal` support for cancellation
- Skip same-domain images
- Skip empty src and data URIs
- Deduplicate by source URL
- 300ms delay between consecutive uploads (rate limiting)
- Failed images are skipped (original URL kept) rather than failing the entire publish
