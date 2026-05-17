# 百家号 (Baijiahao) API Documentation

## 1. 平台信息

- **Adapter Class**: `BaijiahaoAdapter` (extends `CodeAdapter`)
- **Source File**: `packages/core/src/adapters/platforms/baijiahao.ts`
- **Meta**:
  - `id`: `"baijiahao"`
  - `name`: `"百家号"`
  - `icon`: `"https://www.baidu.com/favicon.ico"`
  - `homepage`: `"https://baijiahao.baidu.com/"`
  - `capabilities`: `["article", "draft", "image_upload"]`

## 2. 预处理配置

```typescript
readonly preprocessConfig = {
  outputFormat: 'html' as const,
}
```

实际生效的完整配置（与 `DEFAULT_PREPROCESS_CONFIG` 合并后）:

| 字段 | 值 | 说明 |
|------|-----|------|
| `outputFormat` | `"html"` | 百家号使用 HTML 格式 |
| `removeIframes` | `true` | 移除 iframe |
| `removeComments` | `true` | 移除 HTML 注释 |
| `removeSpecialTags` | `true` | 移除微信特殊标签 (mpprofile, qqmusic 等) |
| `removeSvgImages` | `true` | 移除 SVG 占位图片 |
| `processCodeBlocks` | `true` | 处理代码块 |
| `processLazyImages` | `true` | 懒加载图片 (data-src -> src) |
| `removeEmptyElements` | `true` | 移除空元素 |
| `removeDataAttributes` | `true` | 移除 data-* 属性 |
| `removeSrcset` | `true` | 移除 srcset 属性 |
| `removeSizes` | `true` | 移除 sizes 属性 |
| `removeLinks` | N/A | 未设置 |
| `keepLinkDomains` | N/A | 未设置 |
| `removeEmptyImages` | N/A | 未设置 |
| `convertSectionToDiv` | N/A | 未设置 |
| `convertSectionToP` | N/A | 未设置 |
| `removeTrailingBr` | N/A | 未设置 |
| `unwrapSingleChildContainers` | N/A | 未设置 |
| `unwrapSingleChildSpans` | N/A | 未设置 |
| `unwrapNestedFigures` | N/A | 未设置 |
| `flattenNestedBold` | N/A | 未设置 |
| `compactHtml` | N/A | 未设置 |
| `convertTablesToText` | N/A | 未设置 |
| `keepStyles` | N/A | 未设置 |
| `removeEmptyLines` | N/A | 未设置 |
| `removeEmptyDivs` | N/A | 未设置 |
| `removeNestedEmptyContainers` | N/A | 未设置 |
| `removeSpecialTagsWithParent` | N/A | 未设置 |

## 3. 认证机制

### 3.1 checkAuth — 验证登录状态并获取用户信息

**API 调用:**

```
GET https://baijiahao.baidu.com/builder/app/appinfo?_={Date.now()}
```

- Method: `GET`
- Credentials: `include`
- Query parameter: `_` = 当前时间戳 (防缓存)
- 无额外请求头

**Response Type:**
```typescript
interface BaijiahaoUserInfo {
  userid: string
  name: string
  avatar: string
}

interface AuthResponse {
  errno: number
  errmsg: string
  data?: {
    user: BaijiahaoUserInfo
  }
}
```

**Response JSON 字段路径:**
- `res.errno` — 错误码
- `res.errmsg` — 错误消息字符串
- `res.data.user` — 用户信息对象
- `res.data.user.userid` — 用户 ID
- `res.data.user.name` — 用户昵称
- `res.data.user.avatar` — 用户头像 URL

**认证成功判定:**
```typescript
if (res.errmsg === 'success' && res.data?.user) {
  // 认证成功
}
```

成功时:
- `this.userInfo` = `res.data.user`
- 返回 `{ isAuthenticated: true, userId: res.data.user.userid, username: res.data.user.name, avatar: res.data.user.avatar }`

**认证失败判定:**
- `fetch()` 抛出异常 (网络错误 / 非 JSON 响应) -> `catch` 分支: `{ isAuthenticated: false, error: error.message }`
- `res.errmsg !== 'success'` -> `{ isAuthenticated: false }`
- `res.data?.user` 不存在 -> `{ isAuthenticated: false }`
- `res.data` 为 `undefined` -> `{ isAuthenticated: false }`

### 3.2 fetchAuthToken — 页面抓取 Auth Token

**API 调用:**

```
GET https://baijiahao.baidu.com/builder/rc/edit
```

- Method: `GET`
- Credentials: `include`
- 无额外请求头

**页面抓取逻辑:**

1. 使用 `this.runtime.fetch()` 请求编辑器页面完整 HTML
2. 用正则表达式在 HTML 中提取 token:

```typescript
const match = html.match(/window\.__BJH__INIT__AUTH__\s*=\s*['"]([^'"]+)['"]/)
```

