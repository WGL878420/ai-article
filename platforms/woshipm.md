# 人人都是产品经理 (Woshipm) API

## 1. 平台信息

- **适配器类名**: `WoshipmAdapter` (extends `CodeAdapter`)
- **适配器文件**: `packages/core/src/adapters/platforms/woshipm.ts`
- **完整 meta 对象**:

```typescript
readonly meta: PlatformMeta = {
  id: 'woshipm',
  name: '人人都是产品经理',
  icon: 'https://www.woshipm.com/favicon.ico',
  homepage: 'https://www.woshipm.com',
  capabilities: ['article', 'draft', 'image_upload'],
}
```

---

## 2. 预处理配置

```typescript
readonly preprocessConfig = {
  outputFormat: 'html' as const,
  removeEmptyLines: true,
}
```

- `outputFormat: 'html'` -- 平台使用 HTML 格式发布（WordPress AJAX 风格，`post_content` 字段接收 HTML）。
- `removeEmptyLines: true` -- 移除内容中的空行以减小 payload。

---

## 3. 认证机制

### 3.1 页面抓取阶段

**请求**:

```
GET https://www.woshipm.com/writing
Method: GET
Credentials: include
```

**页面正则提取**:

```typescript
// 提取 jltoken (又拍云上传鉴权 token)
const jltokenMatch = pageText.match(/"jltoken"\s*:\s*"([^"]+)"/)
// 匹配示例: "jltoken":"eyJhbGciOiJIUzI1NiIs..."
// 提取组 1 = token 值

// 提取 uid (用户 ID)
const uidMatch = pageText.match(/var\s+userSettings\s*=\s*\{[^}]*"uid"\s*:\s*"(\d+)"/)
// 匹配示例: var userSettings = {"url":"\/","uid":"1585",...}
// 提取组 1 = 用户数字 ID
```

- `jltoken` 存储在私有字段 `this.jltoken`，用于后续图片上传的 `jlstar` header。
- 如果 `uidMatch` 为空，直接返回 `{ isAuthenticated: false }`。

### 3.2 API 验证阶段

**请求**:

```
GET https://www.woshipm.com/api2/user/profile?uid={uid}
Method: GET
Credentials: include
Headers:
  X-Requested-With: XMLHttpRequest
```

**响应类型接口**:

```typescript
interface WoshipmProfileResponse {
  CODE?: number
  RESULT?: {
    userInfoVo?: {
      uid?: number
      nickName?: string
      avartar?: string  // 注意: API 返回的字段拼写是 "avartar" 而非 "avatar"
    }
  }
}
```

**认证判断**: `data.CODE === 200 && data.RESULT?.userInfoVo?.uid` 为 true 表示已登录。

**用户信息映射**:

| AuthResult 字段 | 来源 |
|---|---|
| `userId` | `data.RESULT.userInfoVo.uid` |
| `username` | `data.RESULT.userInfoVo.nickName` |
| `avatar` | `data.RESULT.userInfoVo.avartar` |

---

