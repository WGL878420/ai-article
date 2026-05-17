# 微博 (Weibo) API Documentation

## 1. 平台信息

- **Adapter Class**: `WeiboAdapter` (extends `CodeAdapter`)
- **Source File**: `packages/core/src/adapters/platforms/weibo.ts`
- **Meta**:
  - `id`: `"weibo"`
  - `name`: `"微博"`
  - `icon`: `"https://weibo.com/favicon.ico"`
  - `homepage`: `"https://card.weibo.com/article/v5/editor"`
  - `capabilities`: `["article", "draft", "image_upload", "cover"]`

## 2. 预处理配置

```typescript
readonly preprocessConfig = {
  outputFormat: 'html' as const,
}
```

实际生效的完整配置（与 `DEFAULT_PREPROCESS_CONFIG` 合并后）:

| 字段 | 值 | 说明 |
|------|-----|------|
| `outputFormat` | `"html"` | 微博使用 HTML 格式 |
| `removeIframes` | `true` | 移除 iframe |
| `removeComments` | `true` | 移除 HTML 注释 |
| `removeSpecialTags` | `true` | 移除微信特殊标签 |
| `removeSvgImages` | `true` | 移除 SVG 占位图片 |
| `processCodeBlocks` | `true` | 处理代码块 |
| `processLazyImages` | `true` | 懒加载图片处理 |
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

### checkAuth / getUserConfig — 页面抓取获取用户配置

**API 调用:**

```
GET https://card.weibo.com/article/v5/editor
```

- Method: `GET`
- Credentials: `include`
- 无额外 headers

**页面抓取逻辑:**

1. 请求编辑器页面，获取完整 HTML
2. 使用正则提取 `config` 变量:

```typescript
const configMatch = html.match(/config:\s*JSON\.parse\('(.+?)'\)/)
```

**Regex Pattern 详解:**
```
config:\s*          — 匹配 "config:" 冒号后可能有空白
JSON\.parse\('      — 匹配 "JSON.parse('"
(.+?)               — 捕获组 1: 非贪婪匹配 JSON 字符串内容
'\)                 — 匹配 "')"
```

3. 对匹配到的 JSON 字符串进行转义处理:

```typescript
const configJson = configMatch[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\')
```

- `replace(/\\'/g, "'")` — 将 `\'` 转为 `'`
- `replace(/\\\\/g, '\\')` — 将 `\\` 转为 `\`

4. 解析 JSON:

```typescript
const config = JSON.parse(configJson)
```

**解析出的字段:**
```typescript
interface WeiboUserConfig {
  uid: string          // config.uid — 用户 UID
  nick: string         // config.nick — 用户昵称
  avatar_large: string // config.avatar_large — 大头像 URL
}
```

**认证成功判定:**
```typescript
if (config?.uid) {
  // 认证成功
  this.userConfig = {
    uid: String(config.uid),
    nick: config.nick || '',
    avatar_large: config.avatar_large || '',
  }
}
```

成功时:
- `this.userConfig` 被缓存
- 返回 `{ isAuthenticated: true, userId: config.uid, username: config.nick, avatar: config.avatar_large }`

**认证失败判定:**
- `fetch()` 异常 -> `{ isAuthenticated: false, error: error.message }`
- `configMatch === null` (未找到 config 变量) -> `return null` -> `{ isAuthenticated: false }`
- `JSON.parse()` 失败 -> `catch` 返回 `null` -> `{ isAuthenticated: false }`
- `config.uid` 不存在 -> `{ isAuthenticated: false }`

**缓存逻辑:**
- getUserConfig 检查 `this.userConfig` 是否已设置
- 如果已设置，直接返回缓存值，不重复请求

## 4. Header 规则

完整的 `declarativeNetRequest` 规则列表:

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://card.weibo.com/*',
    headers: {
      'Origin': 'https://card.weibo.com',
      'Referer': 'https://card.weibo.com/article/v5/editor',
    },
    resourceTypes: ['xmlhttprequest'],
  },
  {
    urlFilter: '*://picupload.weibo.com/*',
    headers: {
      'Origin': 'https://weibo.com',
      'Referer': 'https://weibo.com/',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

| # | urlFilter | Origin | Referer | resourceTypes |
|---|-----------|--------|---------|---------------|
| 1 | `*://card.weibo.com/*` | `https://card.weibo.com` | `https://card.weibo.com/article/v5/editor` | `["xmlhttprequest"]` |
| 2 | `*://picupload.weibo.com/*` | `https://weibo.com` | `https://weibo.com/` | `["xmlhttprequest"]` |

