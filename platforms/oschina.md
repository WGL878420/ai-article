# 开源中国 (oschina)

## Overview

- Class: `OschinaAdapter extends CodeAdapter`
- Endpoint base: `https://apiv1.oschina.net/oschinapi`
- Site: `https://my.oschina.net`
- Icon: `https://www.oschina.net/favicon.ico`

## Meta / Registration

```ts
meta: PlatformMeta = {
  id: 'oschina',
  name: '开源中国',
  icon: 'https://www.oschina.net/favicon.ico',
  homepage: 'https://my.oschina.net',
  capabilities: ['article', 'draft', 'image_upload'],
}
```

## Preprocess Config

```ts
readonly preprocessConfig = {
  outputFormat: 'markdown' as const,
}
```

## State

```ts
private userId: string | null = null
```

## Header Rules

Header rules are injected into outgoing requests via `chrome.declarativeNetRequest` or equivalent, then removed after the operation via `withHeaderRules()`.

```ts
private readonly HEADER_RULES = [
  {
    urlFilter: '*://apiv1.oschina.net/oschinapi/*',
    headers: {
      Origin: 'https://my.oschina.net',
      Referer: 'https://my.oschina.net/',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

## async checkAuth(): Promise<AuthResult>

```
Method:  GET
URL:     https://apiv1.oschina.net/oschinapi/user/myDetails
Creds:   credentials: 'include'
```

Response type:

```ts
interface {
  success: boolean
  result?: {
    userId: number
    userVo?: {
      name: string
      portraitUrl: string
    }
  }
}
```

Logic:

1. Fetch the endpoint with `credentials: 'include'`.
2. Parse the JSON response.
3. If `!data.success || !data.result?.userId`, return `{ isAuthenticated: false, error: '未登录' }`.
4. On success:
   - Set `this.userId = String(data.result.userId)`.
   - Return:

     ```ts
     {
       isAuthenticated: true,
       userId: this.userId,
       username: data.result.userVo?.name || this.userId,
       avatar: data.result.userVo?.portraitUrl,
     }
     ```
5. On catch: return `{ isAuthenticated: false, error: (error as Error).message }`.

## async uploadImageByUrl(url: string): Promise<ImageUploadResult>

### ImageUploadResult

```ts
interface ImageUploadResult {
  url: string
}
```

### Logic

1. If `this.userId` is null, call `await this.checkAuth()` to populate it.
2. Download the image from `url` via `this.runtime.fetch(url)`, get the blob.
3. Extract filename via `getFilenameFromUrl(url)`: parse `new URL(url).pathname`, take the last segment, return null if empty or invalid.
4. Build a `FormData` and append `'file'` with the blob and filename.
5. POST the form data:

```
Method:  POST
URL:     https://apiv1.oschina.net/oschinapi/ai/creation/project/uploadDetail
Creds:   credentials: 'include'
Body:    FormData { file: Blob }
```

6. Parse response:

```ts
interface {
  success?: boolean
  result?: string    // the uploaded image URL
  message?: string
}
```

7. If `!res.success || !res.result`, throw `new Error(res.message || '图片上传失败')`.
8. Return `{ url: res.result }`.

### getFilenameFromUrl(url: string): string | null

```ts
private getFilenameFromUrl(url: string): string | null {
  try {
    const pathname = new URL(url).pathname
    const name = pathname.split('/').pop()
    return name && name.trim() ? name : null
  } catch {
    return null
  }
}
```

## async publish(article: Article): Promise<SyncResult>

### Article

```ts
interface Article {
  title: string
  markdown: string    // primary content format
  html?: string       // optional HTML
  summary?: string
  cover?: string
  tags?: string[]
  category?: string
  source?: { url: string; platform: string }
}
```

### SyncResult

```ts
interface SyncResult {
  platform: string
  success: boolean
  postId?: string
  postUrl?: string
  draftOnly?: boolean
  error?: string
  message?: string
  timestamp: number
}
```

### Logic

The entire publish flow runs inside `this.withHeaderRules(this.HEADER_RULES, async () => { ... })`, which:
1. Adds the header rules before execution.
2. Runs the function.
3. Removes the header rules afterward (in a `finally` block).

### Content selection

```ts
const rawMarkdown = article.markdown || ''
const rawHtml = article.html || ''
const useMarkdown = rawMarkdown.trim().length > 0
let content = useMarkdown ? rawMarkdown : rawHtml
```

If markdown is non-empty, use it; otherwise fall back to html.

### Image processing

```ts
content = await this.processImages(content, (src) => this.uploadImageByUrl(src))
```

This calls the base class `processImages()` which:
1. Finds all `<img src="...">` (HTML) and `![alt](url)` (Markdown) in the content.
2. For each image, calls `uploadImageByUrl(src)`, which downloads the image, uploads it to the platform, and returns a new URL.
3. Replaces the original image reference with the new URL.
4. Deduplicates: same URL is only uploaded once.
5. Adds 300ms delay between uploads.

### API call

```
Method:  POST
URL:     https://apiv1.oschina.net/oschinapi/api/draft/save_draft
Creds:   credentials: 'include'
Headers: Content-Type: application/json
Body:    JSON
```

JSON body fields:

| Field           | Type      | Value                                    |
|-----------------|-----------|------------------------------------------|
| title           | string    | `article.title`                          |
| user            | number    | `Number(this.userId)`                    |
| content         | string    | `content` (processed markdown or html)   |
| contentType     | number    | `1` if markdown was used, `2` for html   |
| catalog         | number    | `0`                                      |
| originUrl       | string    | `''`                                     |
| privacy         | boolean   | `true`                                   |
| disableComment  | boolean   | `false`                                  |

### Response parsing

```ts
interface {
  success?: boolean
  message?: string
  result?: { id?: number }
}
```

If `!res.success || !res.result?.id`, throw `new Error(res.message || '发布失败')`.

### Success result

```ts
const draftId = String(res.result.id)
return {
  platform: this.meta.id,
  success: true,
  postId: draftId,
  postUrl: `https://my.oschina.net/u/${this.userId}/blog/write/draft/${draftId}`,
  draftOnly: true,
  timestamp: now,
}
```

### Error handling

The outer `publish` wraps the entire `withHeaderRules` block in `.catch()`:

```ts
.catch((error) => ({
  platform: this.meta.id,
  success: false,
  error: (error as Error).message,
  timestamp: now,
}))
```

## Draft URL format

```
https://my.oschina.net/u/{userId}/blog/write/draft/{draftId}
```
