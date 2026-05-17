# 哔哩哔哩 (Bilibili) Platform API Reference

> AI-readable comprehensive reference for the Wechatsync browser extension's Bilibili platform integration.
> Adapter source: `packages/core/src/adapters/platforms/bilibili.ts`

---

## 1. 平台信息

| Field | Value |
|-------|-------|
| Adapter class | `BilibiliAdapter` (extends `CodeAdapter`) |
| Platform ID | `bilibili` |
| Platform name | 哔哩哔哩 |
| Icon URL | `https://www.bilibili.com/favicon.ico` |
| Homepage | `https://member.bilibili.com/platform/upload/text` |
| Capabilities | `article`, `draft`, `image_upload` |
| Output format | `html` |
| Logger name | `Bilibili` |

---

## 2. 预处理配置 (preprocessConfig)

```typescript
readonly preprocessConfig = {
  outputFormat: 'html' as const,
  removeLinks: true,
}
```

- `outputFormat: 'html'`: Bilibili's article editor uses HTML content
- `removeLinks: true`: removes all `<a>` tags from the content (Bilibili does not permit external links in articles), keeping only the link text

---

## 3. 认证机制 (checkAuth)

### API Call

| Field | Value |
|-------|-------|
| URL | `https://api.bilibili.com/x/web-interface/nav?build=0&mobi_app=web` |
| Method | `GET` |
| Credentials | `include` |

Uses the base adapter's `get<T>()` method which does `runtime.fetch` with `credentials: 'include'`.

### Response Parsing

**Response type:**
```typescript
interface BilibiliNavResponse {
  code: number                    // 0 = success
  data?: {
    mid: number                   // User MID (member ID)
    uname: string                 // Username
    face: string                  // Avatar URL
    isLogin: boolean              // Login status flag
  }
}
```

The internal type `BilibiliUserInfo` stores the same fields:
```typescript
interface BilibiliUserInfo {
  mid: number
  uname: string
  face: string
  isLogin: boolean
}
```

**Auth success determination:** `res.code === 0` AND `res.data?.isLogin` is truthy.

**User info mapping:**
- `userId` = `String(res.data.mid)` (number converted to string)
- `username` = `res.data.uname`
- `avatar` = `res.data.face`

**On success:** `this.userInfo` is set to `res.data`, and `fetchCsrf()` is called.

**Auth failure:**
- Fetch throws -> `{ isAuthenticated: false, error: error.message }`
- code !== 0 or not logged in -> `{ isAuthenticated: false }`

### CSRF Token Extraction (fetchCsrf)

Bilibili uses a CSRF token stored in a cookie named `bili_jct` under the `.bilibili.com` domain.

```typescript
private async fetchCsrf(): Promise<void> {
  try {
    if (this.runtime.getCookie) {
      const value = await this.runtime.getCookie('.bilibili.com', 'bili_jct')
      this.csrf = value || ''
    }
    logger.debug('CSRF token:', this.csrf ? 'obtained' : 'not found')
  } catch (e) {
    logger.error('Failed to get CSRF:', e)
  }
}
```

The `csrf` is stored as a string property. If `this.runtime.getCookie` is not available (e.g., in certain runtime environments), `this.csrf` remains the empty string.

---

