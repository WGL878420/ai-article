# 豆瓣 (Douban) API

## 1. 平台信息

- **适配器类名**: `DoubanAdapter` (extends `CodeAdapter`)
- **适配器文件**: `packages/core/src/adapters/platforms/douban.ts`
- **完整 meta 对象**:

```typescript
readonly meta: PlatformMeta = {
  id: 'douban',
  name: '豆瓣',
  icon: 'https://www.douban.com/favicon.ico',
  homepage: 'https://www.douban.com/note/create',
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

- `outputFormat: 'markdown'` -- 平台接收 Markdown，然后通过 `markdownToDraft()` 转换为 Draft.js 格式（JSON 字符串）再发给豆瓣 API。

---

## 3. 认证机制

### 3.1 页面抓取

**请求**:

```
GET https://www.douban.com/note/create
Method: GET
Credentials: include
```

### 3.2 页面正则提取

```typescript
// 1. 提取用户名
const userNameMatch = html.match(/_USER_NAME\s*=\s*['"]([^'"]+)['"]/)
// 匹配示例: _USER_NAME = '张三'
// 提取组 1 = 用户名

// 2. 提取用户头像
const userAvatarMatch = html.match(/_USER_AVATAR\s*=\s*['"]([^'"]+)['"]/)
// 匹配示例: _USER_AVATAR = 'https://img1.doubanio.com/icon/u123456.jpg'
// 提取组 1 = 头像 URL

// 3. 提取 note_id (草稿 ID)
const noteIdMatch = html.match(/name="note_id"\s+value="(\d+)"/)
// 匹配示例: <input type="hidden" name="note_id" value="12345678">
// 提取组 1 = note_id 数字

// 4. 提取 ck (CSRF token)
const ckMatch = html.match(/name="ck"\s+value="([^"]+)"/)
// 匹配示例: <input type="hidden" name="ck" value="abc123def456">
// 提取组 1 = ck 值

// 5. 提取 _POST_PARAMS (获取 upload_auth_token)
const postParamsMatch = html.match(/_POST_PARAMS\s*=\s*(\{[\s\S]*?\});/)
// 从 _POST_PARAMS 对象中提取 siteCookie.value
const siteCookieMatch = postParamsMatch[1].match(/siteCookie[^}]*value\s*:\s*['"]([^'"]+)['"]/)
// 提取组 1 = upload_auth_token 值
```

### 3.3 内部状态存储

```typescript
// 接口定义
interface DoubanFormData {
  note_id: string    // 草稿 ID
  ck: string         // CSRF token
}

interface DoubanPostParams {
  siteCookie: {
    value: string    // upload_auth_token
  }
}

// 实例字段
private username: string = ''
private avatar: string = ''
private formData: DoubanFormData | null = null
private postParams: DoubanPostParams | null = null
```

### 3.4 认证判断

`userNameMatch`、`noteIdMatch`、`ckMatch` 三者全部匹配成功即认为已登录。`userAvatarMatch` 和 `postParamsMatch` 是可选的。

### 3.5 用户信息映射

| AuthResult 字段 | 来源 |
|---|---|
| `userId` | `this.username` (来自 `_USER_NAME`) |
| `username` | `this.username` |
| `avatar` | `this.avatar` (来自 `_USER_AVATAR`，可为空字符串) |

---

## 4. Header 规则

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://www.douban.com/*',
    headers: {
      'Origin': 'https://www.douban.com',
      'Referer': 'https://www.douban.com',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

单条规则覆盖 `www.douban.com` 下所有 XMLHttpRequest，添加 `Origin` 和 `Referer` header，防止豆瓣反爬/CSRF 校验。

---

## 5. 发布流程

### 5.1 流程概览

1. 设置 Header 规则 → 2. 确保已登录（若未登录则重新调用 `checkAuth`）→ 3. 使用预处理好的 `article.markdown` → 4. 上传所有图片并收集 `DoubanImageData` → 5. Markdown 转 Draft.js JSON → 6. POST 自动保存草稿

### 5.2 图片处理

```typescript
const imageDataMap = new Map<string, DoubanImageData>()
content = await this.processImages(
  content,
  async (src) => {
    const result = await this.uploadImageWithFullData(src)
    imageDataMap.set(result.url, result.imageData)  // 用上传后的新 URL 作为 key
    return result
  },
  {
    skipPatterns: ['doubanio.com', 'douban.com'],  // 已在豆瓣的图片跳过
  }
)
```

### 5.3 Markdown 转 Draft.js

```typescript
const draftContent = markdownToDraft(content, imageDataMap)
```

`markdownToDraft()` 函数返回 Draft.js 编辑器需要的 JSON 字符串。图片数据从 `imageDataMap` 中查找（按上传后 URL 匹配），填充 `id`、`src`、`thumb`、`url`、`width`、`height`、`file_name`、`file_size` 等字段。未匹配到的图片使用 `src` 作为 `id` 和 `url` 的通用回退值。

图片的 Markdown `src` 和 `imageDataMap` 的 key 可能不直接匹配，因此会回退检查 `rawSrc`（去除 `?#` 后缀的原始 URL）。

### 5.4 自动保存草稿

**请求**:

