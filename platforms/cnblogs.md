# 博客园 (cnblogs)

## Overview

- Class: `CnblogsAdapter extends CodeAdapter`
- Site: `https://www.cnblogs.com`
- Admin: `https://i.cnblogs.com`
- Icon: `https://www.cnblogs.com/favicon.ico`

## Meta / Registration

```ts
readonly meta: PlatformMeta = {
  id: 'cnblogs',
  name: '博客园',
  icon: 'https://www.cnblogs.com/favicon.ico',
  homepage: 'https://www.cnblogs.com',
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
private xsrfToken: string | null = null
```

## Header Rules

Two separate rules, one for the admin API domain and one for the upload domain:

```ts
private readonly HEADER_RULES = [
  {
    urlFilter: '*://i.cnblogs.com/*',
    headers: {
      'Origin': 'https://i.cnblogs.com',
      'Referer': 'https://i.cnblogs.com/',
    },
    resourceTypes: ['xmlhttprequest'],
  },
  {
    urlFilter: '*://upload.cnblogs.com/*',
    headers: {
      'Origin': 'https://i.cnblogs.com',
      'Referer': 'https://i.cnblogs.com/',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

## async getXsrfToken(): Promise<string | null>

### Logic

1. If `this.xsrfToken` is already set, return it immediately.
2. Visit the posts edit page to trigger cookie setting:

```
Method:  GET
URL:     https://i.cnblogs.com/posts/edit
Creds:   credentials: 'include'
```

3. Use the `runtime.getCookie` API to retrieve the `XSRF-TOKEN` cookie. Try multiple domain variations in order:

```ts
const domains = ['i.cnblogs.com', '.cnblogs.com', 'cnblogs.com']
for (const domain of domains) {
  const value = await this.runtime.getCookie(domain, 'XSRF-TOKEN')
  if (value) {
    this.xsrfToken = value
    return this.xsrfToken
  }
}
```

4. If no token found across any domain, return `null` -- this is a fatal condition for publishing.
5. If `runtime.getCookie` is not available at all (warn and return null).

## async checkAuth(): Promise<AuthResult>

```
Method:  GET
URL:     https://home.cnblogs.com/user/CurrentUserInfo
Creds:   credentials: 'include'
```

### HTML parsing

Get response as text. Parse two things from the HTML:

**Avatar:**

Regex: `/<img[^>]+class="pfs"[^>]+src="([^"]+)"/`

Match an `<img>` tag with class `"pfs"` and capture its `src` attribute.

**User ID:**

Regex: `/href="\/u\/([^/]+)\/"/`

Match a link like `href="/u/username/"` and capture the username.

### Return

If `linkMatch` is null, user is not logged in: return `{ isAuthenticated: false }`.

On success:

```ts
{
  isAuthenticated: true,
  userId: uid,
  username: uid,
  avatar,    // string | undefined
}
```

On error:

```ts
{
  isAuthenticated: false,
  error: (error as Error).message,
}
```

## async publish(article: Article, options?: PublishOptions): Promise<SyncResult>

### PublishOptions

```ts
interface PublishOptions {
  draftOnly?: boolean
  onImageProgress?: (current: number, total: number) => void
}
```

### Logic flow

The entire publish flow runs inside `this.withHeaderRules(this.HEADER_RULES, async () => { ... })`.

### Step 1: Get XSRF-TOKEN

```ts
const xsrfToken = await this.getXsrfToken()
if (!xsrfToken) {
  throw new Error('获取 XSRF-TOKEN 失败，请刷新页面后重试')
}
this.xsrfToken = xsrfToken
```

### Step 2: Process images in markdown

```ts
let markdown = article.markdown || ''
markdown = await this.processImages(
  markdown,
  (src) => this.uploadImageByUrl(src),
  {
    skipPatterns: ['cnblogs.com', 'img2024.cnblogs.com', 'img2023.cnblogs.com'],
    onProgress: options?.onImageProgress,
  }
)
```

Images from the following domains are skipped (already on cnblogs):
- `cnblogs.com`
- `img2024.cnblogs.com`
- `img2023.cnblogs.com`

### Step 3: Build request headers

```ts
const headers: Record<string, string> = {
  'Content-Type': 'application/json',
  'x-xsrf-token': xsrfToken,
}
```

### Step 4: POST to create draft

```
Method:  POST
URL:     https://i.cnblogs.com/api/posts
Creds:   credentials: 'include'
Headers: Content-Type: application/json, x-xsrf-token: {token}
Body:    JSON (full post object)
```

### Complete JSON body

Every field must be present. The post is created as a draft (isPublished: false, isDraft: true).

