# 雪球 (Xueqiu) API Documentation

## 1. 平台信息

- **Adapter Class**: `XueqiuAdapter` (extends `CodeAdapter`)
- **Source File**: `packages/core/src/adapters/platforms/xueqiu.ts`
- **Meta**:
  - `id`: `"xueqiu"`
  - `name`: `"雪球"`
  - `icon`: `"https://xqdoc.imedao.com/17aebcfb84a145d33fc18679.ico"`
  - `homepage`: `"https://mp.xueqiu.com/writeV2"`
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
| `outputFormat` | `"markdown"` | 雪球使用 Markdown 格式 (后续转 HTML) |
| `removeSpecialTags` | `true` | 移除微信特殊标签 |
| `removeSpecialTagsWithParent` | `true` | 移除特殊标签时同时移除父元素 |
| `processCodeBlocks` | `true` | 处理代码块 |
| `removeComments` | `true` | 移除 HTML 注释 |
| `removeIframes` | `true` | 移除 iframe |
| `removeSvgImages` | `true` | 移除 SVG 占位图片 |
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

### checkAuth — 页面抓取获取用户信息

**API 调用:**

```
GET https://mp.xueqiu.com/writeV2
```

- Method: `GET`
- Credentials: `include`
- 无额外 headers

**页面抓取逻辑:**

1. 请求编辑器页面，获取完整 HTML
2. 使用正则提取 `window.UOM_CURRENTUSER` JavaScript 变量:

```typescript
const userMatch = html.match(/window\.UOM_CURRENTUSER\s*=\s*(\{[\s\S]*?\})\s*<\/script>/)
```

**Regex Pattern 详解:**
```
window\.UOM_CURRENTUSER  — 匹配变量名 (点号转义)
\s*=\s*                  — 等号，前后可有空白
(\{[\s\S]*?\})           — 捕获组 1: 非贪婪匹配 JSON 对象 (从 { 到 })
\s*<\/script>            — 后续空白和 </script> 闭合标签
```

3. 解析 JSON:

```typescript
const state = JSON.parse(userMatch[1])
const { currentUser } = state
```

**解析出的字段:**
```typescript
interface XueqiuUser {
  id: string                  // currentUser.id — 用户 ID
  screen_name: string         // currentUser.screen_name — 显示名
  photo_domain: string        // currentUser.photo_domain — 头像域名 (如 '//xqimg.imedao.com')
  profile_image_url: string   // currentUser.profile_image_url — 头像路径 (如 'abc123.jpg,def456.jpg')
}
```

**认证成功判定:**
```typescript
if (currentUser?.id) {
  this.currentUser = currentUser
  // 成功
}
```

成功时:
- `this.currentUser` = `currentUser`
- 头像 URL 构造:
  ```typescript
  const avatar = currentUser.photo_domain && currentUser.profile_image_url
    ? `https:${currentUser.photo_domain}${currentUser.profile_image_url.split(',')[0]}`
    : ''
  ```
  - 如果 `photo_domain` 和 `profile_image_url` 都有值: 拼接 `https:{photo_domain}{第一段路径}`
  - `profile_image_url` 可能包含逗号分隔的多个尺寸，取第一个 (`,`) 前的部分
  - 否则: 空字符串
- 返回 `{ isAuthenticated: true, userId: String(currentUser.id), username: currentUser.screen_name, avatar }`

**认证失败判定:**
- `fetch()` 异常 -> `{ isAuthenticated: false, error: error.message }`
- `userMatch === null` (未找到变量) -> `{ isAuthenticated: false }`
- `JSON.parse()` 失败 -> `catch` 返回 `{ isAuthenticated: false }`
- `currentUser?.id` 不存在 -> `{ isAuthenticated: false }`

## 4. Header 规则

