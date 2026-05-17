# Markdown ZIP 下载适配器

## 平台元信息

| 字段 | 值 |
|------|-----|
| **ID** | `zip-download` |
| **名称** | Markdown 压缩包 |
| **图标** | `https://cdn-icons-png.flaticon.com/512/337/337946.png` |
| **主页** | `''` (无在线平台) |
| **能力** | `article` (仅发布同步, 无草稿支持) |
| **输出格式** | `markdown` (preprocessConfig: `{ outputFormat: 'markdown' }`) |

## 适配器性质

这是一个**伪适配器 (pseudo-adapter)**，没有对应的外部平台 API。它不执行任何网络请求到第三方平台，而是：

1. 将 Markdown 内容 + 所有图片打包为 ZIP 文件
2. 使用 `chrome.downloads API` 触发浏览器下载

## 类层次

```
PlatformAdapter (interface)
  └── CodeAdapter (abstract)
        └── ZipDownloadAdapter
```

文件位置: `packages/core/src/adapters/platforms/zip-download.ts`

## 认证

**无需认证** -- `checkAuth()` 直接返回成功:

```typescript
async checkAuth(): Promise<AuthResult> {
  return {
    isAuthenticated: true,
    username: '本地下载',
  }
}
```

## 发布流程 (`publish()`)

```
publish(article: Article, options?: PublishOptions) → SyncResult
  │
  ├─► 1. 获取 Markdown 内容
  │     let markdown = article.markdown || htmlToMarkdown(article.html || '')
  │     检查内容是否为空 → 空则返回失败
  │
  ├─► 2. 添加标题
  │     如果 markdown 不是以 '# ' 开头，在内容前插入 '# {title}\n'
  │
  ├─► 3. 处理图片 (processImagesForZip)
  │     │
  │     ├─► parseMarkdownImages(markdown) → 提取所有 Markdown 图片
  │     │    跳过 data: URI 图片 (无需下载)
  │     │
  │     ├─► 4 并发 workers 下载图片
  │     │    │
  │     │    │  downloadOne(src):
  │     │    │    runtime.fetch(url, {credentials:'omit'})
  │     │    │      → response.blob()
  │     │    │      → getImageExtension(src, blob.type) → 'png'/'jpg'/...
  │     │    │      → 文件名: image_{timestamp}_{001...}.{ext}
  │     │    │      → imgFolder.file(filename, blob)
  │     │    │      → urlToFilename.set(src, filename)
  │     │    │
  │     │    └── 完成回调: onProgress(completed, total)
  │     │
  │     ├─► 去重: 相同 URL 使用相同文件名 (urlToFilename Map)
  │     │
  │     └─► 替换 Markdown 中的图片引用:
  │            ![alt](原URL) → ![alt](images/{filename})
  │
  ├─► 4. 写入 Markdown 文件到 ZIP 根目录
  │     zip.file('article.md', processedMarkdown)
  │
  ├─► 5. 生成 ZIP Blob
  │     zip.generateAsync({
  │       type: 'blob',
  │       compression: 'DEFLATE',
  │       compressionOptions: { level: 6 }
  │     })
  │
  ├─► 6. 触发下载
  │     runtime.downloads.download(blob, filename, saveAs=true)
  │     ↓
  │     ExtensionRuntime.downloads.download():
  │       blob → ArrayBuffer → base64 → data URL
  │       → chrome.downloads.download({url, filename, saveAs})
  │
  └─► 7. 返回结果
       createResult(true, {
         postId: String(downloadId),
         postUrl: '',        // 无在线链接
         message: `已下载 {filename}（{count} 张图片）`
       })
```

## ZIP 包结构

```
{文章标题}.zip
├── article.md              # Markdown 文件 (含标题 + 内容)
└── images/                 # 图片目录
    ├── image_{timestamp}_001.png
    ├── image_{timestamp}_002.jpg
    └── image_{timestamp}_003.gif
```

**图片命名规则**: `image_{timestamp}_{序号}.{扩展名}`，其中 `timestamp` 为精确到秒的 Unix 时间戳 (`Math.floor(Date.now() / 1000)`)，序号从 001 开始 3 位零填充。

**图片扩展名推断** (`getImageExtension`):
1. 优先从 MIME type 映射: `image/jpeg`→`jpg`, `image/png`→`png`, `image/gif`→`gif`, `image/webp`→`webp`, `image/svg+xml`→`svg`, `image/bmp`→`bmp`, `image/x-icon`→`ico`
2. 回退: 从 URL 正则提取 `.png|.jpg|.gif|.webp|.svg|.bmp|.ico`
3. 最终回退: `png`

## 文件名清理 (`sanitizeFilename`)

对文章标题进行安全处理以生成合法的文件名:

```typescript
function sanitizeFilename(name: string): string {
  return name
    .replace(/[<>:"/\\|?*]/g, '_')   // Windows 非法字符 → _
    .replace(/[\x00-\x1f]/g, '')     // 控制字符 → 移除
    .replace(/\.+$/, '')             // 末尾的点 → 移除
    .trim()                           // 首尾空白 → 移除
    .slice(0, 200)                    // 限制 200 字符
    || 'article'                      // 空则回退
}
```

## 依赖

| 依赖 | 用途 |
|------|------|
| `jszip` (^3.10.1) | ZIP 文件创建和压缩 (DEFLATE level 6) |
| `parseMarkdownImages` (from `@wechatsync/core`) | 从 Markdown 中提取图片引用 |
| `htmlToMarkdown` (from `@wechatsync/core`) | HTML→Markdown 回退转换 (如果 article.markdown 不存在) |
| `RuntimeInterface.downloads` | 浏览器下载触发 (chrome.downloads API) |
| `RuntimeInterface.fetch` | 图片下载 (credentials: 'omit') |

## 关键约束

1. **仅扩展环境可用**: `runtime.downloads` 仅在 `ExtensionRuntime` 中实现。CLI 或 Node.js 环境无法使用此适配器
2. **不支持 data: URI 图片**: `processImagesForZip` 跳过 `data:` URI 图片 (无法从网络下载), 但保留在 Markdown 中
3. **图片下载失败不阻塞**: 单个图片下载失败仅记录警告, 不影响 ZIP 生成
4. **并发下载**: 使用 4 个并发 worker 的池模式下载图片 (`runPool(4)`)
5. **无 API 调用**: 这是唯一一个不发起任何外部 API 请求的适配器
6. **无草稿支持**: `capabilities` 仅声明 `article`, 不支持 `draft`
7. **无封面支持**: 不处理 `article.cover`, 封面图不会自动包含到 ZIP 中