```
POST https://www.douban.com/j/note/autosave
Method: POST
Credentials: include
Headers:
  Content-Type: application/x-www-form-urlencoded
Body (URLSearchParams):
  is_rich: "1"
  note_id: "{this.formData.note_id}"
  note_title: "{article.title}"
  note_text: "{draftContent}"          // Draft.js JSON 字符串
  introduction: ""                      // 引言/简介
  note_privacy: "P"                     // 隐私: P = 公开
  cannot_reply: ""                      // 禁止回复
  author_tags: ""                       // 作者标签
  accept_donation: ""                   // 接受赞赏
  donation_notice: ""                   // 赞赏公告
  is_original: ""                       // 是否原创
  ck: "{this.formData.ck}"             // CSRF token
```

**响应解析**:

```typescript
interface DoubanSaveResponse {
  url?: string
  r?: number
}
```

响应不包含 `postId`。`postId` 来自页面的 `note_id`，`postUrl` 固定为草稿创建页面。

### 5.5 postId 提取与 postUrl 构造

```typescript
const draftUrl = 'https://www.douban.com/note/create'  // 豆瓣草稿只能在该页面查看
const postId = this.formData!.note_id                     // 来自页面 HTML
```

---

## 6. 图片上传

### 6.1 整体上传流程

1. 下载远程图片 (使用 native `fetch`，非 `this.runtime.fetch`)
2. 转换为 Blob
3. 构建 FormData 并 POST 到豆瓣

### 6.2 图片下载

```typescript
const imageResponse = await fetch(src)       // 使用 native fetch，非 runtime fetch
const imageBlob = await imageResponse.blob()
```

注意: 此处使用 native `fetch()` 而非 `this.runtime.fetch()`，可能因为图片源不受浏览器扩展的 CSP 限制或跨域策略影响。

### 6.3 上传请求

```
POST https://www.douban.com/j/note/add_photo
Method: POST
Credentials: include
Body: FormData
  note_id: "{this.formData.note_id}"           // 草稿 ID
  image_file: <Blob>, "image.jpg"             // 文件 blob，固定文件名 "image.jpg"
  ck: "{this.formData.ck}"                     // CSRF token
  upload_auth_token: "{this.postParams.siteCookie.value}"  // 上传鉴权 token
```

### 6.4 响应类型接口

```typescript
interface DoubanUploadResponse {
  photo?: {
    id: string          // 图片 ID
    url: string         // 图片 URL
    thumb: string       // 缩略图 URL
    width: number       // 图片宽度
    height: number      // 图片高度
    file_name: string   // 文件名
    file_size: number   // 文件大小 (字节)
  }
}
```

- 成功: `res.photo.url` 存在。
- 失败: 抛出 `'图片上传失败'`。

### 6.5 `uploadImageWithFullData` 返回值

```typescript
return {
  url: photo.url,        // 标准 ImageUploadResult.url
  imageData: {            // 额外携带的豆瓣完整图片数据
    id: photo.id,
    url: photo.url,
    thumb: photo.thumb,
    width: photo.width,
    height: photo.height,
    file_name: photo.file_name,
    file_size: photo.file_size,
  }
}
```

### 6.6 跳过规则

- `skipPatterns: ['doubanio.com', 'douban.com']` -- 已经托管在豆瓣 CDN 的图片不需要重新上传。

---

## 7. 平台特有逻辑

- **Draft.js 编辑器**: 豆瓣笔记使用富文本 Draft.js 编辑器，后端接收的 `note_text` 是 Draft.js Raw Content State 的 JSON 字符串，而非普通 HTML 或 Markdown。适配器通过 `markdownToDraft()` 函数完成 Markdown → Draft.js 的转换。

- **图片数据结构**: 豆瓣编辑器要求图片实体的 `data` 包含 `id`、`src`、`thumb`、`url`、`width`、`height`、`file_name`、`file_size` 等完整字段，而非仅有 URL。因此图片上传需要返回完整数据，并在 Markdown 转 Draft.js 时注入。

- **固定草稿 URL**: 豆瓣的草稿只能在 `/note/create` 页面查看和编辑，没有独立的草稿页面 URL。

- **native fetch**: 图片下载使用 native `fetch` (全局的 `fetch`)，而非 `this.runtime.fetch` (Service Worker 代理的 fetch)。这会影响跨域和 Cookie 发送行为。

- **CSRF 双因子**: 豆瓣同时需要 `ck` (HTML 表单中的隐藏字段) 和 `upload_auth_token` (来自 `_POST_PARAMS.siteCookie.value`) 两个 CSRF 相关 token。

- **Draft.js JSON 构建细节** (`markdownToDraft` 函数):
  - 图片 Markdown `src` 支持 `?#` 分隔符格式: `url?#id`，前缀为图片 URL，后缀为图片 ID
  - `remarkablePlugins` 包含自定义 `imageBlockPlugin`，将标准 Markdown 图片解析为 `image_open` token
  - 每个图片 block 生成一个实体 (type: `'IMAGE'`, mutability: `'IMMUTABLE'`)，包含完整的图片元数据
  - 所有 `block.blockEntities` 最终合并到顶层的 `entityMap` 中
