# 51CTO API

## 1. 平台信息

- **适配器类名**: `Cto51Adapter` (extends `CodeAdapter`)
- **适配器文件**: `packages/core/src/adapters/platforms/cto51.ts`
- **完整 meta 对象**:

```typescript
meta: PlatformMeta = {
  id: '51cto',
  name: '51CTO',
  icon: 'https://blog.51cto.com/favicon.ico',
  homepage: 'https://blog.51cto.com/blogger/publish',
  capabilities: ['article', 'draft', 'image_upload'],
}
```

---

## 2. 预处理配置

```typescript
readonly preprocessConfig = {
  outputFormat: 'markdown' as const,
}
```

- `outputFormat: 'markdown'` -- 51CTO 支持 Markdown 编辑器模式，可以直接提交 Markdown 内容。

---

## 3. 认证机制

### 3.1 页面抓取

**请求**:

```
GET https://blog.51cto.com/blogger/publish
Method: GET
Credentials: include
```

### 3.2 页面正则提取

```typescript
// 1. 提取用户信息 (头像和用户链接)
const imgMatch = html.match(/<li class="more user">\s*<a[^>]*href="([^"]+)"[^>]*>\s*<img[^>]*src="([^"]+)"/)
// 匹配示例:
// <li class="more user">
//   <a href="https://blog.51cto.com/username" target="_blank">
//     <img src="https://s2.51cto.com/images/avatar.jpg" alt="">
//   </a>
// </li>
// 提取组 1 = 用户主页链接 (href)
// 提取组 2 = 头像 URL (src)

// 2. 提取 CSRF token
const csrfMatch = html.match(/<meta\s+name="csrf-token"\s+content="([^"]+)"/)
// 匹配示例: <meta name="csrf-token" content="abc123def456...">
// 提取组 1 = CSRF token 值
```

### 3.3 用户 ID 提取

```typescript
const uid = userLink.split('/').filter(Boolean).pop() || ''
// 从用户主页链接中提取最后一段作为 uid
// 例: "https://blog.51cto.com/johndoe" → "johndoe"
```

### 3.4 认证判断

`imgMatch` 不为空即认为已登录。`csrfMatch` 为可选（但缺少时发布会失败）。

### 3.5 用户信息映射

| AuthResult 字段 | 来源 |
|---|---|
| `userId` | URL path 最后一段 (用户名) |
| `username` | 同上 (uid) |
| `avatar` | `imgMatch[2]` (头像 src) |

### 3.6 CSRF Token 存储

```typescript
private csrf: string | null = null
```

`csrf` 存储在实例字段上，用于后续发布时的 `_csrf` 参数。

---