规则通过 `this.withHeaderRules(this.HEADER_RULES, async () => { ... })` 在 publish 期间自动注入和清除。

## 5. 发布流程

### Step-by-step API 调用

发布流程包含: 认证 -> 内容处理 -> 创建草稿 -> 封面处理 -> 保存草稿。

#### Step 1: 认证检查

```typescript
const config = await this.getUserConfig()
if (!config?.uid) {
  throw new Error('请先登录微博')
}
```

#### Step 2: 内容准备

```typescript
let content = article.html || ''
content = content.replace(/>\s+</g, '><')   // 压缩 HTML: 移除标签间空白
content = await this.processWeiboImages(content, options?.onImageProgress)  // 处理图片
```

#### Step 3: 创建草稿

**API 调用:**

```
POST https://card.weibo.com/article/v5/aj/editor/draft/create?uid={uid}&_rid={reqId}
```

- Method: `POST`
- Credentials: `include`
- Query parameters:
  - `uid={config.uid}` — 用户 UID
  - `_rid={reqId}` — 请求 ID (由 `generateReqId()` 生成)

**Headers:**
```typescript
{
  'Content-Type': 'application/x-www-form-urlencoded',
  'accept': 'application/json, text/plain, */*',
  'SN-REQID': reqId,                      // 请求追踪 ID
}
```

**Request Body:**

空的 `URLSearchParams`:
```typescript
new URLSearchParams({})  // 空 body
```

**Response Type:**
```typescript
interface CreateResponse {
  code: number        // 成功 = 100000
  msg?: string
  data?: {
    id: string        // 草稿 ID
  }
}
```

**成功判定:**
```typescript
if (createRes.code !== 100000 || !createRes.data?.id) {
  throw new Error(createRes.msg || '创建草稿失败')
}
```

成功时: `const postId = createRes.data.id`

**失败处理:**
- 抛出 `new Error(createRes.msg || '创建草稿失败')`

#### Step 4: 封面上传 (条件性)

```typescript
let coverUrl = ''
if (article.cover) {
  try {
    const coverResult = await this.uploadImageByUrl(article.cover)
    coverUrl = coverResult.url
  } catch (e) {
    logger.warn('Failed to upload cover:', e)
  }
}
```

封面图片通过 `uploadImageByUrl()` 上传（与图片上传共享同一套流程）。封面处理失败不阻塞发布（warn 级别日志）。

#### Step 5: 保存草稿

**API 调用:**

```
POST https://card.weibo.com/article/v5/aj/editor/draft/save?uid={uid}&id={postId}&_rid={reqId}
```

- Method: `POST`
- Credentials: `include`
- Query parameters:
  - `uid={config.uid}` — 用户 UID
  - `id={postId}` — 草稿 ID
  - `_rid={reqId}` — 请求 ID

**Headers:**
```typescript
{
  'Content-Type': 'application/x-www-form-urlencoded',
  'accept': 'application/json, text/plain, */*',
  'SN-REQID': reqId,
}
```

**Request Body** (`URLSearchParams`):

