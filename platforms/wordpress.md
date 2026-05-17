# WordPress (XML-RPC)

## Overview

- NOT a `CodeAdapter` subclass. This is a module exporting standalone functions.
- Protocol: XML-RPC (XML over HTTP POST)
- Content-Type: `text/xml`
- Endpoint: `{siteUrl}/xmlrpc.php`

## Credentials Interface

```ts
interface WordPressCredentials {
  url: string
  username: string
  password: string
}
```

## Post Interface

```ts
interface WordPressPost {
  post_title: string
  post_content: string
  post_status: 'draft' | 'publish'
  post_type?: string
}
```

## Image Upload Result

```ts
interface ImageUploadResult {
  url: string
}
```

---

## XML Construction

### escapeXml(str: string): string

Escapes special XML characters:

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

### objectToXmlRpcStruct(obj: Record<string, unknown>): string

Converts a JavaScript object to an XML-RPC `<struct>` element. Type coercion rules:

| JavaScript Type       | XML-RPC Type   | XML Output                              |
|-----------------------|----------------|-----------------------------------------|
| string                | `<string>`     | `<string>escaped_value</string>`        |
| number                | `<int>`        | `<int>{value}</int>`                    |
| boolean               | `<boolean>`    | `<boolean>1</boolean>` or `<boolean>0</boolean>` |
| Uint8Array            | `<base64>`     | `<base64>{base64_encoded}</base64>`     |
| other object          | (recursive)    | wraps each key-value as `<member>` elements |

Output format for a struct member:

```xml
<member>
  <name>{key}</name>
  <value>{typed_xml}</value>
</member>
```

### buildXmlRpcRequest(method: string, params: unknown[]): string

Builds the complete XML-RPC methodCall document. Each parameter is wrapped in its typed value:

- `string` -> `<param><value><string>...</string></value></param>`
- `number` -> `<param><value><int>...</int></value></param>`
- `object` (non-null) -> `<param><value><struct>...</struct></value></param>`
- fallback -> `<param><value><string>...</string></value></param>`

Full output:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<methodCall>
  <methodName>{method}</methodName>
  <params>{paramXml}</params>
</methodCall>
```

### arrayBufferToBase64(buffer: Uint8Array): string

Converts a Uint8Array to a base64 string. Iterates over every byte, builds a binary string using `String.fromCharCode`, then calls `btoa()`.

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

Logic:

1. If response contains `<fault>`: extract error string via regex `/<string>([^<]+)<\/string>/`. Return `{ success: false, error: ... }`.
2. Try to extract value from `<value>...<(string|int|boolean)>value</\1>`.
3. If response contains `<struct>`: return `{ success: true, value: {} }` (structured data present).
4. Default: `{ success: true }`.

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
const RETRY_DELAY_MS = 1000   // base delay, multiplied by attempt number for exponential backoff
```

### delay(ms: number): Promise<void>

```ts
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
```

---

## testConnection(credentials: WordPressCredentials)

### Signature

```ts
async function testConnection(
  credentials: WordPressCredentials
): Promise<{ success: boolean; error?: string }>
```

### Logic

1. Construct endpoint: `credentials.url.replace(/\/$/, '') + '/xmlrpc.php'`
2. Build the XML-RPC request:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<methodCall>
  <methodName>wp.getUsersBlogs</methodName>
  <params>
    <param><value><string>{credentials.username}</string></value></param>
    <param><value><string>{credentials.password}</string></value></param>
  </params>
