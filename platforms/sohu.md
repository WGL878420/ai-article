# 搜狐号 (Sohu) API Documentation

## 1. 平台信息

- **Adapter Class**: `SohuAdapter` (extends `CodeAdapter`)
- **Source File**: `packages/core/src/adapters/platforms/sohu.ts`
- **Meta**:
  - `id`: `"sohu"`
  - `name`: `"搜狐号"`
  - `icon`: `"https://mp.sohu.com/favicon.ico"`
  - `homepage`: `"https://mp.sohu.com/mpfe/v3/main/first/page?newsType=1"`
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
| `outputFormat` | `"html"` | 搜狐号使用 HTML 格式 |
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

### 3.1 checkAuth — 验证登录状态并获取账号信息

**API 调用:**

```
GET https://mp.sohu.com/mpbp/bp/account/list?_={Date.now()}
```

- Method: `GET`
- Credentials: `include`
- Query parameter: `_` = 当前时间戳 (防缓存)
- 无额外请求头

**Response Type:**
```typescript
interface SohuAccountInfo {
  id: string
  nickName: string
  avatar: string
}

interface AuthResponse {
  code: number
  data?: {
    data?: Array<{
      accounts: SohuAccountInfo[]
    }>
  }
}
```

**Response JSON 字段路径:**
- `res.code` — 响应码 (成功 = `2000000`)
- `res.data` — 顶层数据
- `res.data.data` — 账号分组数组
- `res.data.data[0]` — 第一个分组
- `res.data.data[0].accounts` — 该分组下的子账号数组
- `res.data.data[0].accounts[0]` — 第一个子账号
- `res.data.data[0].accounts[0].id` — 账号 ID
- `res.data.data[0].accounts[0].nickName` — 昵称
- `res.data.data[0].accounts[0].avatar` — 头像 URL

**认证成功判定:**
```typescript
if (res.code !== 2000000 || !res.data?.data?.[0]?.accounts?.length) {
  return { isAuthenticated: false }
}
```

成功条件: `res.code === 2000000` AND 至少有一个分组包含子账号。

**多子账号处理:**
```typescript
// 收集所有分组下的所有子账号
const allAccounts: SohuAccountInfo[] = []
for (const group of res.data.data) {
  if (group.accounts) {
    allAccounts.push(...group.accounts)
  }
}
// 默认使用第一个子账号
this.accountInfo = allAccounts[0]
```

成功时:
- `this.accountInfo` = 第一个子账号
- 如果有多个子账号，用户显示名追加 `(共N个子账号)`
- 返回 `{ isAuthenticated: true, userId: String(accountInfo.id), username: displayName, avatar: accountInfo.avatar }`

**认证失败判定:**
- `fetch()` 异常 -> `{ isAuthenticated: false, error: error.message }`
- `res.code !== 2000000` -> `{ isAuthenticated: false }`
- `res.data?.data?.[0]?.accounts` 不存在或为空 -> `{ isAuthenticated: false }`
- `allAccounts.length === 0` -> `{ isAuthenticated: false }`

### 3.2 fetchSpCm — 获取 sp-cm header 值

**方法:**

```typescript
private async fetchSpCm(): Promise<void> {
  try {
    // 尝试从 cookie 读取 mp-cv
    if (this.runtime.getCookie) {
      const cookieValue = await this.runtime.getCookie('.sohu.com', 'mp-cv')
      if (cookieValue) {
        this.spCm = cookieValue
        return
      }
    }
    // fallback: 生成值
    this.spCm = `100-${Date.now()}-${generateDeviceId()}`
  } catch (error) {
    // fallback: 生成值
    this.spCm = `100-${Date.now()}-${generateDeviceId()}`
  }
}
```

**sp-cm 获取优先级:**
1. **Cookie 读取**: 从 domain `.sohu.com` 读取 cookie `mp-cv` 的值
2. **Fallback 生成**: `"100-{timestamp}-{32位hex字符串}"`

### 3.3 generateDeviceId — 设备 ID 生成

```typescript
function generateDeviceId(): string {
  const chars = '0123456789abcdef'
  let result = ''
  for (let i = 0; i < 32; i++) {
    result += chars[Math.floor(Math.random() * chars.length)]
  }
  return result
}
```

生成 32 位十六进制随机字符串，在构造函数中调用一次，存入 `this.deviceId`。

## 4. Header 规则