| 参数名 | 值 | 说明 |
|--------|-----|------|
| `id` | `postId` | 草稿 ID |
| `title` | `article.title` | 文章标题 |
| `subtitle` | `''` | 副标题 (空) |
| `type` | `''` | 文章类型 (空) |
| `status` | `'0'` | 状态: 0 |
| `publish_at` | `''` | 发布时间 (空) |
| `error_msg` | `''` | 错误消息 (空) |
| `error_code` | `'0'` | 错误码: 0 |
| `collection` | `'[]'` | 合集 (空数组) |
| `free_content` | `''` | 免费内容 (空) |
| `content` | `content` | HTML 内容 (已处理图片) |
| `cover` | `coverUrl` | 封面图片 URL |
| `summary` | `''` | 摘要 (空) |
| `writer` | `''` | 作者 (空) |
| `extra` | `'null'` | 额外数据 (null 字符串) |
| `is_word` | `'0'` | 不是 Word 文档 |
| `article_recommend` | `'[]'` | 文章推荐 (空数组) |
| `follow_to_read` | `'1'` | 关注后阅读: 1=开启 |
| `isreward` | `'1'` | 打赏: 1=开启 |
| `pay_setting` | `'{"ispay":0,"isvclub":0}'` | 付费设置 |
| `source` | `'0'` | 来源: 0 |
| `action` | `'1'` | 动作: 1 |
| `content_type` | `'0'` | 内容类型: 0 |
| `save` | `'1'` | 保存: 1 |

完整的 body 构造代码:
```typescript
new URLSearchParams({
  id: postId,
  title: article.title,
  subtitle: '',
  type: '',
  status: '0',
  publish_at: '',
  error_msg: '',
  error_code: '0',
  collection: '[]',
  free_content: '',
  content: content,
  cover: coverUrl,
  summary: '',
  writer: '',
  extra: 'null',
  is_word: '0',
  article_recommend: '[]',
  follow_to_read: '1',
  isreward: '1',
  pay_setting: '{"ispay":0,"isvclub":0}',
  source: '0',
  action: '1',
  content_type: '0',
  save: '1',
})
```

**Response Type:**
```typescript
interface SaveResponse {
  code: string | number   // 响应码 (可能是 string 或 number)
  msg?: string
}
```

**成功判定:**
```typescript
const code = String(saveRes.code)
if (code !== '100000') {
  throw new Error(saveRes.msg || `保存失败 (错误码: ${code})`)
}
```

注意: `code` 被强行转为 `String` 后与 `'100000'` 比较。

**失败处理:**
- 抛出 `new Error(saveRes.msg || '保存失败 (错误码: ${code})')`

#### Step 6: 构造 postId 和 postUrl

```typescript
const draftUrl = `https://card.weibo.com/article/v5/editor#/draft/${postId}`
```

**返回结果:**
```typescript
{
  postId: postId,
  postUrl: draftUrl,
  draftOnly: options?.draftOnly ?? true,
}
```

## 6. 图片上传

微博支持两种图片上传方式和一种特殊的 data URI 上传方式。

### 6.1 uploadImageByUrl (URL 上传 — 异步上传 + 轮询)

#### Step 1: data URI 检测

```typescript
if (src.startsWith('data:')) {
  return this.uploadDataUri(src)  // 转发到直接上传
}
```

#### Step 2: 发起异步上传请求

```
POST https://card.weibo.com/article/v5/aj/editor/plugins/asyncuploadimg?uid={uid}&_rid={reqId}
```

- Method: `POST`
- Credentials: `include`
- Query: `uid={config.uid}`, `_rid={reqId}`
- Headers:
  ```
  Content-Type: application/x-www-form-urlencoded
  accept: application/json, text/plain, */*
  SN-REQID: {reqId}
  ```
- Body: `new URLSearchParams({ 'urls[0]': src })`
  - `urls[0]` = 原始图片 URL

注意: 即使此请求失败（catch 只打 warn 日志），也会继续进行轮询。

#### Step 3: 轮询上传状态

```typescript
const imgDetail = await this.waitForImageDone(src)
```

**waitForImageDone 方法详情:**

```
POST https://card.weibo.com/article/v5/aj/editor/plugins/asyncimginfo?uid={uid}&_rid={reqId}
```

- Method: `POST`
- Credentials: `include`
- Query: `uid={config.uid}`, `_rid={reqId}`
- Headers:
  ```
  Content-Type: application/x-www-form-urlencoded
  accept: application/json, text/plain, */*
  SN-REQID: {reqId}
  ```
- Body: `new URLSearchParams({ 'urls[0]': src })`

**Response Type:**
```typescript
interface AsyncImgInfoResponse {
  data?: Array<{
    pid: string              // 图片 PID
    url: string              // 图片 URL
    task_status_code: number // 任务状态:
                             //   0 = 处理中
                             //   1 = 完成
                             //   2 = 失败
  }>
}
```

**轮询逻辑:**
```typescript
const maxAttempts = 30
for (let i = 0; i < maxAttempts; i++) {
  // ... 发送请求 ...
  const statusCode = item?.task_status_code

  if (statusCode === 1 && item) {
    return item  // 成功 — 返回 { pid, url, task_status_code }
  }
  if (statusCode === 2) {
    throw new Error('图片上传失败')  // 失败 — 不再重试
  }
  await this.delay(1000)  // 等待 1 秒后重试
}
throw new Error('图片上传超时')  // 30 次后超时
```

**轮询参数:**
- 最大尝试次数: `30`
- 每次间隔: `1000ms`
- 最大等待时间: 约 30 秒
- task_status_code == 1: 成功返回
- task_status_code == 2: 立即失败
- 其他值 (如 0): 继续轮询

#### Step 4: 构造返回 URL

```typescript
const imgUrl = `https://wx3.sinaimg.cn/large/${imgDetail.pid}.jpg`
```

URL 格式: `https://wx3.sinaimg.cn/large/{pid}.jpg`

