# 东方财富 (EastMoney) API

## 1. 平台信息

- **适配器类名**: `EastmoneyAdapter` (extends `CodeAdapter`)
- **适配器文件**: `packages/core/src/adapters/platforms/eastmoney.ts`
- **完整 meta 对象**:

```typescript
readonly meta: PlatformMeta = {
  id: 'eastmoney',
  name: '东方财富',
  icon: 'https://mp.eastmoney.com/collect/pc_article/favicon.ico',
  homepage: 'https://mp.eastmoney.com',
  capabilities: ['article', 'draft', 'image_upload', 'cover'],
}
```

---

## 2. 预处理配置

```typescript
readonly preprocessConfig = {
  outputFormat: 'html' as const,
  removeComments: true,
  removeSpecialTags: true,
  processCodeBlocks: true,
  convertSectionToDiv: true,
  removeEmptyLines: true,
  removeEmptyDivs: true,
  removeNestedEmptyContainers: true,
  unwrapSingleChildContainers: true,
  unwrapNestedFigures: true,
  removeTrailingBr: true,
  removeDataAttributes: true,
  removeSrcset: true,
  removeSizes: true,
  compactHtml: true,
}
```

- `outputFormat: 'html'` -- 东方财富使用 HTML 格式（发布内容包裹在 `<div class="xeditor_content cfh_web">` 中）。
- 所有清理选项均为 `true`，进行深度 HTML 清洁和压缩。

---

## 3. 认证机制

### 3.1 Cookie 提取

```typescript
private async fetchToken(): Promise<void> {
  const ctoken = await this.runtime.getCookie('.eastmoney.com', 'ct')
  const utoken = await this.runtime.getCookie('.eastmoney.com', 'ut')

  if (!ctoken || !utoken) {
    throw new Error('未检测到登录信息，请先登录东方财富')
  }

  this.ctoken = ctoken
  this.utoken = utoken
}
```

- Cookie 域名: `.eastmoney.com`
- `ct` cookie: ctoken (客户端 token)
- `ut` cookie: utoken (用户 token)
- 两个 cookie 必须同时存在，否则认证失败。

### 3.2 API 验证

**请求**:

```
GET https://caifuhaoapi.eastmoney.com/api/v2/getauthorinfo?platform=&ctoken={ctoken}&utoken={utoken}
Method: GET
Credentials: include
Headers:
  x-requested-with: fetch
```

**响应类型接口**:

```typescript
interface EastmoneyAuthResponse {
  Success: number              // 1 = 成功
  Result?: {
    accountId?: string         // 账户 ID
    accountName?: string       // 账户名称/昵称
    portrait?: string          // 头像 URL
  }
}
```

**认证判断**: `data.Success === 1 && data.Result?.accountId` 为 true 表示已登录。

### 3.3 用户信息映射

| AuthResult 字段 | 来源 |
|---|---|
| `userId` | `data.Result.accountId` |
| `username` | `data.Result.accountName` |
| `avatar` | `data.Result.portrait` |

---

