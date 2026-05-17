# 思否 (segmentfault)

## Overview

- Class: `SegmentfaultAdapter extends CodeAdapter`
- Endpoint base: `https://segmentfault.com/gateway`
- Site: `https://segmentfault.com`
- Icon: `https://imgcache.iyiou.com/Company/2016-05-11/cf-segmentfault.jpg`

## Meta / Registration

```ts
meta: PlatformMeta = {
  id: 'segmentfault',
  name: '思否',
  icon: 'https://imgcache.iyiou.com/Company/2016-05-11/cf-segmentfault.jpg',
  homepage: 'https://segmentfault.com/user/draft',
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
private sessionToken: string | null = null
```

## Header Rules

```ts
private readonly HEADER_RULES = [
  {
    urlFilter: '*://segmentfault.com/gateway/*',
    headers: {
      Origin: 'https://segmentfault.com',
      Referer: 'https://segmentfault.com/',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

## async checkAuth(): Promise<AuthResult>

```
Method:  GET
URL:     https://segmentfault.com/user/settings
Creds:   credentials: 'include'
```

### Logic

1. Fetch `https://segmentfault.com/user/settings` with credentials.
2. Get response as text (HTML page).

### HTML parsing

**User ID extraction:**

Regex: `/href="\/u\/([^"]+)"/`

Match the first `href="/u/username"` in the HTML. If no match, return `{ isAuthenticated: false, error: '未登录' }`. The captured group is the userId/username.

**Avatar extraction:**

Regex: `/src="(https:\/\/avatar-static\.segmentfault\.com\/[^"]+)"/`

Match avatar image src from `avatar-static.segmentfault.com`. If matched, the full URL is the avatar. If not matched, avatar is undefined.

**Success return:**

```ts
{
  isAuthenticated: true,
  userId: uid,
  username: uid,
  avatar: avatar,    // string | undefined
}
```

## async getSessionToken(): Promise<string>

```
Method:  GET
URL:     https://segmentfault.com/write
Creds:   credentials: 'include'
```

### Logic

1. Fetch the write page HTML.

### New format (preferred)

Regex: `/serverData":\s*\{\s*"Token"\s*:\s*"([^"]+)"/`

Search for the JSON-embedded token: `serverData":{"Token":"xxx"`. If matched, return the captured token immediately.

### Old format (fallback)

1. Locate the string `'window.g_initialProps = '` in the HTML:

```ts
const markStr = 'window.g_initialProps = '
const authIndex = html.indexOf(markStr)
if (authIndex === -1) {
  throw new Error('获取 session token 失败')
}
```

2. Find the closing script tag after the initialProps block:

```ts
const endIndex = html.indexOf(';\n\t</script>', authIndex)
if (endIndex === -1) {
  throw new Error('解析 session token 失败')
}
```

3. Extract the JSON string between `markStr` and `endIndex`:

```ts
const configStr = html.substring(authIndex + markStr.length, endIndex)
```

4. Parse as JSON and extract the token:

```ts
const config = JSON.parse(configStr)
const token = config?.global?.sessionInfo?.key
if (!token) {
  throw new Error('session token 为空')
}
return token
```

## async uploadImageByUrl(url: string): Promise<ImageUploadResult>

### Precondition

`this.sessionToken` must not be null. If null, throw `new Error('未获取 token')`.

### Logic

1. Download the image from `url` via `this.runtime.fetch(url)`, get blob.
2. Build `FormData`, append `'image'` with the blob.
3. POST:

```
Method:  POST
URL:     https://segmentfault.com/gateway/image
Creds:   credentials: 'include'
Headers: token: this.sessionToken
Body:    FormData { image: Blob }
```

### Response parsing

First, get response as text. Then check for error strings:

```ts
if (text === 'Unauthorized' || text.includes('禁言') || text.includes('锁定')) {
  throw new Error(text === 'Unauthorized' ? '未授权' : text)
}
```

Then parse as JSON:

```ts
let res
try {
  res = JSON.parse(text)
} catch {
  throw new Error('图片上传失败: ' + text)
}
```

### Response format detection

**New format (object):**

```ts
{ url: "/img/xxx", result: "https://..." }
```

The image URL is `res.result`.

**Old format (array):**

- Success: `[0, url, id]` -- image at index 1, or constructed as `https://image-static.segmentfault.com/${res[2]}`
- Failure: `[1, error_message]` -- index 0 === 1 means error

```ts
const imageUrl = res.result
  || (Array.isArray(res)
      ? (res[0] === 1 ? null : res[1] || `https://image-static.segmentfault.com/${res[2]}`)
      : null)
```

If `imageUrl` is null/falsy, throw. Error message prioritizes `res[1]` for arrays, or generic `'图片上传失败'`.

Return `{ url: imageUrl }`.

## async publish(article: Article): Promise<SyncResult>

### Logic

The entire publish flow runs inside `this.withHeaderRules(this.HEADER_RULES, async () => { ... })`.

### Step 1: Get session token

```ts
this.sessionToken = await this.getSessionToken()
```

### Step 2: Content selection

```ts
let content = article.markdown || article.html || ''
content = await this.processImages(content, (src) => this.uploadImageByUrl(src))
```

### Step 3: Build request body

```ts
const postData = {
  title: article.title,
  tags: [],
  text: content,
  object_id: '',
  type: 'article',
}
```

### Step 4: POST request

```
Method:  POST
URL:     https://segmentfault.com/gateway/draft
Creds:   credentials: 'include'
Headers:
  Content-Type: application/json
  token: this.sessionToken
  accept: */*
Body:    JSON.stringify(postData)
```

### Step 5: Response parsing

Get response as text. Check for error strings same as image upload:

```ts
if (text === 'Unauthorized' || text.includes('禁言') || text.includes('锁定')) {
  throw new Error(text === 'Unauthorized' ? '未授权' : text)
}
```

Parse JSON:

```ts
let res
try {
  res = JSON.parse(text)
} catch {
  throw new Error('发布失败: ' + text)
}
```

### Array response format

If `Array.isArray(res)`:
- If `res[0] === 1`: error -- `throw new Error(res[1] || '发布失败')`
- If `res[0] === 0` (success): extract `res[1]` as data. If `data?.id` exists, return success.

### Object response format

Check `res.id`. If not present, try multiple error fields:

```ts
const errorMsg = res.message || res.msg || res.error || res.errMsg || JSON.stringify(res)
throw new Error(errorMsg)
```

### Success return

```ts
return {
  platform: this.meta.id,
  success: true,
  postId: res.id,    // or data.id from array format
  postUrl: `https://segmentfault.com/write?draftId=${res.id}`,
  draftOnly: true,
  timestamp: now,
}
```

### Error catching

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
https://segmentfault.com/write?draftId={id}
```