**返回结果:**
```typescript
{
  url: imgUrl,
  attrs: {
    'data-pid': imgDetail.pid,   // 图片 PID (写入 img 标签属性)
  },
}
```

### 6.2 uploadDataUri (data URI 直接上传)

适用于 `data:image/...;base64,...` 格式的图片。

#### Step 1: 解析 data URI

```typescript
const match = dataUri.match(/^data:([^;]+);base64,(.+)$/)
if (!match) throw new Error('Invalid data URI format')
const mimeType = match[1]   // 如 'image/png'
const base64Data = match[2] // base64 数据
```

Regex pattern: `/^data:([^;]+);base64,(.+)$/`
- 捕获组 1: MIME type (e.g. `image/png`)
- 捕获组 2: base64 编码数据

#### Step 2: Base64 -> Uint8Array -> Blob

```typescript
const binaryStr = atob(base64Data)                     // base64 解码
const bytes = new Uint8Array(binaryStr.length)          // 创建字节数组
for (let i = 0; i < binaryStr.length; i++) {
  bytes[i] = binaryStr.charCodeAt(i)                   // 逐字节填充
}
const blob = new Blob([bytes], { type: mimeType })     // 创建 Blob
```

#### Step 3: 直接上传到微博图床

```
POST https://picupload.weibo.com/interface/pic_upload.php?app=miniblog&s=json&p=1&data=1&url=&markpos=1&logo=0&nick=&file_source=4&_rid={reqId}
```

- Method: `POST`
- Credentials: `include`
- Query parameters:
  - `app=miniblog`
  - `s=json`
  - `p=1`
  - `data=1`
  - `url=` (空)
  - `markpos=1`
  - `logo=0`
  - `nick=` (空)
  - `file_source=4`
  - `_rid={reqId}`
- Body: `blob` (原始 Blob，无 FormData 包装，Content-Type 由浏览器从 Blob MIME type 推断)

#### Step 4: 响应解析

**Response Type:**
```typescript
interface DirectUploadResponse {
  code?: string
  data?: {
    pics?: {
      pic_1?: {
        pid: string      // 图片 PID
        width: number    // 图片宽度
        height: number   // 图片高度
      }
    }
  }
}
```

**成功判定:**
```typescript
if (!result.data?.pics?.pic_1?.pid) {
  throw new Error('图片上传失败: ' + JSON.stringify(result))
}
```