## 4. Header 规则 (HEADER_RULES)

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://api.bilibili.com/*',
    headers: {
      'Origin': 'https://member.bilibili.com',
      'Referer': 'https://member.bilibili.com/',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

A single rule injects `Origin` and `Referer` headers for all API calls to `api.bilibili.com`. The Referer is set to the creator platform (`member.bilibili.com`) rather than the main site.

---

## 5. 发布流程 (publish)

### Step 0: Ensure Authentication and CSRF

Before publishing:
1. If `this.userInfo` is null, `checkAuth()` is called. If not authenticated, throws `"请先登录B站"`.
2. If `this.csrf` is empty (falsy), throws `"获取 CSRF token 失败，请刷新页面后重试"`.

### Step 1: Process HTML Content

Uses `article.html` (preprocessed). Falls back to empty string if undefined.

Images are processed via `processImages()` with skip patterns:
- Domains containing: `hdslb.com`, `bilibili.com`, `biliimg.com`

### Step 2: Save Draft

| Field | Value |
|-------|-------|
| URL | `https://api.bilibili.com/x/article/creative/draft/addupdate` |
| Method | `POST` |
| Credentials | `include` |
| Content-Type | `application/x-www-form-urlencoded` (via `postForm`) |

Uses the base adapter's `postForm<T>()` method which encodes data as `URLSearchParams`.

**Request body (form-encoded):**
```
tid=4&title=<article.title>&content=<processed HTML>&csrf=<csrf_token>&save=0&pgc_id=0
```

**Field descriptions:**
| Field | Value | Notes |
|-------|-------|-------|
| `tid` | `"4"` | Article type ID (4 = text article) |
| `title` | `article.title` | Article title |
| `content` | processed HTML | Full HTML content |
| `csrf` | `this.csrf` | CSRF token from `bili_jct` cookie |
| `save` | `"0"` | Save mode (0 = save as draft) |
| `pgc_id` | `"0"` | PGC ID (0 = not a PGC article) |

### Step 3: Parse Response

**Response type:**
```typescript
interface DraftResponse {
  code: number                    // 0 = success
  message?: string                // Error message
  data?: {
    aid: number                   // Article ID (av number)
  }
}
```

**Success:** `res.code === 0` AND `res.data?.aid` is truthy.

**Failure:** throws `res.message || '保存草稿失败'`

### Step 4: Construct Result

```typescript
const draftUrl = `https://member.bilibili.com/platform/upload/text/edit?aid=${res.data.aid}`

return {
  platform: 'bilibili',
  success: true,
  postId: String(res.data.aid),    // Article ID (aid) as string
  postUrl: draftUrl,               // Creator platform editor URL
  draftOnly: options?.draftOnly ?? true,
  timestamp: Date.now(),
}
```

The `postId` uses the `aid` (article ID / "av" number) converted to a string.

---

## 6. 图片上传

Bilibili uses a simple multipart form upload to a single endpoint for article cover images. There is no binary upload flow separate from the cover image upload.

### 6.1 URL Upload (uploadImageByUrl)

#### Step 1: CSRF Validation

Before upload, `this.csrf` must be truthy. If not, throws `"CSRF token 未获取"`.

#### Step 2: Download Image

```typescript
const imageResponse = await fetch(src)   // native fetch
const imageBlob = await imageResponse.blob()
```

If download fails, throws `"图片下载失败: " + src`.

#### Step 3: Upload to Bilibili

| Field | Value |
|-------|-------|
| URL | `https://api.bilibili.com/x/article/creative/article/upcover` |
| Method | `POST` |
| Credentials | `include` |
| Body | `FormData` (multipart) |

**FormData fields:**
| Field | Value |
|-------|-------|
| `binary` | `imageBlob` (the image file), filename `"image.jpg"` |
| `csrf` | `this.csrf` |

**Response type:**
```typescript
interface ImageUploadResponse {
  code: number                    // 0 = success
  message?: string                // Error message
  data?: {
    url: string                   // Uploaded image URL
    size: number                  // Image size in bytes
  }
}
```

**Success:** `res.code === 0` AND `res.data?.url` is truthy.

**Failure:** throws `res.message || '图片上传失败'`

**Return value:**
```typescript
{
  url: res.data.url,
  attrs: {
    size: String(res.data.size),  // Size string added as img attribute
  }
}
```

The `size` attribute is included in the `attrs` object, which `processImages()` adds as an HTML attribute on the replacement `<img>` tag.

---

## 7. 平台特有处理逻辑

### 7.1 Link Removal

The `removeLinks: true` preprocessConfig causes the content script to strip all `<a>` tags, preserving only the link text. This is necessary because Bilibili's article platform does not support `<a>` tags in article content.

### 7.2 CSRF from Cookie

Unlike Juejin (which fetches CSRF from an API response header), Bilibili's CSRF token is extracted from a browser cookie (`bili_jct`). The adapter uses `runtime.getCookie` for this, which is the browser extension API for reading cookies.

### 7.3 Single Endpoint for Draft

Bilibili uses a single `addupdate` endpoint for both creating new drafts and updating existing ones -- unlike Zhihu which separates create and update into two distinct API calls.

### 7.4 Image Skip Patterns

During image processing, the following domains are skipped:
- `hdslb.com` - Bilibili's static/image CDN
- `bilibili.com` - Bilibili's main domain
- `biliimg.com` - Bilibili's image CDN

---

## 8. 错误码映射

| Bilibili Code | Condition/Mapping |
|---------------|-------------------|
| `0` | Success |
| Any non-zero | Error (message in `res.message` field) |

The adapter does not have an explicit error code-to-message mapping table. All non-zero codes trigger a generic error using `res.message || '保存草稿失败'` (for draft save) or `res.message || '图片上传失败'` (for image upload).

**Adapter-specific error messages:**
| Condition | Error Message |
|-----------|---------------|
| Not authenticated before publish | `请先登录B站` |
| CSRF token missing | `获取 CSRF token 失败，请刷新页面后重试` |
| Draft save failure (non-zero code) | `{res.message}` or `保存草稿失败` |
| Image download failure | `图片下载失败: {src}` |
| Image upload CSRF missing | `CSRF token 未获取` |
| Image upload failure (non-zero code) | `{res.message}` or `图片上传失败` |
| checkAuth network failure | `{error.message}` |
