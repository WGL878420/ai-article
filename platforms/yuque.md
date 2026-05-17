# 语雀 (Yuque) API Documentation

## 1. 平台信息

- **Adapter Class**: `YuqueAdapter` (extends `CodeAdapter`)
- **Source File**: `packages/core/src/adapters/platforms/yuque.ts`
- **Meta**:
  - `id`: `"yuque"`
  - `name`: `"语雀"`
  - `icon`: `"https://gw.alipayobjects.com/zos/rmsportal/UTjFYEzMSYVwzxIGVhMu.png"`
  - `homepage`: `"https://www.yuque.com/dashboard"`
  - `capabilities`: `["article", "draft", "image_upload"]`

## 2. 预处理配置

```typescript
readonly preprocessConfig = {
  outputFormat: 'markdown' as const,
  removeSpecialTags: true,
  removeSpecialTagsWithParent: true,
  processCodeBlocks: true,
}
```

实际生效的完整配置（与 `DEFAULT_PREPROCESS_CONFIG` 合并后）:

| 字段 | 值 | 说明 |
|------|-----|------|
| `outputFormat` | `"markdown"` | 语雀使用 Markdown 格式 (后续转为 lake) |
| `removeSpecialTags` | `true` | 移除微信特殊标签 |
| `removeSpecialTagsWithParent` | `true` | 移除特殊标签时同时移除父元素 |
| `processCodeBlocks` | `true` | 处理代码块 |
| `removeComments` | `true` | 移除 HTML 注释 |
| `removeSvgImages` | `true` | 移除 SVG 占位图片 |
| `removeIframes` | `true` | 移除 iframe |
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

## 3. 认证机制

### 3.1 getCsrfToken — 获取 CSRF Token (Cookie 读取)

**方法:**

```typescript
private async getCsrfToken(): Promise<string> {
  if (this.runtime.getCookie) {
    const value = await this.runtime.getCookie('.yuque.com', 'yuque_ctoken')
    if (!value) {
      throw new Error('请先登录语雀')
    }
    return value
  }
  throw new Error('请先登录语雀')
}
```

- 通过 `this.runtime.getCookie('.yuque.com', 'yuque_ctoken')` 读取 domain `.yuque.com` 下的 cookie `yuque_ctoken`
- Cookie 值即为 CSRF token
- 如果 cookie 不存在或 runtime 不支持 getCookie，抛出 `"请先登录语雀"`
- Token 存入 `this.csrfToken`

### 3.2 checkAuth — 验证登录状态并获取用户信息

**前置步骤:** 先调用 `getCsrfToken()` 获取 CSRF token。

**API 调用:**

```
GET https://www.yuque.com/api/mine/common_used
```

- Method: `GET`
- Credentials: `include`
- Headers:
  ```
  x-csrf-token: {csrfToken}
  ```

**Response Type:**
```typescript
interface YuqueUserInfo {
  id: number
  name: string
  avatar_url: string
}

interface YuqueBook {
  target_id: number
  user: YuqueUserInfo
}

interface AuthResponse {
  data?: {
    books?: YuqueBook[]
  }
}
```

**Response JSON 字段路径:**
- `res.data` — 响应数据对象
- `res.data.books` — 用户的知识库列表 (数组)
- `res.data.books[0]` — 第一个知识库
- `res.data.books[0].user` — 知识库的 owner 用户信息
- `res.data.books[0].user.id` — 用户 ID
- `res.data.books[0].user.name` — 用户昵称
- `res.data.books[0].user.avatar_url` — 头像 URL
- `res.data.books[0].target_id` — 知识库 target_id (用作 bookId)

**认证成功判定:**
```typescript
if (res.data?.books && res.data.books.length > 0) {
  // 认证成功
}
```

成功时:
- `this.userInfo` = `res.data.books[0].user`
- `this.bookId` = `res.data.books[0].target_id`
- 返回 `{ isAuthenticated: true, userId: String(firstBook.user.id), username: firstBook.user.name, avatar: firstBook.user.avatar_url }`

**认证失败判定:**
- `fetch()` 异常 -> `{ isAuthenticated: false, error: error.message }`
- `res.data?.books` 不存在或为空数组 -> `{ isAuthenticated: false }`

## 4. Header 规则