## 4. Header 规则

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://woshipm.com/wp-admin/admin-ajax.php*',
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    resourceTypes: ['xmlhttprequest'],
  },
  {
    urlFilter: '*://woshipm.com/api2/*',
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    resourceTypes: ['xmlhttprequest'],
  },
  {
    urlFilter: '*://woshipm.com/tensorflow/upyun/upload*',
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

三条规则针对三个不同的 API 端点，均添加 `X-Requested-With: XMLHttpRequest` header。Woshipm 的 WordPress 后端依赖此 header 来区分 AJAX 请求和普通请求。

---

## 5. 发布流程

### 5.1 流程概览

1. 设置 Header 规则 → 2. 使用预处理好的 `article.html` → 3. 处理图片（上传到又拍云，替换 URL）→ 4. POST 创建草稿 → 5. 解析响应获取 `post_id`

### 5.2 图片处理

跳过规则: 图片 URL 包含 `woshipm.com` 或 `image.woshipm.com` 的跳过上传（已在平台上）。

```typescript
content = await this.processImages(
  content,
  (src) => this.uploadImageByUrl(src),
  {
    skipPatterns: ['woshipm.com', 'image.woshipm.com'],
  }
)
```

### 5.3 创建草稿

**请求**:

```
POST https://www.woshipm.com/wp-admin/admin-ajax.php
Method: POST
Credentials: include
Headers:
  Content-Type: application/x-www-form-urlencoded
  X-Requested-With: XMLHttpRequest
Body (URLSearchParams):
  action=add_draft
  post_title={article.title}
  post_content={processed_html_content}
```

**响应解析**:

```typescript
interface WoshipmDraftResponse {
  post_id?: string | number  // 草稿 ID
  url?: string                // 草稿页面 URL（可选）
  success?: boolean
  error?: string
}
```

- `post_id` 存在表示成功。
- 如果 `post_id` 不存在，抛出 `createData.error || '创建草稿失败: 无效响应'`。

**postId 提取与 postUrl 构造**:

```typescript
const draftId = String(createData.post_id)
const draftUrl = createData.url || `https://www.woshipm.com/writing?pid=${draftId}`
```

---

## 6. 图片上传

### 6.1 整体上传流程

1. 通过 URL 下载图片（使用 `this.runtime.fetch` 以支持跨域，`credentials: 'omit'`）
2. 从 URL 提取文件名（`pathname.split('/').pop()`，默认 `image.png`）
3. 调用内部二进制上传方法

### 6.2 图片下载

```typescript
const imageResponse = await this.runtime.fetch(src, { credentials: 'omit' })
const blob = await imageResponse.blob()
```

### 6.3 上传请求

```
POST https://www.woshipm.com/tensorflow/upyun/upload
Method: POST
Credentials: include
Headers:
  Origin: https://www.woshipm.com
  Referer: https://www.woshipm.com/writing
  jlstar: Bearer {jltoken}    // 仅在 jltoken 存在时添加
Body: FormData
  action: "wpuf_insert_image"
  name: "{filename}"           // 从 URL 提取的文件名
  files: <Blob>                // 文件 blob，filename 参数 = 从 URL 提取的文件名
```

### 6.4 响应类型接口

```typescript
interface WoshipmUploadResponse {
  data?: Array<{ url?: string }>
  error?: string
}
```

- 成功: `data.data[0].url` 即为上传后的图片 URL。
- 失败: 抛出 `data.error || 'Failed to upload image'`。

### 6.5 URL 后处理

无需后处理。又拍云返回的是完整的图片 URL，直接使用。

### 6.6 `uploadImage` 公开方法 (Blob 上传)

当通过 UI 直接上传 Blob 时，调用 `uploadImageBinaryInternal(file, filename)`，内部逻辑与 URL 上传的步骤 3 完全相同。

### 6.7 跳过规则

- `skipPatterns: ['woshipm.com', 'image.woshipm.com']` -- 已在平台上托管的图片不需要重新上传。

---

## 7. 平台特有逻辑

- **WordPress AJAX 风格 API**: woshipm 基于 WordPress 构建，草稿 API 是标准的 `admin-ajax.php` 端点，使用 `action` 参数区分操作。
- **API 字段拼写错误**: `/api2/user/profile` 响应中的头像字段名为 `avartar`（非标准拼写 `avatar`），适配器直接映射原始字段名。
- **jltoken 生命周期**: `jltoken` 从 `/writing` 页面 HTML 中提取，存储在适配器实例上（`this.jltoken`），用于整个生命周期内的图片上传鉴权。每次 `checkAuth` 会刷新该 token。
- **JSON 解析容错**: 创建草稿的响应可能不是有效 JSON，适配器会捕获解析异常并返回错误信息的前 100 个字符。
- **`uploadImage` 覆盖**: 类直接覆盖了基类的 `uploadImage(file: Blob, filename?: string)` 方法，直接调用 `uploadImageBinaryInternal`，而非基类默认的 `blobToDataUri` → `uploadImageByUrl` 路径。
