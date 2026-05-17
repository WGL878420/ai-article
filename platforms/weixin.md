# 微信公众号 (WeChat Official Account) Platform API Reference

> AI-readable comprehensive reference for the Wechatsync browser extension's WeChat Official Account platform integration.
> Adapter source: `packages/core/src/adapters/platforms/weixin.ts`

---

## 1. 平台信息

| Field | Value |
|-------|-------|
| Adapter class | `WeixinAdapter` (extends `CodeAdapter`) |
| Platform ID | `weixin` |
| Platform name | 微信公众号 |
| Icon URL | `https://mp.weixin.qq.com/favicon.ico` |
| Homepage | `https://mp.weixin.qq.com` |
| Capabilities | `article`, `draft`, `image_upload` |
| Output format | `html` |
| Logger name | `Weixin` |
| External dependency | `juice` (CSS inlining library) |

---

## 2. 预处理配置 (preprocessConfig)

```typescript
readonly preprocessConfig = {
  outputFormat: 'html' as const,
  removeLinks: true,
  keepLinkDomains: ['mp.weixin.qq.com', 'weixin.qq.com'],
  compactHtml: true,
}
```

**Field semantics:**
- `outputFormat: 'html'`: WeChat uses HTML content (ProseMirror-based editor)
- `removeLinks: true`: external `<a>` tags are stripped (only link text is kept)
- `keepLinkDomains`: links to `mp.weixin.qq.com` and `weixin.qq.com` are preserved (internal WeChat links)
- `compactHtml: true`: whitespace between HTML tags is removed to prevent the ProseMirror editor from generating unwanted empty text nodes

---

## 3. 认证机制 (checkAuth)

WeChat does not have a REST API endpoint for auth verification. Instead, the adapter fetches the WeChat Official Account backend homepage and extracts authentication tokens from the embedded JavaScript page data.

### Page Fetch

| Field | Value |
|-------|-------|
| URL | `https://mp.weixin.qq.com/` |
| Method | `GET` |
| Credentials | `include` |

### Token Extraction (Regex-based)

The adapter parses the page HTML to extract authentication metadata from inline JavaScript. The following regex extractions are performed against the response body:

#### 1. Token extraction
```typescript
html.match(/data:\s*\{[\s\S]*?t:\s*["']([^"']+)["']/)
```
Extracts: `token` (required -- if this regex fails, auth is considered failed and `{ isAuthenticated: false }` is returned)

This regex matches JavaScript objects containing a `t:` field, which is the CSRF/operation token used in all subsequent API calls.

#### 2. Other metadata extractions (all optional):

| Regex | Extracts | Field | Description |
|-------|----------|-------|-------------|
| `ticket:\s*["']([^"']+)["']` | ticket value | `this.weixinMeta.ticket` | Upload ticket |
| `user_name:\s*["']([^"']+)["']` | username | `this.weixinMeta.userName` | Account login name |
| `nick_name:\s*["']([^"']+)["']` | nickname | `this.weixinMeta.nickName` | Display name |
| `time:\s*["'](\d+)["']` | timestamp | `this.weixinMeta.svrTime` | Server time (seconds) |
| `head_img:\s*['"]([^'"]+)['"]` | head image URL | (used as fallback) | Avatar image |
| `class="weui-desktop-account__thumb"[^>]*src="([^"]+)"` | avatar image URL | (primary) | Avatar from DOM |

### Avatar URL Normalization

If the avatar URL starts with `http://`, it is upgraded to `https://`. The primary source is the `weui-desktop-account__thumb` class element's `src` attribute; the `head_img` JavaScript variable is used as a fallback.

### Internal State

On successful auth, the following object is stored:
```typescript
interface WeixinMeta {
  token: string        // Operation token (CSRF equivalent)
  userName: string     // Account login name
  nickName: string     // Display name
  ticket: string       // Upload ticket for image uploads
  svrTime: number      // Server timestamp (seconds since epoch)
  avatar: string       // Avatar URL (https)
}
```

### Auth Result

```typescript
{
  isAuthenticated: true,
  userId: weixinMeta.userName,       // Login name
  username: weixinMeta.nickName,     // Display name
  avatar: weixinMeta.avatar,         // Avatar URL
}
```