完整的 `declarativeNetRequest` 规则列表:

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://www.yuque.com/api/*',
    headers: {
      'Origin': 'https://www.yuque.com',
      'Referer': 'https://www.yuque.com/dashboard',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

| 属性 | 值 | 说明 |
|------|-----|------|
| `urlFilter` | `"*://www.yuque.com/api/*"` | 匹配所有 www.yuque.com/api/ 下的请求 |
| `headers.Origin` | `"https://www.yuque.com"` | 设置 Origin 请求头 |
| `headers.Referer` | `"https://www.yuque.com/dashboard"` | 设置 Referer 请求头 |
| `resourceTypes` | `["xmlhttprequest"]` | 仅对 XHR/fetch 请求生效 |

规则通过 `this.withHeaderRules(this.HEADER_RULES, async () => { ... })` 在 publish 期间自动注入和清除。

## 5. 发布流程

### Step-by-step API 调用

发布流程包含 4 个 API 调用: 创建文档、图片处理、格式转换、保存内容。

#### Step 1: 认证检查 (条件性)

如果 `this.userInfo === null` 或 `this.bookId === null`，调用 `this.checkAuth()`。若 `!auth.isAuthenticated`，抛出 `"请先登录语雀"`。

#### Step 2: 创建文档

**API 调用:**

```
POST https://www.yuque.com/api/docs
```

- Method: `POST`
- Credentials: `include`
- Headers:
  ```
  Content-Type: application/json
  x-csrf-token: {this.csrfToken}
  ```

**Request Body** (JSON):
```typescript
{
  title: article.title,   // 文章标题
  type: 'Doc',            // 文档类型: 'Doc'
  format: 'lake',          // 内容格式: 'lake' (语雀自有格式)
  book_id: this.bookId,    // 知识库 ID (来自 checkAuth 的 target_id)
  status: 0,               // 文档状态: 0=草稿
}
```

**Response Type:**
```typescript
interface CreateResponse {
  data?: {
    id: number    // 新创建的文档 ID
  }
  message?: string
}
```

**成功判定:**
```typescript
if (!createRes.data?.id) {
  throw new Error(createRes.message || '创建文档失败')
}
```

成功时:
- `const postId = createRes.data.id`
- `this.currentPostId = postId`

**失败处理:**
- 抛出 `new Error(createRes.message || '创建文档失败')`

#### Step 3: 图片处理

- 取 `article.markdown` 或空字符串作为原始 Markdown
- 调用 `this.processImages()`:
  - `skipPatterns`: `['yuque.com', 'cdn.nlark.com']`
  - `onProgress`: `options?.onImageProgress`
  - 对每个非跳过的图片调用 `this.uploadImageByUrl(src)` 上传

#### Step 4: Markdown 转 Lake 格式

**API 调用:**

```
POST https://www.yuque.com/api/docs/convert
```

- Method: `POST`
- Credentials: `include`
- Headers:
  ```
  Content-Type: application/json
  x-csrf-token: {this.csrfToken}
  ```

**Request Body** (JSON):
```typescript
{
  from: 'markdown',     // 源格式
  to: 'lake',            // 目标格式 (语雀自有格式)
  content: markdown,     // Markdown 内容 (已处理图片)
}
```

**Response Type:**
```typescript
interface ConvertResponse {
  data?: {
    content: string    // 转换后的 lake 格式内容
  }
}
```

**成功判定:**
```typescript
if (!convertRes.data?.content) {
  throw new Error('内容转换失败')
}
```

成功时:
- `const lakeContent = convertRes.data.content`

**失败处理:**
- 抛出 `new Error('内容转换失败')`

#### Step 5: 保存文档内容

**API 调用:**

```
PUT https://www.yuque.com/api/docs/{postId}/content
```

- Method: `PUT`
- Credentials: `include`
- URL 路径参数: `{postId}` = `this.currentPostId`
- Headers:
  ```
  Content-Type: application/json
  x-csrf-token: {this.csrfToken}
  ```

**Request Body** (JSON):
```typescript
{
  format: 'lake',                                                             // 内容格式
  body_asl: lakeContent,                                                       // lake 格式的抽象语法层内容
  body: `<div class="lake-content" typography="traditional">${lakeContent}</div>`,  // 带包装的 body
  body_html: `<div class="lake-content" typography="traditional">${lakeContent}</div>`, // body HTML (同 body)
  draft_version: 0,                                                            // 草稿版本号
  sync_dynamic_data: false,                                                     // 不同步动态数据
  save_type: 'auto',                                                            // 保存类型: auto
  edit_type: 'Lake',                                                            // 编辑类型: Lake
}
```

请求体字段详解:

| 字段 | 值 | 说明 |
|------|-----|------|
| `format` | `"lake"` | 内容格式 |
| `body_asl` | `lakeContent` | Lake ASL (Abstract Syntax Layer) 内容 |
| `body` | `` `<div class="lake-content" typography="traditional">${lakeContent}</div>` `` | 带 div 包装的 body |
| `body_html` | 同 `body` | body 的 HTML 版本 |
| `draft_version` | `0` | 草稿版本号 |
| `sync_dynamic_data` | `false` | 不同步动态数据 |
| `save_type` | `"auto"` | 自动保存 |
| `edit_type` | `"Lake"` | Lake 编辑器类型 |

**Response:**
- 无特定类型约束 (仅打日志)
- `const saveRes = await saveResponse.json()`

#### Step 6: 构造 postId 和 postUrl

```typescript
const draftUrl = `https://www.yuque.com/go/doc/${postId}/edit`
```

**返回结果:**
```typescript
{
  postId: String(postId),       // 文档 ID (转为 string)
  postUrl: draftUrl,             // 编辑页面 URL
  draftOnly: options?.draftOnly ?? true,
}
```

## 6. 图片上传

### 上传方式: URL -> Blob -> FormData multipart 上传

语雀仅支持一种上传方式: 下载图片 -> FormData 上传。

### 完整流程

#### Step 1: 前置条件检查

```typescript
if (!this.currentPostId) {
  throw new Error('文档 ID 未设置')
}
```

`this.currentPostId` 必须在创建文档 (Step 2) 之后、上传图片之前已设置。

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
```

FormData 仅有一个字段:

| 字段 | 值 | 说明 |
|------|-----|------|
| `file` | Blob (filename=`"image.jpg"`) | 图片文件, 固定文件名 |

#### Step 4: 上传请求

```
POST https://www.yuque.com/api/upload/attach?attachable_type=Doc&attachable_id={postId}&type=image
```

- Method: `POST`
- Credentials: `include`
- Query parameters:
  - `attachable_type=Doc` — 附件关联类型
  - `attachable_id={postId}` — 关联的文档 ID (this.currentPostId)
  - `type=image` — 上传类型
- Headers:
  ```
  x-csrf-token: {this.csrfToken}
  ```
- Body: `formData` (浏览器自动设置 Content-Type)

#### Step 5: 响应解析

**Response Type:**
```typescript
interface UploadResponse {
  data?: {
    attachment_id: string   // 附件 ID
    url: string             // 上传后的图片 URL
  }
}
```

**成功判定:**
```typescript
if (!res.data?.url) {
  throw new Error('图片上传失败')
}
```

**失败处理:**
- 抛出 `new Error('图片上传失败')`

**返回结果:**
```typescript
{
  url: res.data.url  // 上传后的图片 URL
}
```

### 错误处理总结

| 错误场景 | 错误消息 |
|----------|----------|
| postId 未设置 | `"文档 ID 未设置"` |
| 图片下载 HTTP 非 OK | `"图片下载失败: " + src` |
| 图片上传无 url | `"图片上传失败"` |

## 7. 平台特有逻辑

### 7.1 Lake 格式转换

语雀使用自有 Lake 格式存储内容。发布需要额外的转换步骤:
1. Markdown -> Lake 转换 (通过 `/api/docs/convert`)
2. 保存时同时提供 `body_asl` (Lake 格式) 和 `body`/`body_html` (HTML 包装)

### 7.2 body 包装模板

保存时 body 和 body_html 使用统一的包装模板:
```
<div class="lake-content" typography="traditional">{lakeContent}</div>
```

### 7.3 CSRF Token 管理

CSRF token 从 cookie `yuque_ctoken` 读取，在所有写操作 API 中通过 `x-csrf-token` header 传递。

### 7.4 文档 ID 两阶段

图片上传依赖先创建文档获取 `postId`:
1. 先 `POST /api/docs` 创建文档 -> 获得 `postId`
2. 图片上传时使用 `attachable_id={postId}` 关联到该文档

### 7.5 图片跳过域名

图片处理跳过语雀自有 CDN 域名:
- `yuque.com` — 语雀自有
- `cdn.nlark.com` — 语雀 CDN

### 7.6 知识库选择

认证时使用 `res.data.books[0]` (第一个知识库)。多个知识库时，取 `target_id` 作为默认发布目标。