完整的 `declarativeNetRequest` 规则列表:

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://mp.sohu.com/*',
    headers: {
      'Origin': 'https://mp.sohu.com',
      'Referer': 'https://mp.sohu.com/',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

| 属性 | 值 | 说明 |
|------|-----|------|
| `urlFilter` | `"*://mp.sohu.com/*"` | 匹配所有 mp.sohu.com 请求 |
| `headers.Origin` | `"https://mp.sohu.com"` | 设置 Origin 请求头 |
| `headers.Referer` | `"https://mp.sohu.com/"` | 设置 Referer 请求头 |
| `resourceTypes` | `["xmlhttprequest"]` | 仅对 XHR/fetch 请求生效 |

规则通过 `this.withHeaderRules(this.HEADER_RULES, async () => { ... })` 在 publish 期间自动注入和清除。

## 5. 发布流程

### Step-by-step API 调用

发布流程包含: 认证 -> 图片处理 -> 保存草稿（单次 API 调用）。

#### Step 1: 认证检查 (条件性)

如果 `this.accountInfo === null`，调用 `this.checkAuth()`。若 `!auth.isAuthenticated`，抛出 `"请先登录搜狐号"`。

#### Step 2: 内容准备与图片处理

```typescript
let content = article.html || ''
content = await this.processImages(
  content,
  (src) => this.uploadImageByUrl(src),
  {
    skipPatterns: ['sohu.com'],
    onProgress: options?.onImageProgress,
  }
)
```

- 跳过域名: `sohu.com`
- 每个外部图片调用 `this.uploadImageByUrl(src)` 上传

#### Step 3: 保存草稿 (核心 API 调用)

**API 调用:**

```
POST https://mp.sohu.com/mpbp/bp/news/v4/news/draft/v2?accountId={accountId}
```

- Method: `POST`
- Credentials: `include`
- Query parameter: `accountId={this.accountInfo.id}` — 账号 ID

**Headers:**
```typescript
{
  'Content-Type': 'application/json',
  'X-Requested-With': 'XMLHttpRequest',    // AJAX 标识
  'dv-id': this.deviceId,                  // 设备 ID (32位hex)
  'sp-cm': this.spCm,                      // sp-cm (来自 cookie 或生成)
}
```

**Request Body** (JSON):

```typescript
const postData = {
  title: article.title,              // 文章标题
  brief: '',                          // 摘要/简介 (空)
  content: content,                   // HTML 内容 (已处理图片)
  channelId: 24,                      // 频道 ID (固定 24)
  categoryId: -1,                     // 分类 ID (-1 = 未选择)
  id: 0,                              // 文章 ID (0 = 新建)
  userColumnId: 0,                    // 专栏 ID (0 = 无)
  columnNewsIds: [],                  // 专栏文章 ID 列表 (空)
  businessCode: 0,                    // 业务码
  declareOriginal: false,             // 声明原创
  cover: '',                          // 封面图 URL (空)
  topicIds: [],                       // 话题 ID 列表 (空)
  isAd: 0,                            // 是否广告: 0=否
  userLabels: '[]',                   // 用户标签 (JSON 空数组)
  reprint: false,                     // 是否转载
  customTags: '',                     // 自定义标签 (空)
  infoResource: 0,                    // 信息来源
  sourceUrl: '',                      // 来源 URL (空)
  visibleToLoginedUsers: 0,           // 仅登录用户可见: 0=否
  attrIds: [],                        // 属性 ID 列表 (空)
  auto: true,                         // 自动保存
  accountId: Number(this.accountInfo!.id),  // 账号 ID (数字类型)
}
```

完整 body 字段详解:

| 字段 | 值 | 类型 | 说明 |
|------|-----|------|------|
| `title` | `article.title` | string | 文章标题 |
| `brief` | `""` | string | 摘要 (空) |
| `content` | `content` | string | HTML 内容 |
| `channelId` | `24` | number | 频道 ID |
| `categoryId` | `-1` | number | 分类 (-1=未选择) |
| `id` | `0` | number | 文章 ID (0=新建) |
| `userColumnId` | `0` | number | 专栏 ID |
| `columnNewsIds` | `[]` | array | 专栏文章 ID |
| `businessCode` | `0` | number | 业务码 |
| `declareOriginal` | `false` | boolean | 声明原创 |
| `cover` | `""` | string | 封面 URL |
| `topicIds` | `[]` | array | 话题 ID |
| `isAd` | `0` | number | 广告标记 |
| `userLabels` | `"[]"` | string | 标签 (JSON 字符串) |
| `reprint` | `false` | boolean | 转载标记 |
| `customTags` | `""` | string | 自定义标签 |
| `infoResource` | `0` | number | 信息来源 |
| `sourceUrl` | `""` | string | 来源 URL |
| `visibleToLoginedUsers` | `0` | number | 登录可见性 |
| `attrIds` | `[]` | array | 属性 ID |
| `auto` | `true` | boolean | 自动保存 |
| `accountId` | `Number(accountInfo.id)` | number | 账号 ID |

**Response Type:**
```typescript
interface SaveResponse {
  success: boolean       // 是否成功
  data?: string | number // 文章/草稿 ID (可能是 string 或 number)
  msg?: string           // 错误消息
}
```

**成功判定:**
```typescript
if (!res.success) {
  throw new Error(res.msg || '保存失败')
}
```

成功条件: `res.success === true`。
成功时: `const postId = res.data`

**失败处理:**
- 抛出 `new Error(res.msg || '保存失败')`

#### Step 4: 构造 postId 和 postUrl

```typescript
const postId = res.data
const draftUrl = `https://mp.sohu.com/mpfe/v4/contentManagement/news/addarticle?spm=smmp.articlelist.0.0&contentStatus=2&id=${postId}`
```

draftUrl 查询参数:
- `spm=smmp.articlelist.0.0`
- `contentStatus=2`
- `id={postId}`

**返回结果:**
```typescript
{
  postId: String(postId),
  postUrl: draftUrl,
  draftOnly: options?.draftOnly ?? true,
}
```

## 6. 图片上传

### 上传方式: URL -> Blob -> FormData multipart 上传

搜狐号仅支持一种上传方式: 下载外部图片 -> FormData 上传。

### 完整流程

#### Step 1: 前置条件检查

```typescript
if (!this.accountInfo) {
  throw new Error('未登录')
}
```

#### Step 2: 下载图片

```typescript
const imageResponse = await fetch(src)
if (!imageResponse.ok) {
  throw new Error('图片下载失败: ' + src)
}
const imageBlob = await imageResponse.blob()
```

#### Step 3: 构造 FormData

```typescript
const formData = new FormData()
formData.append('file', imageBlob, 'image.jpg')
formData.append('accountId', this.accountInfo.id)
```

FormData 字段:

| 字段 | 值 | 说明 |
|------|-----|------|
| `file` | Blob (filename=`"image.jpg"`) | 图片文件 |
| `accountId` | `this.accountInfo.id` (string) | 账号 ID |

#### Step 4: 上传请求

```
POST https://mp.sohu.com/commons/front/outerUpload/image/file?accountId={accountId}
```

- Method: `POST`
- Credentials: `include`
- Query: `accountId={this.accountInfo.id}`
- Body: `formData` (浏览器自动设置 Content-Type)
- 无额外自定义 headers

#### Step 5: 响应解析

**Response Type:**
```typescript
interface UploadResponse {
  url?: string    // 上传后的图片 URL
  msg?: string    // 错误消息
}
```

**成功判定:**
```typescript
if (!res.url) {
  throw new Error('图片上传失败:' + (res.msg))
}
```

**失败处理:**
- 抛出 `new Error('图片上传失败:' + res.msg)`

**返回结果:**
```typescript
{
  url: res.url  // 上传后的图片 URL
}
```

### 错误处理总结

| 错误场景 | 错误消息 |
|----------|----------|
| 未登录 (无 accountInfo) | `"未登录"` |
| 图片下载 HTTP 非 OK | `"图片下载失败: " + src` |
| 图片上传无 url | `"图片上传失败:" + res.msg` |

## 7. 平台特有逻辑

### 7.1 多子账号支持

搜狐号一个主账号下可以有多个子账号。认证时:
- 使用 `/account/list` API 获取所有分组和子账号
- 遍历 `res.data.data` 中的所有分组，收集所有 `accounts`
- 默认使用第一个子账号 (`allAccounts[0]`)
- 用户名显示: 单账号直接显示昵称，多账号追加 `(共N个子账号)`

### 7.2 sp-cm 签名

sp-cm 是一个防重放/防 CSRF 的签名 header，值通过以下优先级获取:
1. 从 cookie `mp-cv` (domain `.sohu.com`) 读取
2. Fallback: `"100-{timestamp}-{32位随机hex}"`

### 7.3 dv-id 设备 ID

每次 adapter 实例化时生成一个 32 位十六进制随机字符串:
```typescript
this.deviceId = generateDeviceId()
```

同一 adapter 实例所有请求共用该 deviceId。

### 7.4 X-Requested-With

发布请求头携带 `X-Requested-With: XMLHttpRequest`，标记为 AJAX 请求（搜狐号服务端可能对此校验）。

### 7.5 防缓存时间戳

checkAuth 请求附加 `_={Date.now()}` 查询参数，防止浏览器缓存认证响应。

### 7.6 Content-Type: application/json

搜狐号是少数使用 `application/json` 作为发布请求 Content-Type 的平台（大部分平台使用 `application/x-www-form-urlencoded`）。

### 7.7 图片跳过域名

- `sohu.com` — 已存在于搜狐号 CDN 的图片无需重复上传。

### 7.8 固定字段值

- `channelId: 24` — 固定频道
- `categoryId: -1` — 未选择分类
- `id: 0` — 新建（非更新）文章
- `businessCode: 0` — 固定业务码
