# 慕课网 (Imooc) API

## 1. 平台信息

- **适配器类名**: `ImoocAdapter` (extends `CodeAdapter`)
- **适配器文件**: `packages/core/src/adapters/platforms/imooc.ts`
- **完整 meta 对象**:

```typescript
meta: PlatformMeta = {
  id: 'imooc',
  name: '慕课手记',
  icon: 'https://www.imooc.com/favicon.ico',
  homepage: 'https://www.imooc.com/article',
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

- `outputFormat: 'markdown'` -- 慕课网手记支持 Markdown 格式。

---

## 3. 认证机制

### 3.1 JSONP 接口

**请求**:

```
GET https://www.imooc.com/u/card
Method: GET
Credentials: include
```

注意: `checkAuth` 使用 `withHeaderRules` 包裹，因此请求会自动带上 Header 规则中的 `Origin` 和 `Referer`。

### 3.2 JSONP 响应解析

响应格式为 JSONP:

```
jsonpcallback({...})
```

**解析步骤**:

```typescript
let text = await response.text()

// Step 1: 去掉 JSONP 包裹
text = text.replace('jsonpcallback(', '').replace('})', '}')

// Step 2: 解析 JSON
const result = JSON.parse(text)
```

注意: `.replace('})', '}')` 只去掉最后的 `})`，保留 JSON 对象的大括号。实际上是去掉 `jsonpcallback(` 前缀和末尾的 `})`。完整的 JSONP 格式是 `jsonpcallback({result: 0, data: {...}})`，解析后得到 `{result: 0, data: {...}`。

### 3.3 响应类型接口

```typescript
interface ImoocCardResponse {
  result: number            // 0 = 已登录，非 0 = 未登录
  msg?: string              // 错误消息
  data: {
    uid: string | number    // 用户 ID
    nickname: string        // 用户昵称
    img: string             // 用户头像 URL
  }
}
```

**认证判断**: `result.result !== 0` 表示未登录。

### 3.4 用户信息映射

| AuthResult 字段 | 来源 |
|---|---|
| `userId` | `result.data.uid` |
| `username` | `result.data.nickname` |
| `avatar` | `result.data.img` |

---

## 4. Header 规则

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://www.imooc.com/article/*',
    headers: {
      Origin: 'https://www.imooc.com',
      Referer: 'https://www.imooc.com/',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

单条规则覆盖 `www.imooc.com/article/*` 路径下的 XMLHttpRequest，添加 `Origin` 和 `Referer`。

---

## 5. 发布流程

### 5.1 流程概览

1. 确定内容（优先 Markdown，回退 HTML）→ 2. 上传所有图片 → 3. POST 保存草稿

### 5.2 保存草稿

**请求**:

```
POST https://www.imooc.com/article/savedraft
Method: POST
Credentials: include
Headers:
  Content-Type: application/x-www-form-urlencoded
Body (URLSearchParams):
  editor: "0"
  draft_id: "0"
  title: "{article.title}"
  content: "{processed_content}"
```

参数说明:
- `editor: "0"` -- 编辑器类型: 0 = Markdown 编辑器
- `draft_id: "0"` -- 草稿 ID: "0" = 新建草稿
- `title` -- 文章标题
- `content` -- 处理后的 Markdown/HTML 内容

### 5.3 响应解析

```typescript
const res = await response.json()

if (!res.data) {
  throw new Error('发布失败')
}
```

**响应类型 (推断)**:

```typescript
interface ImoocDraftResponse {
  result: number          // 0 = 成功
  msg?: string            // 错误消息
  data: string | number   // 草稿 ID
}
```

### 5.4 postId 提取与 postUrl 构造

```typescript
postId: res.data                                    // 直接使用 data 字段的值
postUrl: `https://www.imooc.com/article/draft/id/${res.data}`
```

---

## 6. 图片上传

### 6.1 整体上传流程

1. 通过 URL 下载图片
2. 创建 File 对象
3. 构建 FormData 并 POST 上传
4. 处理协议相对 URL

### 6.2 图片下载

```typescript
const imageResponse = await this.runtime.fetch(url)
const blob = await imageResponse.blob()
```

### 6.3 上传请求

文件构建:

```typescript
const filename = `${Date.now()}.jpg`
const file = new File([blob], filename, { type: blob.type || 'image/jpeg' })
```

**请求**:

```
POST https://www.imooc.com/article/ajaxuploadimg
Method: POST
Credentials: include
Body: FormData
  photo: <File>, "{timestamp}.jpg"      // 文件 blob，文件名: 时间戳.jpg
  type: "{file.type}"                    // MIME 类型，如 "image/jpeg"
  id: "WU_FILE_0"                       // 固定文件 ID (WebUploader 风格)
  name: "{timestamp}.jpg"               // 文件名 (与 photo 的 filename 相同)
  lastModifiedDate: "{new Date().toString()}"  // 最后修改日期
  size: "{file.size}"                   // 文件大小 (字节)
```

注意: `id: 'WU_FILE_0'` 是 WebUploader 上传组件使用的固定字段名，慕课网沿用此命名约定。

### 6.4 响应类型接口

```typescript
interface ImoocUploadResponse {
  result: number          // 0 = 成功
  msg?: string            // 错误消息
  data: {
    imgpath: string       // 图片路径 (可能是协议相对 URL)
  }
}
```

成功条件: `res.result === 0` (即 `res.result !== 0` 时抛出错误)。

### 6.5 URL 后处理 (协议相对 URL 修复)

```typescript
let imgUrl = res.data.imgpath
if (imgUrl.startsWith('//')) {
  imgUrl = 'https:' + imgUrl
}
```

慕课网可能返回协议相对 URL (如 `//img.imooc.com/xxx.jpg`)，需要补全 `https:` 前缀。

### 6.6 跳过规则

无显式跳过规则。所有图片都会尝试上传（无 `skipPatterns`）。

---

## 7. 平台特有逻辑

- **JSONP 认证**: 慕课网使用 JSONP 格式 (`jsonpcallback({...})`) 返回用户信息，这是唯一使用 JSONP 认证的平台。适配器通过字符串替换手动剥离 JSONP 包裹后解析 JSON。

- **WebUploader 兼容**: 图片上传 `id` 字段固定为 `'WU_FILE_0'`，来自 WebUploader 上传组件。`lastModifiedDate` 和 `size` 字段也是 WebUploader 风格的表单字段。

- **协议相对 URL**: 上传接口返回的 `imgpath` 可能是协议相对 URL (`//host/path`)，需要补全 `https:` 前缀。这是唯一需要 URL 后处理的平台适配器。

- **checkAuth 的 Header 规则**: 不同于大多数平台在 `publish` 中用 `withHeaderRules` 包裹，慕课网的 `checkAuth` 也使用了 `withHeaderRules`，因为 `/u/card` 的 JSONP 接口也需要 `Origin`/`Referer` header。

- **draft_id 固定为 "0"**: 发布时 `draft_id` 始终传 `"0"`（表示新建草稿），不支持更新已有草稿。

- **错误捕获**: `checkAuth` 使用 `.catch()` 统一捕获错误并返回 `{ isAuthenticated: false, error }`，而非抛出异常。