</methodCall>
```

3. POST to the xmlrpc.php endpoint with `Content-Type: text/xml`.
4. If response not ok, return `{ success: false, error: 'HTTP {status}' }`.
5. Parse XML response. If `parseXmlRpcResponse` returns failure, return the error.
6. On success: `{ success: true }`.
7. On catch: `{ success: false, error: (error as Error).message }`.

---

## uploadImage(credentials, imageData, filename, mimeType)

### Signature

```ts
async function uploadImage(
  credentials: WordPressCredentials,
  imageData: Uint8Array,
  filename: string,
  mimeType: string
): Promise<{ success: boolean; url?: string; error?: string }>
```

### Logic

1. Build the file data struct:

```ts
const fileData = {
  name: filename,
  type: mimeType,
  bits: imageData,       // Uint8Array -> <base64> in XML-RPC
  overwrite: true,       // boolean -> <boolean>1</boolean> in XML-RPC
}
```

2. Build XML-RPC methodCall for `wp.uploadFile` with params: `[0, username, password, fileData]`.
   - blog_id is `0` (default blog).

3. POST to xmlrpc.php.

4. Parse response XML for the URL. The response contains a `<struct>` with a `<member>` named `url`.

Regex to extract URL:

```ts
/<name>url<\/name>\s*<value>(?:<string>)?([^<]+)(?:<\/string>)?<\/value>/
```

5. If URL found: `{ success: true, url: urlMatch[1] }`.
6. If fault present: extract fault string, return error.
7. Otherwise: `{ success: false, error: '无法解析上传结果' }`.

---

## uploadImageByUrl(credentials, imageUrl, signal?)

### Signature

```ts
async function uploadImageByUrl(
  credentials: WordPressCredentials,
  imageUrl: string,
  signal?: AbortSignal
): Promise<ImageUploadResult | null>
```

### Retry loop

Loops from attempt 1 to `MAX_RETRY_ATTEMPTS` (10):

1. Check `signal?.aborted` -- return null if canceled.
2. Call `doUploadImageByUrl(credentials, imageUrl, signal)`.
3. If result is non-null, return it (logging if attempt > 1).
4. On error, store the last error and log.
5. If not the last attempt, delay for `RETRY_DELAY_MS * attempt` milliseconds (exponential backoff: 1s, 2s, 3s, ... 10s).
6. After all attempts fail, log error and return null.

### doUploadImageByUrl(credentials, imageUrl, signal?)

Internal function that performs a single upload attempt:

1. Create an `AbortController`, set a 30-second timeout via `setTimeout(() => controller.abort(), 30000)`.
2. If an external signal is provided, add an abort listener that chains to the local controller: `signal.addEventListener('abort', () => controller.abort())`.
3. Fetch the image: `fetch(imageUrl, { signal: controller.signal })`.
4. Clear the timeout on response.
5. If download fails (response not ok): log and return null (this triggers retry).
6. Convert blob to `Uint8Array`:

```ts
const blob = await response.blob()
const arrayBuffer = await blob.arrayBuffer()
const imageData = new Uint8Array(arrayBuffer)
```

7. Get MIME type from blob (default `'image/jpeg'` if empty), generate filename via `generateImageFilename`.
8. Call `uploadImage(credentials, imageData, filename, mimeType)`.
9. If upload succeeds and URL is returned, return `{ url: result.url }`.
10. If upload fails, log and return null (triggers retry).
11. On any error, clear timeout and re-throw (triggers retry).

---

## processArticleImages(credentials, content, onProgress?, signal?)

### Signature

```ts
async function processArticleImages(
  credentials: WordPressCredentials,
  content: string,
  onProgress?: (current: number, total: number) => void,
  signal?: AbortSignal
): Promise<{ content: string; failedImages: number }>
```

### Logic

1. Find all HTML images with regex: `/<img[^>]+src="([^"]+)"[^>]*>/gi`
2. Find all Markdown images using `parseMarkdownImages(content)` from `@wechatsync/core`.
3. Combine all matches into `{ full, src }` pairs.
4. If no images, return `{ content, failedImages: 0 }`.

5. For each image:
   - Check `signal?.aborted` -- if so, throw `new Error('操作已取消')`.
   - Skip empty src or `data:` URIs.
   - Skip images whose hostname matches the WordPress site domain (same-domain skip).
   - Check deduplication map (`uploadedMap`) -- if already uploaded, reuse URL.
   - Otherwise, call `uploadImageByUrl(credentials, src, signal)`.
   - On successful upload: add to map, replace the original image tag in content.
   - On upload failure: increment `failedImages`, skip the image (keep original URL), continue.
   - Add 300ms delay between images (`await new Promise(resolve => setTimeout(resolve, 300))`).
   - Call `onProgress?.(processed, matches.length)` for each image processed.

6. Return `{ content: result, failedImages }`.

---

## publish(credentials, article, options?)

### Signature

```ts
async function publish(
  credentials: WordPressCredentials,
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

1. Endpoint: `credentials.url.replace(/\/$/, '') + '/xmlrpc.php'`

2. Check `options?.signal?.aborted` -- return error if canceled.

3. Image processing (if `options?.processImages !== false`):
   - Call `processArticleImages(credentials, content, options?.onImageProgress, options?.signal)`.
   - Update content and capture `failedImages` count.

4. Check signal again after image processing.

5. Build post structure:

```ts
const post: WordPressPost = {
  post_title: article.title,
  post_content: content,
  post_status: options?.draftOnly ? 'draft' : 'publish',
  post_type: 'post',
}
```

6. Build XML-RPC methodCall for `wp.newPost` with params: `[0, username, password, post]`.
   - blog_id is `0` (default blog).

7. POST to xmlrpc.php with `Content-Type: text/xml`.

8. Parse response. If not ok, return error with HTTP status.
9. If `parseXmlRpcResponse` fails, return error.

10. On success, extract `postId` from `String(result.value)`. Build URLs:

```ts
const postUrl = options?.draftOnly
  ? `${credentials.url.replace(/\/$/, '')}/wp-admin/post.php?post=${postId}&action=edit`
  : `${credentials.url.replace(/\/$/, '')}/?p=${postId}`
```

11. If `failedImages > 0`, set `message` to `"{n} 张图片上传失败"`.

12. Return: `{ success: true, postId, postUrl, message }`.

13. On catch: `{ success: false, error: (error as Error).message }`.

---

## Draft URL format

```
{siteUrl}/wp-admin/post.php?post={postId}&action=edit
```

## Published URL format

```
{siteUrl}/?p={postId}
```

## WordPress XML-RPC methods used

| Function              | XML-RPC Method      | Parameters                                    |
|-----------------------|---------------------|-----------------------------------------------|
| testConnection        | wp.getUsersBlogs    | username, password                            |
| uploadImage           | wp.uploadFile       | 0, username, password, {name, type, bits, overwrite} |
| publish               | wp.newPost          | 0, username, password, {post_title, post_content, post_status, post_type} |