## 4. Header 规则

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://blog.51cto.com/*',
    headers: {
      Origin: 'https://blog.51cto.com',
      Referer: 'https://blog.51cto.com/blogger/publish',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

单条规则覆盖 `blog.51cto.com` 下的所有 XMLHttpRequest，添加 `Origin` 和 `Referer` (指向发布页面)。

---

## 5. 发布流程

### 5.1 流程概览

1. 确保已获取 CSRF token（若未获取则重新 `checkAuth`）→ 2. 确定内容格式（优先 Markdown，回退 HTML）→ 3. 上传所有图片 → 4. POST 保存草稿

### 5.2 内容格式选择

```typescript
const hasMarkdown = !!article.markdown
let content = article.markdown || article.html || ''
content = await this.processImages(content, (src) => this.uploadImageByUrl(src))
```

### 5.3 保存草稿

**请求**:

```
POST https://blog.51cto.com/blogger/draft
Method: POST
Credentials: include
Headers:
  Content-Type: application/x-www-form-urlencoded; charset=UTF-8
  X-Requested-With: XMLHttpRequest
  Accept: application/json, text/javascript, */*; q=0.01
Body (URLSearchParams):
  title: "{article.title}"
  content: "{processed_content}"
  pid: ""                           // 父级 ID (空)
  cate_id: ""                       // 分类 ID (空)
  custom_id: "0"                    // 自定义 ID
  tag: ""                           // 标签 (空)
  abstract: ""                      // 摘要 (空)
  banner_type: "0"                  // 横幅类型: 0 = 无
  blog_type: "1"                    // 博客类型: 1 = 文章
  copy_code: "1"                    // 复制代码: 1 = 允许
  is_hide: "0"                      // 隐藏: 0 = 不隐藏
  top_time: "0"                     // 置顶时间: 0 = 不置顶
  is_comment: "0"                   // 评论: 0 = 允许
  is_old: "{hasMarkdown ? '0' : '2'}"  // 编辑器模式: 0 = Markdown, 2 = 富文本
  blog_id: ""                       // 博客 ID (空 = 新建)
  did: ""                           // 文档 ID (空 = 新建)
  work_id: ""                       // 工作 ID
  class_id: ""                      // 班级 ID
  subjectId: ""                     // 专题 ID
  import_type: "-1"                 // 导入类型: -1 = 无
  invite_code: ""                   // 邀请码
  raffle: ""                        // 抽奖
  orig: ""                          // 原创声明
  _csrf: "{this.csrf}"             // CSRF token
```

### 5.4 响应解析

```typescript
// 响应为通用 JSON 对象
const res = await response.json()

// 成功判断: res.status === 1 && res.data 存在
if (res.status !== 1 || !res.data) {
  throw new Error(res.msg || '发布失败')
}
```

**响应类型 (推断)**:

```typescript
interface Cto51DraftResponse {
  status: number         // 1 = 成功
  msg?: string           // 错误消息
  data?: {
    did: string | number // 文档 ID
    // ...其他字段
  }
}
```

### 5.5 postId 提取与 postUrl 构造

```typescript
postId: String(res.data.did)
postUrl: `https://blog.51cto.com/blogger/draft/${res.data.did}`
```

---

## 6. 图片上传

### 6.1 整体上传流程

51CTO 的图片上传使用三阶段流程，最终上传到腾讯云 COS:

1. **获取上传签名** (`getUploadSign`)
2. **获取上传配置** (`getUploadConfig`) -- 获取 COS 临时凭证
3. **上传到腾讯云 COS** (`uploadToCOS`)

### 6.2 阶段 1: 获取上传签名

**请求**:

```
POST https://blog.51cto.com/getUploadSign
Method: POST
Credentials: include
Headers:
  Content-Type: application/x-www-form-urlencoded; charset=UTF-8
  X-Requested-With: XMLHttpRequest
  Referer: https://blog.51cto.com/blogger/publish
  Origin: https://blog.51cto.com
Body (raw string):
  upload_type=image
```

**响应类型接口**:

```typescript
interface UploadSignResponse {
  code: number           // 0 = 成功
  msg: string
  data: {
    allows: string       // 允许的文件类型
    sizeLimit: number    // 文件大小限制
    sizeLimitMessage: string
    url: string          // COS 基础 URL
    sign: string         // 上传签名 (用于阶段 2)
  }
}
```

成功条件: `res.code === 0`。

### 6.3 阶段 2: 获取上传配置

**请求**:

```
POST https://blog.51cto.com/getUploadConfig
Method: POST
Credentials: include
Headers:
  Content-Type: application/x-www-form-urlencoded; charset=UTF-8
  X-Requested-With: XMLHttpRequest
Body (URLSearchParams):
  upload_type: "image"
  upload_sign: "{signData.sign}"      // 来自阶段 1 的 sign
  ext: "{mimeType}"                   // 文件 MIME 类型，如 "image/jpeg"
  name: "{filename}"                  // 文件名，如 "1712345678.jpeg"
```

**响应类型接口**:

```typescript
interface UploadConfigResponse {
  code: number           // 0 = 成功
  msg: string
  data: {
    url: string          // COS 上传 URL
    fields: {
      key: string                         // COS 对象 key
      policy: string                      // COS policy
      'x-amz-algorithm': string           // 签名算法
      'x-amz-signature': string           // 签名
      'x-amz-credential': string          // 临时凭证
      'X-Amz-Date': string                // 请求日期
    }
  }
}
```

成功条件: `res.code === 0`。

### 6.4 阶段 3: 上传到腾讯云 COS

**请求**:

```
POST {configData.url}    // 动态 COS URL，来自阶段 2
Method: POST
Body: FormData (字段按顺序添加，顺序很重要!)
  1. key: "{fields.key}"
  2. policy: "{fields.policy}"
  3. x-amz-algorithm: "{fields['x-amz-algorithm']}"
  4. x-amz-signature: "{fields['x-amz-signature']}"
  5. x-amz-credential: "{fields['x-amz-credential']}"
  6. X-Amz-Date: "{fields['X-Amz-Date']}"
  7. Content-Type: "{file.type}"
  8. file: <File object>
```

成功条件: `response.ok === true`。

### 6.5 图片 URL 构造

```typescript
// 上传成功后，图片通过 51CTO CDN 访问
return `https://s2.51cto.com/${fields.key}`
```

URL 模板: `https://s2.51cto.com/{COS对象key}`

### 6.6 图片下载 (URL 上传流程)

```typescript
// 1. 通过 runtime fetch 下载图片
const imageResponse = await this.runtime.fetch(url)
const blob = await imageResponse.blob()

// 2. 确定文件类型和名称
const mimeType = blob.type || 'image/jpeg'
const ext = mimeType.split('/')[1] || 'jpeg'
const filename = `${Date.now()}.${ext}`
const file = new File([blob], filename, { type: mimeType })
```

### 6.7 跳过规则

无显式跳过规则。所有图片都会尝试上传（无 `skipPatterns`）。

---

## 7. 平台特有逻辑

- **三阶段图片上传**: 51CTO 使用腾讯云 COS 作为图片存储，上传需要先向 51CTO 后端获取签名和凭证，再直传 COS。这是最复杂的图片上传流程之一。

- **FormData 字段顺序依赖**: COS 上传的 FormData 中，`key`、`policy`、签名相关字段必须在 `file` 字段之前以正确顺序排列，否则 COS 会拒绝请求。

- **编辑器模式检测**: `is_old` 参数的值为 `'0'` (Markdown 模式) 或 `'2'` (富文本模式)，由 `hasMarkdown` 判断。如果文章有 Markdown 内容则使用 Markdown 模式，否则使用富文本模式。

- **CSRF Token**: CSRF token 从发布页面的 `<meta name="csrf-token">` 标签中提取，存储在实例上，用于每次发布请求的 `_csrf` 参数。

- **错误处理**: 发布响应通过 `res.status !== 1` 判断失败（非零 status 即为错误），错误消息来自 `res.msg`。

- **上传签名独立请求**: 获取上传签名和获取上传配置是两个独立的 API 调用，尽管它们共享一些参数。签名阶段不需要文件信息，配置阶段需要签名 + 文件信息。