**Auth failure:**
- Token regex fails (no `data: { t: ... }` pattern found) -> `{ isAuthenticated: false }`
- Network error -> `{ isAuthenticated: false, error: error.message }`

---

## 4. Header 规则 (HEADER_RULES)

```typescript
private readonly HEADER_RULES = [
  {
    urlFilter: '*://mp.weixin.qq.com/cgi-bin/*',
    headers: {
      'Origin': 'https://mp.weixin.qq.com',
      'Referer': 'https://mp.weixin.qq.com/',
    },
    resourceTypes: ['xmlhttprequest'],
  },
]
```

A single rule for the CGI backend. The `Origin` and `Referer` must match the WeChat Official Account backend domain.

---

## 5. 发布流程 (publish)

### Step 0: Ensure Authentication

If `this.weixinMeta` is null, `checkAuth()` is called. If not authenticated, throws `"请先登录微信公众号"`.

### Step 1: Select Content Source

WeChat has a special optimization for WeChat-to-WeChat sync: if the source article was from WeChat and raw HTML is available, it is used directly without any processing.

```typescript
let content = (article.source?.platform === 'weixin' && (article as any).rawHtml)
  ? (article as any).rawHtml
  : (article.html || '')
```

For non-WeChat sources:
1. **LaTeX Processing** (`processLatex`): converts `$$...$$` and `$...$` formulas to PNG-rendered images
2. **External Link Stripping** (`stripExternalLinks`): removes `<a>` tags pointing to non-WeChat domains
3. **Image Processing** (`processImages`): uploads non-WeChat images and replaces URLs
4. **Content Wrapping + CSS Inlining** (`processContent`): wraps content in `<section>` and inlines CSS

For WeChat-to-WeChat sources, all of the above steps are SKIPPED.

### Step 2: Build Form Data

| Field | Value |
|-------|-------|
| URL | `https://mp.weixin.qq.com/cgi-bin/operate_appmsg?t=ajax-response&sub=create&type=77&token={token}&lang=zh_CN` |
| Method | `POST` |
| Credentials | `include` |
| Headers | `Content-Type: application/x-www-form-urlencoded` |
| Body | `URLSearchParams` |

**Request body (complete, all fields):**

```typescript
new URLSearchParams({
  token:                this.weixinMeta.token,           // From page extraction
  lang:                 'zh_CN',
  f:                    'json',
  ajax:                 '1',
  random:               String(Math.random()),           // Anti-cache
  AppMsgId:             '',                              // Empty for new article
  count:                '1',
  data_seq:             '0',
  operate_from:         'Chrome',
  isnew:                '0',
  ad_video_transition0: '',
  can_reward0:          '0',
  related_video0:       '',
  is_video_recommend0:  '-1',
  title0:               article.title,                  // Article title
  author0:              '',
  writerid0:            '0',
  fileid0:              '',
  digest0:              '',
  auto_gen_digest0:     '1',
  content0:             content,                        // Processed HTML content
  sourceurl0:           '',
  need_open_comment0:   '1',
  only_fans_can_comment0: '0',
  cdn_url0:             '',
  cdn_235_1_url0:       '',
  cdn_1_1_url0:         '',
  cdn_url_back0:        '',
  crop_list0:           '',
  music_id0:            '',
  video_id0:            '',
  voteid0:              '',
  voteismlt0:           '',
  supervoteid0:         '',
  cardid0:              '',
  cardquantity0:        '',
  cardlimit0:           '',
  vid_type0:            '',
  show_cover_pic0:      '0',
  shortvideofileid0:    '',
  copyright_type0:      '0',
  releasefirst0:        '',
  platform0:            '',
  reprint_permit_type0: '',
  allow_reprint0:       '',
  allow_reprint_modify0:'',
  original_article_type0: '',
  ori_white_list0:      '',
  free_content0:        '',
  fee0:                 '0',
  ad_id0:               '',
  guide_words0:         '',
  is_share_copyright0:  '0',
  share_copyright_url0: '',
  source_article_type0: '',
  reprint_recommend_title0: '',
  reprint_recommend_content0: '',
  share_page_type0:     '0',
  share_imageinfo0:     '{"list":[]}',
  share_video_id0:      '',
  dot0:                 '{}',
  share_voice_id0:      '',
  insert_ad_mode0:      '',
  categories_list0:     '[]',
})
```