**Regex Pattern 详解:**
```
window\.__BJH__INIT__AUTH__  — 匹配 JavaScript 变量名 (点号转义)
\s*=\s*                      — 等号，前后可有空白
['"]                         — 左引号 (单引号或双引号)
([^'"]+)                     — 捕获组 1: 一个或多个非引号字符 = token 值
['"]                         — 右引号
```

- `match[1]` — 提取到的 auth token (字符串)
- 如果 `match === null`，抛出错误: `"登录失效，请重新登录百家号"`
- Token 存入 `this.authToken`，后续 publish 请求使用

## 4. Header 规则

完整的 `declarativeNetRequest` 规则列表:

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://baijiahao.baidu.com/*',
    headers: {
      'Origin': 'https://baijiahao.baidu.com',
      'Referer': 'https://baijiahao.baidu.com/',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

| 属性 | 值 | 说明 |
|------|-----|------|
| `urlFilter` | `"*://baijiahao.baidu.com/*"` | 匹配所有协议下 baijiahao.baidu.com 的请求 |
| `headers.Origin` | `"https://baijiahao.baidu.com"` | 设置 Origin 请求头 |
| `headers.Referer` | `"https://baijiahao.baidu.com/"` | 设置 Referer 请求头 |
| `resourceTypes` | `["xmlhttprequest"]` | 仅对 XMLHttpRequest/fetch 请求生效 |

规则通过 `this.withHeaderRules(this.HEADER_RULES, async () => { ... })` 在 publish 期间自动注入 (publish 开始时添加，结束时自动清除)。

## 5. 发布流程

### Step-by-step 完整 API 调用

#### Step 1: 认证检查 (条件性)

如果 `this.userInfo === null`，调用 `this.checkAuth()`。若 `!auth.isAuthenticated`，抛出错误 `"请先登录百家号"`。

#### Step 2: 获取 Auth Token

```typescript
this.authToken = await this.fetchAuthToken()
```

#### Step 3: 内容准备与图片处理

- 取 `article.html` 或空字符串作为原始内容
- 调用 `this.processImages(content, uploadFn, options)` 处理图片:
  - `skipPatterns`: `['baijiahao.baidu.com', 'bdstatic.com', 'bcebos.com']`
  - `onProgress`: `options?.onImageProgress`
  - 对每个非跳过的图片 URL 调用 `this.uploadImageByUrl(src)` 上传到百家号
  - 替换 img src 为上传后的 URL

#### Step 4: 保存草稿 (核心 API 调用)

**URL:**
```
POST https://baijiahao.baidu.com/pcui/article/save?callback=bjhdraft
```

- Method: `POST`
- Credentials: `include`
- Query: `callback=bjhdraft` — JSONP 回调函数名

**Headers:**
```typescript
{
  'Content-Type': 'application/x-www-form-urlencoded',
  'token': this.authToken,   // 从 fetchAuthToken() 页面抓取获得
}
```

**Request Body** (`URLSearchParams`):

| 参数名 | 值 | 类型 | 说明 |
|--------|-----|------|------|
| `title` | `article.title` | string | 文章标题 |
| `content` | `content` | string | 处理后的 HTML 内容 |
| `feed_cat` | `'1'` | string | 固定分类 ID |
| `len` | `String(content.length)` | string | 内容长度 |
| `activity_list` | `JSON.stringify([{ id: 408, is_checked: 0 }])` | string | 活动列表，固定 ID 408 |
| `source_reprinted_allow` | `'0'` | string | 不允许转载 |
| `original_status` | `'0'` | string | 原创状态 |
| `original_handler_status` | `'1'` | string | 原创处理状态 |
| `isBeautify` | `'false'` | string | 不美化排版 |
| `subtitle` | `''` | string | 副标题 (空) |
| `bjhtopic_id` | `''` | string | 百家号话题 ID (空) |
| `bjhtopic_info` | `''` | string | 百家号话题信息 (空) |
| `type` | `'news'` | string | 文章类型: news |

完整的 `URLSearchParams` 构造代码:
```typescript
new URLSearchParams({
  title: article.title,
  content: content,
  feed_cat: '1',
  len: String(content.length),
  activity_list: JSON.stringify([{ id: 408, is_checked: 0 }]),
  source_reprinted_allow: '0',
  original_status: '0',
  original_handler_status: '1',
  isBeautify: 'false',
  subtitle: '',
  bjhtopic_id: '',
  bjhtopic_info: '',
  type: 'news',
})
```

#### Step 5: 响应解析 (JSONP)

响应原始文本格式:
```
bjhdraft({"errno":0,"errmsg":"success","ret":{"article_id":"1234567890"}})
```

**解析步骤** (3 步):
```typescript
// Step 1: 获取响应文本
const text = await response.text()

// Step 2: 剥离 JSONP 包装 — 移除开头的 "bjhdraft(" 和结尾的 ")"
const jsonStr = text.replace(/^bjhdraft\(/, '').replace(/\)$/, '')

// Step 3: 解析 JSON
const res = JSON.parse(jsonStr)
```

**Response Type:**
```typescript
interface SaveResponse {
  errno: number
  errmsg: string
  ret?: {
    article_id: string   // 草稿/文章 ID
  }
}
```

**成功判定:**
```typescript
if (res.errmsg === 'success' || !res.ret?.article_id) {
  // 注意: 源代码逻辑是 && 而非 || — 需要 errmsg === 'success' AND ret.article_id 存在
  // 实际代码: if (res.errmsg !== 'success' || !res.ret?.article_id) throw
}
```

成功条件: `res.errmsg === 'success'` AND `res.ret?.article_id` 存在。

**失败处理:**
- 抛出 `new Error(res.errmsg || '保存草稿失败')`

#### Step 6: 构造 postId 和 postUrl

```typescript
const postId = res.ret.article_id
const draftUrl = `https://baijiahao.baidu.com/builder/rc/edit?type=news&article_id=${postId}`
```

**返回结果:**
```typescript
{
  postId: postId,         // 文章 ID (string)
  postUrl: draftUrl,      // 编辑页面 URL
  draftOnly: true,        // 只保存草稿 (或 options?.draftOnly)
}
```

## 6. 图片上传

### 上传方式: URL -> Blob -> FormData multipart 上传

百家号仅支持一种上传路径: 通过外部 URL 下载图片为 Blob，再以 FormData 上传。

### 完整流程

#### Step 1: 下载图片

```typescript
const imageResponse = await fetch(src)
if (!imageResponse.ok) {
  throw new Error('图片下载失败: ' + src)
}
const imageBlob = await imageResponse.blob()
```

#### Step 2: 构造 FormData

```typescript
const formData = new FormData()
formData.append('media', imageBlob, 'image.jpg')
formData.append('type', 'image')
formData.append('app_id', '1589639493090963')
formData.append('is_waterlog', '1')
formData.append('save_material', '1')
formData.append('no_compress', '0')
formData.append('is_events', '')
formData.append('article_type', 'news')
```

FormData 字段详解:

| 字段 | 值 | 说明 |
|------|-----|------|
| `media` | Blob (filename=`"image.jpg"`) | 图片文件, 固定文件名 |
| `type` | `"image"` | 上传资源类型 |
| `app_id` | `"1589639493090963"` | 固定 application ID |
| `is_waterlog` | `"1"` | 是否添加水印: 1=是 |
| `save_material` | `"1"` | 是否保存到素材库: 1=是 |
| `no_compress` | `"0"` | 是否禁止压缩: 0=允许压缩 |
| `is_events` | `""` | 事件标记 (空字符串) |
| `article_type` | `"news"` | 文章类型: news |

#### Step 3: 上传请求

```
POST https://baijiahao.baidu.com/pcui/picture/uploadproxy
```

- Method: `POST`
- Credentials: `include`
- Body: `formData` (浏览器自动设置 `Content-Type: multipart/form-data; boundary=...`)
- 无额外自定义 headers

#### Step 4: 响应解析

**Response Type:**
```typescript
interface UploadResponse {
  errno: number
  errmsg: string
  ret?: {
    https_url: string   // 上传后的 HTTPS 图片 URL
  }
}
```

**成功判定:**
```typescript
if (res.errmsg === 'success' && res.ret?.https_url) {
  // 上传成功
}
```

**失败处理:**
```typescript
throw new Error(res.errmsg || '图片上传失败')
```

**返回结果:**
```typescript
{
  url: res.ret.https_url  // 上传后的图片 URL
}
```

### 错误处理总结

| 错误场景 | 错误消息 |
|----------|----------|
| 图片下载 HTTP 非 OK | `"图片下载失败: " + src` |
| 图片上传 errmsg !== 'success' | `res.errmsg` |
| 图片上传无 https_url | `"图片上传失败"` |

## 7. 平台特有逻辑

### 7.1 JSONP 响应格式

百家号 save API 返回 JSONP 而非纯 JSON。原始响应格式:
```
bjhdraft({...json...})
```

解析时需剥离回调包装:
- Regex `/^bjhdraft\(/` — 移除开头的 `bjhdraft(`
- Regex `/\)$/` — 移除结尾的 `)`

### 7.2 Auth Token 页面抓取

Auth token 不从 API 获取，而是从编辑器页面 HTML 中通过正则抓取 JavaScript 全局变量:
- Pattern: `/window\.__BJH__INIT__AUTH__\s*=\s*['"]([^'"]+)['"]/`

### 7.3 Content-Type: application/x-www-form-urlencoded

Publish 请求使用 form-urlencoded 编码而非 JSON。所有参数通过 `URLSearchParams` 序列化。

### 7.4 图片跳过域名

图片处理时跳过已存在于百家号/CDN 的图片:
- `baijiahao.baidu.com`
- `bdstatic.com`
- `bcebos.com`

### 7.5 固定参数

`feed_cat`: 固定为 `'1'`
`type`: 固定为 `'news'`
`activity_list`: 固定为 `[{ id: 408, is_checked: 0 }]`
`app_id` (图片上传): 固定为 `'1589639493090963'`

### 7.6 防缓存查询参数

checkAuth 请求附加 `_={Date.now()}` 查询参数防止缓存。