**成功时:**
```typescript
const pid = result.data.pics.pic_1.pid
const imgUrl = `https://wx3.sinaimg.cn/large/${pid}.jpg`
```

**返回结果:**
```typescript
{
  url: imgUrl,
  attrs: {
    'data-pid': pid,
  },
}
```

### 6.3 uploadImageBase64 (公共接口)

```typescript
async uploadImageBase64(imageData: string, mimeType: string): Promise<ImageUploadResult> {
  const dataUri = `data:${mimeType};base64,${imageData}`
  return this.uploadDataUri(dataUri)
}
```

直接拼接 data URI 后委托给 `uploadDataUri`。

### 错误处理总结

| 错误场景 | 错误消息 |
|----------|----------|
| data URI 格式无效 | `"Invalid data URI format"` |
| 直接上传无 pid | `"图片上传失败: " + JSON.stringify(result)` |
| 异步轮询 task_status_code=2 | `"图片上传失败"` |
| 异步轮询超时 (30 次) | `"图片上传超时"` |
| 未登录 (无 uid) | `"请先登录微博"` |

## 7. 平台特有逻辑

### 7.1 generateReqId — 请求 ID 生成

每个 API 请求携带唯一的 `_rid` 查询参数和 `SN-REQID` header。

```typescript
private generateReqId(): string {
  const input = `${this.userConfig?.uid}&${Date.now()}`
  const base64 = btoa(input)
    .replace(/\+/g, '-')     // + -> -
    .replace(/\//g, '_')     // / -> _
    .replace(/=/g, '')       // 去除 = 填充
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
  let result = base64
  while (result.length < 43) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result.slice(0, 43)
}
```

算法步骤:
1. 输入: `"{uid}&{timestamp}"` — 例如 `"123456&1713728000000"`
2. `btoa()` base64 编码
3. 替换 `+` -> `-`, `/` -> `_`, 去掉 `=`
4. 如果长度不足 43，从 `[A-Za-z0-9-_]` 随机填充到 43 字符
5. 截取前 43 个字符

最终 reqId 固定 43 字符长度。

### 7.2 processWeiboImages — 自定义图片处理

微博不使用基类的通用 `processImages()`，而是实现了自定义 `processWeiboImages()`:

**正则表达式:**
- Figure 包裹的图片: `/<figure[^>]*>[\s\S]*?<img[^>]+src="([^"]+)"[^>]*>[\s\S]*?<\/figure>/gi`
- 普通 img: `/<img[^>]+src="([^"]+)"[^>]*>/gi`

**处理逻辑:**
1. 先匹配 `<figure>` 包裹的图片，记录其 src，避免在普通 img 匹配中重复
2. 再匹配未被 figure 包裹的 img 标签
3. 额外匹配 Markdown 图片 (`parseMarkdownImages`)
4. 跳过 `sinaimg.cn` 和 `weibo.com` 域名
5. 跳过 data URI (不处理，保持原样)
6. 对每个图片调用 `uploadImageByUrl()` 上传

**替换规则:**
- **有 figure 包裹的图片**: 保留 `<figure>`，只替换内部的 `<img>` 标签:
  ```html
  <img src="{newUrl}" data-pid="{pid}" />
  ```
- **没有 figure 包裹的图片**: 添加 `<figure>` 包装:
  ```html
  <figure class="image"><img src="{newUrl}" data-pid="{pid}" /></figure>
  ```

### 7.3 图片 URL 格式

所有上传到微博的图片最终 URL 格式:
```
https://wx3.sinaimg.cn/large/{pid}.jpg
```

- PID 来自异步上传的轮询结果 (`task_status_code=1` 时的 `pid`)
- 或直接上传的 `result.data.pics.pic_1.pid`

### 7.4 双 API 请求

发布过程分为两步:
1. `draft/create` — 创建空草稿，获得 ID
2. `draft/save` — 保存实际内容到该草稿

### 7.5 HTML 压缩

在图片处理前，HTML 标签间空白被移除:
```typescript
content = content.replace(/>\s+</g, '><')
```

### 7.6 图片上传去重

`processWeiboImages` 中的 `uploadedMap` 确保相同 URL 的图片只上传一次，多个引用使用同一结果。