**URL query parameters:**
| Param | Value | Notes |
|-------|-------|-------|
| `t` | `ajax-response` | Response type |
| `sub` | `create` | Operation: create |
| `type` | `77` | Article type (77 = rich media article) |
| `token` | `{token}` | CSRF/operation token |
| `lang` | `zh_CN` | Language |

### Step 3: Parse Response

**Response type:**
```typescript
interface WeixinSaveResponse {
  appMsgId?: string                       // Article ID (success indicator)
  ret?: number                            // Error code (legacy field)
  base_resp?: {
    ret: number                           // Error code
    err_msg?: string                      // Error message
  }
}
```

**Success:** `res.appMsgId` is truthy. The `appMsgId` is the article's unique identifier.

**Failure:** `res.appMsgId` is falsy. Error is formatted via `formatError()`.

### Step 4: Construct Result

```typescript
const draftUrl = `https://mp.weixin.qq.com/cgi-bin/appmsg?t=media/appmsg_edit&action=edit&type=77&appmsgid=${res.appMsgId}&token=${this.weixinMeta.token}&lang=zh_CN`

return {
  platform: 'weixin',
  success: true,
  postId: res.appMsgId,               // Article message ID
  postUrl: draftUrl,                  // WeChat editor URL
  draftOnly: options?.draftOnly ?? true,
  timestamp: Date.now(),
}
```

---

## 6. 图片上传

WeChat uses a multipart form upload to the `filetransfer` CGI endpoint. Upload requires authentication metadata extracted during `checkAuth`.

### 6.1 URL Upload (uploadImageByUrl)

#### Step 1: Authentication Check

If `this.weixinMeta` is null, throws `"未登录"`.

#### Step 2: Download Image

```typescript
const imageResponse = await fetch(src)   // native fetch
const imageBlob = await imageResponse.blob()
```

If download fails, throws `"图片下载失败: " + src`.

#### Step 3: Build FormData

```typescript
const formData = new FormData()
const timestamp = Date.now()
const fileName = `${timestamp}.jpg`

formData.append('type', imageBlob.type || 'image/jpeg')
formData.append('id', String(timestamp))
formData.append('name', fileName)
formData.append('lastModifiedDate', new Date().toString())
formData.append('size', String(imageBlob.size))
formData.append('file', imageBlob, fileName)
```

**FormData fields:**
| Field | Value | Notes |
|-------|-------|-------|
| `type` | `imageBlob.type` or `'image/jpeg'` | MIME type |
| `id` | `{timestamp}` | Sequential ID |
| `name` | `{timestamp}.jpg` | Filename |
| `lastModifiedDate` | `new Date().toString()` | For browser cache |
| `size` | `String(imageBlob.size)` | File size |
| `file` | `imageBlob` | The binary file |

#### Step 4: Upload to WeChat

| Field | Value |
|-------|-------|
| URL | `https://mp.weixin.qq.com/cgi-bin/filetransfer?action=upload_material&f=json&scene=8&writetype=doublewrite&groupid=1&ticket_id={userName}&ticket={ticket}&svr_time={svrTime}&token={token}&lang=zh_CN&seq={seq}&t={Math.random()}` |
| Method | `POST` |
| Credentials | `include` |
| Body | FormData (multipart) |

**URL query parameters:**
| Param | Value | Source |
|-------|-------|--------|
| `action` | `upload_material` | Fixed |
| `f` | `json` | Fixed |
| `scene` | `8` | Article image scene |
| `writetype` | `doublewrite` | Write strategy |
| `groupid` | `1` | Image group ID |
| `ticket_id` | `{userName}` | From `weixinMeta.userName` |
| `ticket` | `{ticket}` | From `weixinMeta.ticket` |
| `svr_time` | `{svrTime}` | From `weixinMeta.svrTime` |
| `token` | `{token}` | From `weixinMeta.token` |
| `lang` | `zh_CN` | Language |
| `seq` | `Date.now()` | Sequential ID |
| `t` | `Math.random()` | Anti-cache |

#### Step 5: Parse Response

**Response type:**
```typescript
interface WeixinImageUploadResponse {
  cdn_url?: string                          // Uploaded image CDN URL
  content?: string                          // Alternative content field
  base_resp?: {
    err_msg: string                         // "ok" on success
    ret: number                             // Error code
  }
}
```