完整的 `declarativeNetRequest` 规则列表:

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://mp.xueqiu.com/xq/*',
    headers: {
      'Origin': 'https://mp.xueqiu.com',
      'Referer': 'https://mp.xueqiu.com/',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

| 属性 | 值 | 说明 |
|------|-----|------|
| `urlFilter` | `"*://mp.xueqiu.com/xq/*"` | 匹配所有 mp.xueqiu.com/xq/ 下的请求 |
| `headers.Origin` | `"https://mp.xueqiu.com"` | 设置 Origin 请求头 |
| `headers.Referer` | `"https://mp.xueqiu.com/"` | 设置 Referer 请求头 |
| `resourceTypes` | `["xmlhttprequest"]` | 仅对 XHR/fetch 请求生效 |

规则通过 `this.withHeaderRules(this.HEADER_RULES, async () => { ... })` 在 publish 期间自动注入和清除。

## 5. 发布流程

### Step-by-step API 调用

发布流程包含: 认证 -> 图片处理 -> Markdown 转 HTML (Remarkable) -> 保存草稿。

#### Step 1: 认证检查 (条件性)

```typescript
if (!this.currentUser) {
  const auth = await this.checkAuth()
  if (!auth.isAuthenticated) {
    throw new Error('请先登录雪球')
  }
}
```

#### Step 2: 图片处理

```typescript
let markdown = article.markdown || ''
markdown = await this.processImages(
  markdown,
  (src) => this.uploadImageByUrl(src),
  {
    skipPatterns: ['xueqiu.com', 'imedao.com'],
    onProgress: options?.onImageProgress,
  }
)
```

- 跳过域名: `xueqiu.com`, `imedao.com`
- 支持 HTML img 和 Markdown 图片两种格式

#### Step 3: Markdown 转 HTML (Remarkable 渲染)

使用 `Remarkable` 库将 Markdown 转为雪球专用 HTML 格式。

**Remarkable 初始化:**
```typescript
const md = new Remarkable({
  html: true,     // 允许 HTML 标签
  breaks: true,   // 换行转 <br>
})
```

**自定义渲染规则:**

| 元素 | 打开标签 | 关闭标签 | 说明 |
|------|---------|---------|------|
| heading (所有级别) | `<h4>` | `</h4>` | 所有 h1-h6 统一降级为 h4 |
| strong | `<b>` | `</b>` | strong 转 b 标签 |
| em | `<i>` | `</i>` | em 转 i 标签 |
| bullet_list | `""` (空) | `""` (空) | 移除 ul 包装 |
| ordered_list | `""` (空) | `""` (空) | 移除 ol 包装 |
| list_item | `""` (空) | `""` (空) | 移除 li 包装 |
| hr | `""` (空) — 完全移除 | N/A | 分隔线移除 |
| image | `<img src="..." alt="..." class="ke_img">` | N/A | 添加 class |

**Image 自定义渲染代码:**
```typescript
md.renderer.rules.image = (tokens: any[], idx: number) => {
  const src = tokens[idx].src || ''
  const alt = tokens[idx].alt || ''
  return `<img src="${src}" alt="${alt}" class="ke_img">`
}
```

**自定义渲染规则设置代码 (完整):**
```typescript
md.renderer.rules.heading_open = () => '<h4>'
md.renderer.rules.heading_close = () => '</h4>'
md.renderer.rules.strong_open = () => '<b>'
md.renderer.rules.strong_close = () => '</b>'
md.renderer.rules.em_open = () => '<i>'
md.renderer.rules.em_close = () => '</i>'
md.renderer.rules.bullet_list_open = () => ''
md.renderer.rules.bullet_list_close = () => ''
md.renderer.rules.ordered_list_open = () => ''
md.renderer.rules.ordered_list_close = () => ''
md.renderer.rules.list_item_open = () => ''
md.renderer.rules.list_item_close = () => ''
md.renderer.rules.hr = () => ''
```

**后处理清理:**
```typescript
let rendered = md.render(markdown)
rendered = rendered
  .replace(/<p>\s*<\/p>/g, '')   // 移除空段落
  .replace(/\n{3,}/g, '\n\n')    // 压缩 3 个以上连续换行为 2 个
  .trim()                          // 去除首尾空白
```

#### Step 4: 保存草稿

**API 调用:**

```
POST https://mp.xueqiu.com/xq/statuses/draft/save.json
```

- Method: `POST`
- Credentials: `include`
- Headers:
  ```
  Content-Type: application/x-www-form-urlencoded
  ```

**Request Body** (`URLSearchParams`):

| 参数名 | 值 | 说明 |
|--------|-----|------|
| `text` | `content` | 渲染后的 HTML 内容 |
| `title` | `article.title` | 文章标题 |
| `cover_pic` | `''` | 封面图片 URL (空) |
| `flags` | `'false'` | 旗帜标记 |
| `original_event` | `''` | 原始事件 (空) |
| `status_id` | `''` | 状态 ID (空) |
| `legal_user_visible` | `'false'` | 合法用户可见 |
| `is_private` | `'false'` | 是否私密 |

完整的 body 构造代码:
```typescript
const formData = new URLSearchParams({
  text: content,
  title: article.title,
  cover_pic: '',
  flags: 'false',
  original_event: '',
  status_id: '',
  legal_user_visible: 'false',
  is_private: 'false',
})
```

**Response Type:**
```typescript
interface SaveResponse {
  id?: string | number              // 草稿 ID
  error_description?: string        // 错误描述
}
```

**成功判定:**
```typescript
if (!res.id) {
  throw new Error(res.error_description || '保存失败')
}
```

成功条件: `res.id` 存在 (truthy)。

**失败处理:**
- 抛出 `new Error(res.error_description || '保存失败')`

#### Step 5: 构造 postId 和 postUrl

```typescript
const postId = res.id
const draftUrl = `https://mp.xueqiu.com/write/draft/${postId}`
```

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

雪球仅支持一种上传方式: 下载外部图片 -> FormData 上传。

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
formData.append('file', imageBlob, 'image.jpg')
```

FormData 仅有一个字段:

| 字段 | 值 | 说明 |
|------|-----|------|
| `file` | Blob (filename=`"image.jpg"`) | 图片文件 |

#### Step 3: 上传请求

```
POST https://mp.xueqiu.com/xq/photo/upload.json
```

- Method: `POST`
- Credentials: `include`
- Body: `formData` (浏览器自动设置 Content-Type)
- 无额外自定义 headers

#### Step 4: 响应解析

**Response Type:**
```typescript
interface UploadResponse {
  url?: string        // 图片基础 URL (可能以 "//" 开头)
  filename?: string   // 文件名
}
```

**成功判定:**
```typescript
if (!res.url || !res.filename) {
  throw new Error('图片上传失败')
}
```

成功条件: `res.url` 和 `res.filename` 都存在。

#### Step 5: URL 构造 (前缀处理)

```typescript
const fullUrl = res.url.startsWith('//')
  ? `https:${res.url}/${res.filename}`
  : `${res.url}/${res.filename}`
```

**URL 处理逻辑:**
- 如果 `res.url` 以 `//` 开头 (协议相对 URL): 拼接 `https:` + `res.url` + `/` + `res.filename`
  - 例如: `res.url = "//xqimg.imedao.com/abc"`, `res.filename = "photo.jpg"` -> `"https://xqimg.imedao.com/abc/photo.jpg"`
- 否则: 直接拼接 `res.url` + `/` + `res.filename`

**返回结果:**
```typescript
{
  url: fullUrl  // 完整的上传后图片 URL
}
```

### 错误处理总结

| 错误场景 | 错误消息 |
|----------|----------|
| 图片下载 HTTP 非 OK | `"图片下载失败: " + src` |
| 图片上传无 url 或 filename | `"图片上传失败"` |

## 7. 平台特有逻辑

### 7.1 Markdown 转 HTML (Remarkable 渲染)

雪球接收 HTML 格式内容，但系统输出 Markdown，因此需要在前端使用 Remarkable 进行转换。

### 7.2 自定义 Markdown 渲染规则

雪球对 HTML 输出有特殊要求:

- **所有标题统一为 h4**: 雪球编辑器不支持多级标题，h1-h6 全部降级为 h4
- **语义标签简化**: strong -> b, em -> i (使用表现层标签而非语义标签)
- **移除列表包装**: ul/ol/li 的外层标签全部移除，只保留列表项内容
- **移除分隔线**: hr 标签完全移除
- **图片添加 class**: 所有图片输出 `<img ... class="ke_img">` (ke = kindeditor，雪球使用的编辑器)

### 7.3 后处理清理

渲染后执行 3 步清理:
1. `/ <p>\s*<\/p>/g` -> `""` — 移除空的 `<p></p>` 标签对
2. `/\n{3,}/g` -> `"\n\n"` — 压缩 3 个以上连续换行为 2 个
3. `.trim()` — 去除首尾空白

### 7.4 头像 URL 构造

认证时头像需要特殊处理:
- `photo_domain` 可能以 `//` 开头 (协议相对)
- `profile_image_url` 可能包含逗号分隔的多个尺寸 (如 `"small.jpg,medium.jpg,large.jpg"`)
- 取 `split(',')[0]` 的第一个尺寸
- 拼接: `https:{photo_domain}{first_path}`

### 7.5 图片 URL 前缀处理

上传响应中的 `url` 可能以 `//` 开头 (协议相对 URL)，需要补全 `https:` 前缀。

### 7.6 页面抓取认证

雪球没有独立的认证 API。认证通过抓取编辑器页面 `https://mp.xueqiu.com/writeV2` 的 HTML，用正则提取 JavaScript 全局变量 `window.UOM_CURRENTUSER` 中的 `currentUser` 对象完成。

### 7.7 图片跳过域名

- `xueqiu.com` — 雪球自有域名
- `imedao.com` — 雪球 CDN 域名

### 7.8 Content-Type: application/x-www-form-urlencoded

发布请求使用 form-urlencoded 编码。参数通过 `URLSearchParams` 序列化。