| Field                              | Type            | Value                                     |
|------------------------------------|-----------------|-------------------------------------------|
| id                                 | null            | `null` (new post)                         |
| postType                           | number          | `2` (2 = article, 1 = essay)             |
| accessPermission                   | number          | `0`                                       |
| title                              | string          | `article.title`                           |
| url                                | null            | `null`                                    |
| postBody                           | string          | `markdown` (processed content)            |
| categoryIds                        | null            | `null`                                    |
| categories                         | null            | `null`                                    |
| collectionIds                      | array           | `[]`                                      |
| inSiteCandidate                    | boolean         | `false`                                   |
| inSiteHome                         | boolean         | `false`                                   |
| siteCategoryId                     | null            | `null`                                    |
| blogTeamIds                        | null            | `null`                                    |
| isPublished                        | boolean         | `false`                                   |
| displayOnHomePage                  | boolean         | `false`                                   |
| isAllowComments                    | boolean         | `true`                                    |
| includeInMainSyndication           | boolean         | `false`                                   |
| isPinned                           | boolean         | `false`                                   |
| showBodyWhenPinned                 | boolean         | `false`                                   |
| isOnlyForRegisterUser              | boolean         | `false`                                   |
| isUpdateDateAdded                  | boolean         | `false`                                   |
| entryName                          | null            | `null`                                    |
| description                        | null            | `null`                                    |
| featuredImage                      | null            | `null`                                    |
| tags                               | null            | `null`                                    |
| password                           | null            | `null`                                    |
| publishAt                          | null            | `null`                                    |
| datePublished                      | string (ISO)    | `new Date().toISOString()`                |
| dateUpdated                        | null            | `null`                                    |
| isMarkdown                         | boolean         | `true`                                    |
| isDraft                            | boolean         | `true`                                    |
| autoDesc                           | null            | `null`                                    |
| changePostType                     | boolean         | `false`                                   |
| blogId                             | number          | `0`                                       |
| author                             | null            | `null`                                    |
| removeScript                       | boolean         | `false`                                   |
| clientInfo                         | null            | `null`                                    |
| changeCreatedTime                  | boolean         | `false`                                   |
| canChangeCreatedTime               | boolean         | `false`                                   |
| isContributeToImpressiveBugActivity| boolean         | `false`                                   |
| usingEditorId                      | number          | `5`                                       |
| sourceUrl                          | null            | `null`                                    |

### Step 5: Response handling

Read response as text. Check response status:

```ts
if (!response.ok) {
  if (response.status === 401 || response.status === 403) {
    throw new Error('未登录或登录已过期，请重新登录博客园')
  }
  throw new Error(`创建草稿失败: ${response.status} - ${responseText}`)
}
```

Parse JSON:

```ts
let responseData: { id?: number; blogId?: number; error?: string }
try {
  responseData = JSON.parse(responseText)
} catch {
  throw new Error(`创建草稿失败: 响应不是有效 JSON - ${responseText.substring(0, 100)}`)
}
```

If `!responseData.id`, throw with `responseData.error` or generic message.

### Success result

```ts
const postId = String(responseData.id)
const draftUrl = `https://i.cnblogs.com/articles/edit;postId=${postId}`

return this.createResult(true, {
  postId,
  postUrl: draftUrl,
  draftOnly: options?.draftOnly ?? true,
})
```

The `createResult` method from the base class produces:

```ts
{
  platform: 'cnblogs',
  success: true,
  postId: '...',
  postUrl: '...',
  draftOnly: true,
  timestamp: Date.now(),
}
```

### Error result

```ts
.catch((error) => this.createResult(false, {
  error: (error as Error).message,
}))
```

## async uploadImageByUrl(src: string): Promise<ImageUploadResult>

### Precondition

`this.xsrfToken` must not be null. If null, throw `new Error('XSRF-TOKEN 未获取')`.

### Logic

1. Download the image using native `fetch(src)` (not `this.runtime.fetch`). If response not ok, throw.
2. Get blob from response.
3. Build FormData:

```ts
const formData = new FormData()
formData.append('image', imageBlob, 'image.png')
formData.append('app', 'blog')
formData.append('uploadType', 'Select')
```

4. POST:

```
Method:  POST
URL:     https://upload.cnblogs.com/v2/images/cors-upload
Creds:   credentials: 'include'
Headers: x-xsrf-token: this.xsrfToken
Body:    FormData
```

5. Parse response text as JSON. If parsing fails, throw.
6. Extract URL from multiple possible fields:

```ts
const imageUrl = res.data || res.url || res.imageUrl || res.src
if (!imageUrl || typeof imageUrl !== 'string') {
  throw new Error(`图片上传失败: 无法获取图片 URL - ${JSON.stringify(res)}`)
}
```

7. Return `{ url: imageUrl }`.

Note: The image download uses native `fetch(src)` rather than `this.runtime.fetch`, which means the XSRF token header is not applied to the image download request (only to the upload request).

## Draft URL format

```
https://i.cnblogs.com/articles/edit;postId={postId}
```

## Auth error detection

HTTP status codes 401 and 403 indicate authentication failure. The user is prompted to re-login.