**Success:** `res.base_resp?.err_msg === 'ok'` AND `res.cdn_url` is truthy.

**Return value:**
```typescript
{ url: res.cdn_url }
```

**Failure:** throws `"图片上传失败: " + src`

---

## 7. 平台特有处理逻辑

### 7.1 LaTeX Formula Rendering (processLatex)

WeChat's editor does not support LaTeX natively. Formulas are converted to PNG images rendered by a third-party service.

**Display math (block):**
```
Regex: /\$\$([^$]+)\$\$/g
Replace: <p style="text-align: center;"><img src="https://latex.codecogs.com/png.latex?\dpi{150}{encoded_formula}" alt="formula" style="vertical-align: middle; max-width: 100%;"></p>
```
DPI: 150

**Inline math:**
```
Regex: /\$([^$]+)\$/g
Replace: <img src="https://latex.codecogs.com/png.latex?\dpi{120}{encoded_formula}" alt="formula" style="vertical-align: middle;">
```
DPI: 120

**LaTeX detection heuristic (isLatexFormula):**
```typescript
private isLatexFormula(text: string): boolean {
  if (/[\\^_{}]/.test(text)) return true           // LaTeX commands
  if (/[α-ωΑ-Ω]/.test(text)) return true          // Greek letters (Unicode range)
  if (/[∑∏∫∂∇∞≠≤≥±×÷√]/.test(text)) return true  // Math symbols
  return false
}
```

If `isLatexFormula()` returns false, the `$...$` or `$$...$$` text is left unchanged (not treated as LaTeX).

**URL encoding:** The formula text is trimmed and encoded via `encodeURIComponent()`.

### 7.2 External Link Stripping (stripExternalLinks)

WeChat does not allow `<a href>` tags pointing to domains other than `mp.weixin.qq.com` and `weixin.qq.com`.

```typescript
private stripExternalLinks(content: string): string {
  return content.replace(
    /<a\s+[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi,
    (match, href, text) => {
      // Preserve: WeChat domains, anchor links, javascript links
      if (href && (
        href.includes('mp.weixin.qq.com') ||
        href.includes('weixin.qq.com') ||
        href.startsWith('#') ||
        href.startsWith('javascript:')
      )) {
        return match                              // Keep the <a> tag
      }
      return text                                 // Strip tag, keep text
    }
  )
}
```

**Preserved link types:**
- `mp.weixin.qq.com` domain links
- `weixin.qq.com` domain links
- Anchor links (`#...`)
- JavaScript links (`javascript:...`)

**Stripped links:** All other external domains (only the link text is retained).

### 7.3 Content Wrapping and CSS Inlining (processContent)

WeChat's ProseMirror-based editor uses CSS styles rather than an external stylesheet. The adapter wraps content in a `<section>` and uses `juice` to inline CSS.

**Wrapper:**
```html
<section style="margin-left: 6px; margin-right: 6px; line-height: 1.75em;">
  {content}
</section>
```

**Inlined CSS** (via `juice.inlineContent()`):
```css
p {
  color: rgb(51, 51, 51);
  font-size: 15px;
  line-height: 1.75em;
  margin: 0 0 1em 0;
}
h1, h2, h3, h4, h5, h6 {
  font-weight: bold;
}
h1 { font-size: 1.25em; line-height: 1.4em; margin: 1em 0 0.5em 0; }
h2 { font-size: 1.125em; margin: 1em 0 0.5em 0; }
h3 { font-size: 1.05em; margin: 0.8em 0 0.4em 0; }
h4, h5, h6 { font-size: 1em; margin: 0.8em 0 0.4em 0; }
li p { margin: 0; }
ul, ol { margin: 1em 0; padding-left: 2em; }
li { margin-bottom: 0.4em; }
pre, tt, code, kbd, samp { font-family: monospace; }
pre { white-space: pre; margin: 1em 0; }
blockquote { border-left: 4px solid #ddd; padding-left: 1em; margin: 1em 0; color: #666; }
hr { border: none; border-top: 1px solid #ddd; margin: 1.5em 0; }
i, cite, em, var, address { font-style: italic; }
b, strong { font-weight: bolder; }
```

The `juice.inlineContent(html, css)` function converts CSS selectors into inline `style` attributes on matching elements.