## 4. Header 规则

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://mp.eastmoney.com/*',
    headers: {
      Origin: 'https://mp.eastmoney.com',
      HOST: 'emfront.eastmoney.com',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

单条规则覆盖 `mp.eastmoney.com` 下的 XMLHttpRequest，强制设置 `HOST` 为 `emfront.eastmoney.com`（防止请求被路由到错误的后端）和 `Origin`。

---

## 5. 发布流程

### 5.1 流程概览

1. 设置 Header 规则 → 2. 提取 Cookie token → 3. 创建空草稿（获取 `draft_id`）→ 4. 处理图片（上传到东方财富图床）→ 5. 用完整内容更新草稿

### 5.2 创建空草稿

**buildParm 参数** (无 `draftid`):

```typescript
const parm = await this.buildParm({
  title: article.title,
  text: '<div class="xeditor_content cfh_web"></div>',  // 空内容占位
})
```

**callDraftApi 请求**:

```
POST https://emfront.eastmoney.com/apifront/Tran/GetData?platform=
Method: POST
Credentials: include
Headers:
  Content-Type: application/json
Body (JSON):
{
  "pageUrl": "https://mp.eastmoney.com/collect/pc_article/index.html#/",
  "path": "draft/api/Article/SaveDraft",
  "parm": "[{\"ip\":\"$IP$\"},{\"deviceid\":\"{32位大写hex}\"},{\"version\":\"100\"},{\"plat\":\"web\"},{\"product\":\"CFH\"},{\"ctoken\":\"{ctoken}\"},{\"utoken\":\"{utoken}\"},{\"draftid\":\"\"},{\"drafttype\":\"0\"},{\"type\":\"0\"},{\"title\":\"{encodeURIComponent(title)}\"},{\"text\":\"{encodeURIComponent(emptyDiv)}\"},{\"columns\":\"2\"},{\"cover\":\"\"},{\"issimplevideo\":\"0\"},{\"videos\":\"\"},{\"vods\":\"\"},{\"isoriginal\":\"0\"},{\"tgProduct\":\"\"},{\"spcolumns\":\"\"},{\"textsource\":\"0\"},{\"replyauthority\":\"\"},{\"modules\":\"%5B%5D\"}]"
}
```

注意: `parm` 是 JSON 数组再 JSON.stringify 的结果。`pageUrl` 不包含 draft id（因为是新建）。

### 5.3 更新草稿

**buildParm 参数** (含 `draftid`):

```typescript
const parm = await this.buildParm({
  draftid: draftId,
  title: article.title,
  text: `<div class="xeditor_content cfh_web">${content}</div>`,
})
```

**callDraftApi 请求**:

```
POST https://emfront.eastmoney.com/apifront/Tran/GetData?platform=
Method: POST
Credentials: include
Headers:
  Content-Type: application/json
Body (JSON):
{
  "pageUrl": "https://mp.eastmoney.com/collect/pc_article/index.html#/?id={draftId}",
  "path": "draft/api/Article/SaveDraft",
  "parm": "[{\"ip\":\"$IP$\"},{\"deviceid\":\"{32位大写hex}\"},{\"version\":\"100\"},{\"plat\":\"web\"},{\"product\":\"CFH\"},{\"ctoken\":\"{ctoken}\"},{\"utoken\":\"{utoken}\"},{\"draftid\":\"{draftId}\"},{\"drafttype\":\"0\"},{\"type\":\"0\"},{\"title\":\"{encodeURIComponent(title)}\"},{\"text\":\"{encodeURIComponent(wrappedContent)}\"},{\"columns\":\"2\"},{\"cover\":\"\"},{\"issimplevideo\":\"0\"},{\"videos\":\"\"},{\"vods\":\"\"},{\"isoriginal\":\"0\"},{\"tgProduct\":\"\"},{\"spcolumns\":\"\"},{\"textsource\":\"0\"},{\"replyauthority\":\"\"},{\"modules\":\"%5B%5D\"}]"
}
```

注意: `pageUrl` 包含 `?id={draftId}`（因为是更新已存在的草稿）。

### 5.4 buildParm 完整参数列表

```typescript
private async buildParm(params: {
  draftid?: string;
  title: string;
  text: string;
}): Promise<object[]> {
  const deviceid = await this.getDeviceId()
  return [
    { ip: '$IP$' },                          // 服务端替换为实际 IP
    { deviceid },                            // 32 位大写 hex 设备 ID
    { version: '100' },                      // 版本号
    { plat: 'web' },                         // 平台: web
    { product: 'CFH' },                      // 产品: 财富号
    { ctoken: this.ctoken },                // Cookie ct 值
    { utoken: this.utoken },                // Cookie ut 值
    { draftid: params.draftid ?? '' },      // 草稿 ID (创建时为空)
    { drafttype: '0' },                      // 草稿类型
    { type: '0' },                           // 类型
    { title: encodeURIComponent(params.title) },
    { text: encodeURIComponent(params.text) },
    { columns: '2' },                        // 栏目
    { cover: '' },                           // 封面图
    { issimplevideo: '0' },                  // 是否简单视频
    { videos: '' },                          // 视频
    { vods: '' },                            // 点播视频
    { isoriginal: '0' },                     // 是否原创
    { tgProduct: '' },                       // 推广产品
    { spcolumns: '' },                       // 专题栏目
    { textsource: '0' },                     // 文本来源
    { replyauthority: '' },                  // 回复权限
    { modules: encodeURIComponent('[]') },   // 模块 (空数组)
  ]
}
```

### 5.5 响应解析

**外层响应**:

```typescript
interface DraftApiResponse {
  RRquestSuccess: boolean    // 请求是否成功
  RCode: number              // 响应码: 200 = 成功
  RMsg?: string              // 错误消息
  RData: string              // 内层 JSON 字符串
}
```

校验: `rawData.RRquestSuccess === true && rawData.RCode === 200`

**内层数据** (解析 `RData`):

```typescript
interface DraftResult {
  error_code?: number   // 业务错误码: 0 = 成功
  draft_id?: string     // 草稿 ID (创建时返回)
  me?: string           // 错误消息
}
```

校验: `innerData.error_code === 0`

### 5.6 postId 提取与 postUrl 构造

```typescript
const draftId = result.draft_id                      // 来自创建草稿的响应
const draftUrl = `https://mp.eastmoney.com/collect/pc_article/index.html#/?id=${draftId}`
```

---

## 6. 图片上传

### 6.1 双路径上传

东方财富支持两种上传方式，根据图片来源自动选择:

- **URL 上传** (远程图片): `PUT` 请求，传递图片链接
- **Blob 上传** (data URI): `POST` 请求，传递文件二进制

### 6.2 方式 A: 通过 URL 上传

用于普通远程图片 URL (非 data URI)。

**请求**:

```
PUT https://gbapi.eastmoney.com/iimage/image/byLink?platform=
Method: PUT
Credentials: include
Headers:
  Content-Type: application/x-www-form-urlencoded
Body (URLSearchParams):
  noinlist: "1"
  linkUrl: "{src}"             // 原始图片 URL
  ctoken: "{this.ctoken}"
  utoken: "{this.utoken}"
```

### 6.3 方式 B: 通过 Blob 上传

用于 data URI 图片。先将 data URI 转为 Blob。

```typescript
// data URI 判断和转换
if (src.startsWith('data:')) {
  const blob = await this.dataUriToBlob(src)
  return this.uploadImageBlob(blob)
}
```

**请求**:

```
POST https://gbapi.eastmoney.com/iimage/image?platform=
Method: POST
Credentials: include
Body: FormData
  file: <Blob>, "{timestamp}.{ext}"   // 文件名: 时间戳 + 扩展名
  noinlist: "1"
  utoken: "{this.utoken}"
  ctoken: "{this.ctoken}"
```

其中 `ext` 来自 `file.type.split('/')[1]`，默认 `"png"`。

### 6.4 响应类型接口 (两种方式共用)

```typescript
interface UploadResponse {
  code: number        // 200 = 成功
  message: string     // 错误消息
  data?: {
    url: string       // 上传后的图片 URL
    id: string        // 图片 ID
  }
}
```

成功条件: `res.code === 200 && res.data?.url` 存在。

### 6.5 URL 后处理

无后处理。返回的 `data.url` 即为完整可用 URL。

### 6.6 跳过规则

- `skipPatterns: ['gbres.dfcfw.com']` -- 已经托管在东方财富图片 CDN 的图片不需要重新上传。

---

## 7. 平台特有逻辑

- **持久化 deviceId**: 使用 `this.runtime.storage` 存储一个 32 位大写十六进制随机字符串作为设备标识符。使用 `crypto.getRandomValues` 生成 16 字节随机数，每字节转为 2 位大写 hex。该 ID 跨会话持久化。

- **双 Token 认证**: 需要同时从 `.eastmoney.com` 域读取 `ct` 和 `ut` 两个 cookie。不同于大多数平台的页面抓取或单 token 认证。

- **嵌套 JSON 响应**: API 响应结构为外层 JSON 包裹内层 JSON 字符串 (`RData` 字段)。需要两次 JSON 解析。

- **创建-更新两阶段发布**: 先创建空草稿获取 `draft_id`，再更新草稿填入实际内容。原因可能是东方财富的草稿系统要求先创建再写入内容。

- **buildParm 参数数组**: 参数以对象数组形式构建，每个参数是一个单 key-value 对象，最终 `JSON.stringify` 为字符串。这种非标准格式是东方财富后端特有的参数传递方式。

- **pageUrl 参数**: `callDraftApi` 中的 `pageUrl` 字段用于模拟前端路由，创建时指向 `index.html#/`，更新时指向 `index.html#/?id={draftId}`。

- **内容包裹**: 所有 HTML 内容必须包裹在 `<div class="xeditor_content cfh_web">` 容器中，这是东方财富编辑器识别的标记。

- **ip 占位符**: `{ ip: '$IP$' }` 是由服务端替换的占位符，客户端传字面量字符串 `$IP$`。

- **capabilities 包含 cover**: meta 中声明了 `cover` 能力，但当前适配器在 `buildParm` 中 `cover: ''` 始终为空字符串，封面图功能尚未实现。