### 7.4 WeChat-to-WeChat Raw HTML Optimization

When syncing from WeChat to WeChat (source platform is `weixin`), the adapter:
1. Uses `(article as any).rawHtml` directly, bypassing all preprocessing
2. Skips LaTeX processing, link stripping, image uploading, and CSS inlining
3. The raw HTML from the source article is preserved exactly as-is

This optimization prevents the ProseMirror editor from re-interpreting content that was already in WeChat's format.

### 7.5 Image Skip Patterns

During image processing, the following domains are skipped (already hosted on WeChat CDN):
- `mmbiz.qpic.cn`
- `mmbiz.qlogo.cn`

---

## 8. 错误码映射

WeChat's backend uses numeric error codes returned in either `res.ret` or `res.base_resp.ret`.

```typescript
private formatError(res: { ret?: number; base_resp?: { ret: number } }): string {
  const ret = res.ret ?? res.base_resp?.ret

  const errorMap: Record<number, string> = {
    [-6]: '请输入验证码',
    [-8]: '请输入验证码',
    [-1]: '系统错误，请注意备份内容后重试',
    [-2]: '参数错误，请注意备份内容后重试',
    [-5]: '服务错误，请注意备份内容后重试',
    [-99]: '内容超出字数，请调整',
    [-206]: '服务负荷过大，请稍后重试',
    [200002]: '参数错误，请注意备份内容后重试',
    [200003]: '登录态超时，请重新登录',
    [412]: '图文中含非法外链',
    [62752]: '可能含有具备安全风险的链接，请检查',
    [64502]: '你输入的微信号不存在',
    [64505]: '发送预览失败，请稍后再试',
    [64506]: '保存失败，链接不合法',
    [64507]: '内容不能包含外部链接',
    [64562]: '请勿插入非微信域名的链接',
    [64509]: '正文中不能包含超过3个视频',
    [64515]: '当前素材非最新内容，请重新打开并编辑',
    [64702]: '标题超出64字长度限制',
    [64703]: '摘要超出120字长度限制',
    [64705]: '内容超出字数，请调整',
    [10806]: '正文不能有违规内容，请重新编辑',
    [10807]: '内容不能违反公众平台协议',
    [220001]: '素材管理中的存储数量已达上限',
    [220002]: '图片库已达到存储上限',
  }

  return errorMap[ret as number] || `同步失败 (错误码: ${ret})`
}
```

### Error Code Reference Table

| Code | Message | Category |
|------|---------|----------|
| `-6` | 请输入验证码 | CAPTCHA |
| `-8` | 请输入验证码 | CAPTCHA |
| `-1` | 系统错误，请注意备份内容后重试 | System |
| `-2` | 参数错误，请注意备份内容后重试 | Parameter |
| `-5` | 服务错误，请注意备份内容后重试 | Service |
| `-99` | 内容超出字数，请调整 | Content size |
| `-206` | 服务负荷过大，请稍后重试 | Rate limit |
| `200002` | 参数错误，请注意备份内容后重试 | Parameter |
| `200003` | 登录态超时，请重新登录 | Auth timeout |
| `412` | 图文中含非法外链 | External link |
| `62752` | 可能含有具备安全风险的链接，请检查 | Security |
| `64502` | 你输入的微信号不存在 | Account |
| `64505` | 发送预览失败，请稍后再试 | Preview |
| `64506` | 保存失败，链接不合法 | Invalid link |
| `64507` | 内容不能包含外部链接 | External link |
| `64562` | 请勿插入非微信域名的链接 | External link |
| `64509` | 正文中不能包含超过3个视频 | Video limit |
| `64515` | 当前素材非最新内容，请重新打开并编辑 | Stale content |
| `64702` | 标题超出64字长度限制 | Title length |
| `64703` | 摘要超出120字长度限制 | Summary length |
| `64705` | 内容超出字数，请调整 | Content size |
| `10806` | 正文不能有违规内容，请重新编辑 | Content policy |
| `10807` | 内容不能违反公众平台协议 | Content policy |
| `220001` | 素材管理中的存储数量已达上限 | Storage limit |
| `220002` | 图片库已达到存储上限 | Storage limit |
| (unknown) | 同步失败 (错误码: {code}) | Fallback |
