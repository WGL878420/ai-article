# AiArticle Electron 迁移设计文档

> **版本:** v1.0  
> **日期:** 2026-05-01  
> **状态:** Draft

---

## 1. 总体架构

```
┌─────────────────────────────────────────────────┐
│  Electron Main Process                           │
│  ┌─────────────────┐  ┌──────────────────────┐  │
│  │ AuthManager      │  │ PublishEngine        │  │
│  │ (多账号          │  │ (适配器跑在主进程    │  │
│  │  BrowserWindow   │  │  session.fetch())    │  │
│  │  登录管理)        │  └──────────────────────┘  │
│  └─────────────────┘  ┌──────────────────────┐  │
│  ┌──────────────────┐ │ HeaderRules           │  │
│  │ BackendProcess   │ │ (session.webRequest   │  │
│  │ (spawn Koa       │ │  Origin/Referer注入)  │  │
│  │  backend dist/)  │ └──────────────────────┘  │
│  └──────────────────┘  ┌──────────────────────┐  │
│                        │ AutoUpdater           │  │
│                        └──────────────────────┘  │
├─────────────────────────────────────────────────┤
│  Preload (contextBridge)                         │
│  window.aiarticle.{checkAuth, publish, ...}      │
├─────────────────────────────────────────────────┤
│  Renderer Process (Vue 3 + Vite + Tailwind v4)   │
│  - 17 个路由页面保持不动                          │
│  - 删除 Chrome 扩展检测逻辑                       │
│  - IPC 替代 postMessage                          │
│  - 全面响应式布局                                │
└─────────────────────────────────────────────────┘
```

**核心原则**：Electron 只负责三件事——窗口容器、第三方登录 Session 管理、发布能力。前端和后端代码最大化复用，样式零改动。

---

## 2. 关键决策

| 决策项 | 方案 | 理由 |
|--------|------|------|
| 后端部署 | spawn 独立子进程 | 后端 crash 不影响窗口，进程隔离 |
| 数据库 | MySQL → SQLite (better-sqlite3) | 桌面端零安装零配置 |
| 第三方登录 | Electron BrowserWindow 内登录 | 直接获取 Cookie，Session 持久化 |
| 打包工具 | electron-vite + electron-builder | 与现有 Vite 配置无缝对接 |
| Chrome 扩展 | 删除 | Electron 内化全部能力 |
| 多账号 | 一个账号一个独立 Session | Chromium StoragePartition 级别物理隔离 |
| 自动更新 | electron-updater | 用户自动获取新版本 |
| 路由模式 | createWebHashHistory | Electron file:// 协议兼容 |
| 响应式 | 全面自适应（3 断点） | 侧边栏→TabBar，表格→卡片 |

---

## 3. 项目目录结构

```
AiArticle/
├── electron/                    # 新增 — Electron 主进程
│   ├── main/
│   │   ├── index.ts             # 入口：创建窗口、spawn 后端、注册 IPC
│   │   ├── auth-manager.ts      # BrowserWindow 多账号登录管理
│   │   ├── publish-engine.ts    # 发布适配器（从 chrome-extension 迁移）
│   │   ├── backend-process.ts   # 后端子进程管理
│   │   ├── header-rules.ts      # netRequest → session.webRequest
│   │   ├── updater.ts           # 自动更新
│   │   └── adapters/            # 6 个平台适配器
│   │       ├── types.ts
│   │       ├── weixin.ts
│   │       ├── zhihu.ts
│   │       ├── csdn.ts
│   │       ├── juejin.ts
│   │       └── segmentfault.ts
│   └── preload/
│       └── index.ts             # contextBridge 暴露 API
│
├── frontend/                    # 修改 6 个文件
│   ├── src/
│   │   ├── App.vue              # 删 postMessage ping/pong，改环境检测
│   │   ├── stores/app.ts        # extensionInstalled → electronReady
│   │   ├── router/index.ts      # createWebHistory → createWebHashHistory
│   │   ├── components/layout/
│   │   │   ├── ExtensionBanner.vue  # 删除
│   │   │   ├── Sidebar.vue      # 微调 + 底部 TabBar 模式
│   │   │   └── NavBar.vue       # 微调
│   │   ├── views/
│   │   │   └── PlatformManage.vue   # postMessage → window.aiarticle.*
│   │   ├── assets/fonts/        # 新增 — 本地字体文件
│   │   └── style.css            # 追加 @font-face，其余不动
│   └── index.html               # 删除 Google Fonts <link>
│
├── backend/                     # 修改 5 个文件
│   ├── src/config/database.ts   # Sequelize dialect: mysql → sqlite
│   ├── src/index.ts             # port 0 随机端口 + process.send
│   ├── src/models/              # 新增 PlatformAccount 模型
│   └── .env                     # 精简为 DB_STORAGE + PORT
│
├── electron-vite.config.ts      # 新增
├── package.json                 # 新增 electron 脚本和依赖
└── chrome-extension/            # 已删除
```

---

## 4. 多账号登录认证

### 4.1 整体流程

```
应用启动
  → session.fromPartition('persist:acc_xxx') 自动恢复 Cookie
  → adapter.checkAuth(session) 验证每个账号是否仍有效
  → 前端显示账号卡片状态：已认证 / 未认证

首次添加账号
  → 创建 PlatformAccount 记录，得到 accountId
  → session = session.fromPartition(`persist:acc_${accountId}`)
  → registerHeaderRules(session, platformId)
  → 创建 BrowserWindow({ webPreferences: { session } })
  → 加载平台首页，用户手动登录
  → 窗口关闭 → adapter.checkAuth(session) 验证
  → auth_status → 'authenticated'，IPC 推送给前端

已过期账号
  → adapter.checkAuth() 返回 false
  → 前端显示"未认证"，用户点击重登
```

### 4.2 状态管理

```typescript
interface PlatformAuthState {
  accountId: number
  platformId: string
  status: 'unauthenticated' | 'authenticating' | 'authenticated' | 'expired'
  accountName?: string
  lastCheckedAt: number
}
```

### 4.3 登录窗口约束

- 窗口 750×600，不可调整
- `nodeIntegration: false`，`contextIsolation: true`
- URL 白名单限制（仅平台域名）
- 15 分钟无操作自动关闭
- 同一 accountId 同时最多 1 个登录窗口（互斥锁）

---

## 5. 发布引擎

### 5.1 适配器迁移

6 个适配器从 `chrome-extension/src/background/adapters/` 搬入 `electron/main/adapters/`。

唯一改动：`fetch(url, { credentials: 'include' })` → `session.fetch(url, { credentials: 'include' })`。

### 5.2 适配器接口

```typescript
export interface PlatformAdapter {
  platformId: string
  platformName: string
  homepage: string
  checkAuth(session: Electron.Session): Promise<AuthResult>
  publish(session: Electron.Session, title: string, content: string): Promise<PublishResult>
  uploadImage(session: Electron.Session, imageUrl: string): Promise<string>
}
```

### 5.3 Header 规则注入

原 Chrome 扩展的 `declarativeNetRequest` 规则 → Electron `session.webRequest.onBeforeSendHeaders`。

每个 session 只注册自己账号对应平台的 Origin/Referer 规则，不混入其他平台。

### 5.4 发布完整链路

```
前端 → IPC('platform:publish', { accountId, title, content })
  → PublishEngine.publish(accountId, title, content)
    → db.getAccount(accountId) → platformId
    → authManager.getOrCreateSession(accountId)
    → adapter.publish(session, title, content)
      → session.fetch(platformAPI, { credentials:'include' })
        → webRequest 自动注入 Origin/Referer
        → Cookie 自动带上
    → 返回 { success, url }
  → IPC 推送 PublishProgress 给前端
  → 前端调用 PUT /publish/logs/:id 记录状态
```

---

## 6. 多账号隔离

### 6.1 隔离级别

```
persist:acc_101  ← 账号A (微信公众号)
  ├── Cookie Jar        独立
  ├── HTTP Cache        独立
  ├── webRequest Rules  仅 weixin
  └── localStorage      独立

persist:acc_102  ← 账号B (微信公众号)
  ├── Cookie Jar        独立（与 acc_101 物理隔离）
  ├── HTTP Cache        独立
  ├── webRequest Rules  仅 weixin
  └── localStorage      独立

persist:acc_201  ← 账号C (知乎)
  └── ... 同上，仅 zhihu 规则
```

底层是 Chromium `StoragePartition`，Cookie/Cache/Storage 在内存和磁盘上物理隔离，零共享。

### 6.2 PlatformAccount 数据模型

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT PK | 自增 |
| platform_id | INT FK | 所属平台 |
| label | VARCHAR(100) | 用户自定义名称 |
| account_name | VARCHAR(100) | 平台返回的真实用户名 |
| session_key | VARCHAR(50) | `acc_{id}` |
| auth_status | ENUM | unauthenticated/authenticated/expired |
| last_auth_at | DATETIME | 最后认证时间 |
| created_at | DATETIME | 创建时间 |

### 6.3 隔离保证

- fetch 必须通过 `session.fetch()`，禁止全局 `fetch()`（eslint 规则强制执行）
- 并发发布多账号时，各自独立 session，请求不交叉
- 登出时 `session.clearStorageData()` 原子清除 cookies + cache + localStorage
- 同一 accountId 同时最多 1 个登录窗口

---

## 7. IPC 通信

### 7.1 Preload 暴露的 API

```typescript
window.aiarticle = {
  checkAuth(platformId)        → ipcMain.handle('platform:check-auth')
  getAllAuthStatus()           → ipcMain.handle('platform:get-all-auth')
  requestLogin(platformId)     → ipcMain.handle('platform:request-login')
  logout(accountId)           → ipcMain.handle('platform:logout')
  publish({ accountId, title, content, platformIds })
                               → ipcMain.handle('platform:publish')
  onAuthStatusChanged(cb)      → ipcMain.on('platform:auth-changed')
  onPublishProgress(cb)        → ipcMain.on('platform:publish-progress')
  // 环境检测
  isElectron: true
}
```

### 7.2 与原通信方式映射

| 原来 | Electron |
|------|----------|
| `window.postMessage({ type: 'CHECK_AUTH' })` | `await window.aiarticle.checkAuth(id)` |
| `window.addEventListener('message', ...)` | `await` 或 `onAuthStatusChanged()` |
| `chrome.runtime.sendMessage(...)` | IPC invoke/handle |
| `PING_EXTENSION` / `PONG_EXTENSION` | 不需要 |
| `data-aiarticle-extension` 属性 | `window.aiarticle.isElectron` |

---

## 8. 前端改动

### 8.1 改动文件清单

| 文件 | 改动 |
|------|------|
| `App.vue` | 删 extension detection，改环境检测 |
| `stores/app.ts` | `extensionInstalled` → `electronReady` |
| `router/index.ts` | `createWebHistory` → `createWebHashHistory` |
| `ExtensionBanner.vue` | **删除** |
| `Sidebar.vue` | 扩展图标 → 连接状态 + 底部 TabBar 模式 |
| `NavBar.vue` | 同上 |
| `PlatformManage.vue` | postMessage → window.aiarticle.* |
| `index.html` | 删 Google Fonts `<link>` |
| `style.css` | 追加 @font-face 本地字体 |
| `assets/fonts/` | 新增 Noto Sans/Serif SC woff2 |

### 8.2 样式保证

- `src/style.css` 488 行现有代码完全不动
- Tailwind v4 `@theme` 和 12 主题 palette 不动
- `.dark` 暗色模式不动
- `data-theme` 切换不动
- `localStorage` 持久化不变
- 只追加 `@font-face` 声明和响应式前缀 class

---

## 9. 响应式布局

### 9.1 断点

| 断点 | 宽度 | 模式 |
|------|------|------|
| lg | >= 1024px | 全功能（和当前完全一致） |
| md | 768-1023px | 紧凑模式（侧边栏自动折叠，表格列精简） |
| sm | < 768px | 移动模式（侧边栏→底部TabBar，表格→卡片） |

### 9.2 各页面适配

| 页面 | >= 1024px | < 768px |
|------|-----------|---------|
| Dashboard | 4 列 grid | 单列堆叠 |
| ArticleList | 表格 | 卡片列表 |
| WriteWizard | 左右分栏 | 上下堆叠 |
| ModelManage | 表格 + form | 卡片表单 |
| HotTopics | 3 列 grid | 单列 |
| ImageGallery | 4 列 | 2 列 |
| 其他管理页 | 表格 | 卡片/精简 |

### 9.3 侧边栏 → 底部 TabBar

```
>= 1024px:           < 768px:
┌───┬──────────┐    ┌─────────────────────┐
│ S │  内容区   │    │      内容区         │
│ I │          │    ├─────────────────────┤
│ D │          │    │ 🏠  🔥  ✏️  📋  ⚙ │
│ E │          │    └─────────────────────┘
│ B │          │
│ A │          │
│ R │          │
└───┴──────────┘
```

同一个 Sidebar.vue，用 Tailwind 响应式前缀切换布局。

---

## 10. 后端改动

### 10.1 数据库

```typescript
// database.ts 改动
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_STORAGE || 
    path.join(os.homedir(), '.aiarticle', 'data.db'),
  logging: false,
})
```

Sequelize ORM 抽象层已兼容所有 SQLite 差异（ENUM → TEXT、DECIMAL → REAL等），17 个模型文件代码不动。

### 10.2 启动方式

```typescript
// index.ts — port 0 随机端口 + process.send 通知主进程
const server = app.listen(0, () => {
  const port = (server.address() as any).port
  if (process.send) {
    process.send({ type: 'PORT', port })
  }
})
```

### 10.3 环境变量

```bash
DB_STORAGE=~/.aiarticle/data.db
PORT=0
```

### 10.4 MySQL → SQLite 数据迁移

首次启动时检测，弹窗让用户选择迁移或新建：

```
检测到旧 MySQL 配置 → 弹窗 "是否迁移数据？"
  ├─ 迁移 → 逐表 dump → SQLite import
  └─ 新建 → 空白数据库
```

---

## 11. 主进程启动流程

```
main/index.ts
  ├─ ① 初始化 session（partition 自动从磁盘恢复 Cookie）
  ├─ ② spawn 后端子进程（fork + process.send 获取端口）
  ├─ ③ 初始化 AuthManager + PublishEngine
  ├─ ④ 注册所有 IPC handlers
  ├─ ⑤ 设置 autoUpdater
  ├─ ⑥ 创建主窗口（加载 renderer + preload）
  └─ ⑦ 后端 ready → IPC 推送端口给 renderer
```

### 11.1 子进程管理

- `child_process.fork()` 启动 backend
- 通过内置 IPC (`process.send`) 获取随机端口号
- 崩溃自动重启，最多 3 次
- `app.on('before-quit')` → SIGTERM 优雅退出，最多等 5 秒

### 11.2 异常处理

| 场景 | 行为 |
|------|------|
| 后端启动失败 | 前端显示"服务未就绪"+重试 |
| 后端 crash | 自动重启，前端显示重连中 |
| 数据库损坏 | 错误提示 + 引导重置 |
| 平台登录超时 | 关闭窗口，前端提示"超时" |
| 发布网络错误 | 显示具体平台失败原因 |
| 主窗口关闭 | 杀后端，清理 session |

---

## 12. Session 生命周期

### 12.1 Cookie 持久化

Electron `persist:` partition 自动将 Cookie 写入系统应用数据目录：

| 平台 | 路径 |
|------|------|
| macOS | `~/Library/Application Support/AiArticle/Partitions/` |
| Windows | `%APPDATA%/AiArticle/Partitions/` |
| Linux | `~/.config/AiArticle/Partitions/` |

应用重启后自动恢复，无需手动序列化。Cookie 过期处理：`adapter.checkAuth` 返回 false → 标记 unauthenticated。

### 12.2 数据文件统一目录

```
~/.aiarticle/                  # macOS: ~/Library/Application Support/AiArticle/
├── data.db                    # SQLite（文章、配置、账号、日志）
├── Partitions/                # Electron session（Cookie/Cache）
└── logs/                      # 应用日志
```

### 12.3 多实例防护

`app.requestSingleInstanceLock()` 防止重复启动，第二个实例聚焦已有窗口。

---

## 13. 构建与打包

### 13.1 electron-vite 配置

```typescript
// electron-vite.config.ts
export default defineConfig({
  main: { build: { outDir: 'dist/main', rollupOptions: { external: ['better-sqlite3'] } } },
  preload: { build: { outDir: 'dist/preload' } },
  renderer: {
    build: { outDir: 'dist/renderer' },
    plugins: [vue(), tailwindcss()],
    resolve: { alias: { '@': resolve(__dirname, 'frontend/src') } },
  },
})
```

### 13.2 electron-builder 配置

- macOS: `.dmg` + `.zip`
- Windows: NSIS 安装包 + 绿色版
- Linux: `.AppImage` + `.deb`
- 后端 `dist/` 作为 `extraResources` 打进包内

### 13.3 构建顺序

```bash
npm run build:backend    # cd backend && npm run build (tsc)
npm run build:electron   # electron-vite build (main + preload + renderer)
npm run package:mac      # electron-builder --mac
```

### 13.4 启动脚本

```json
{
  "dev": "electron-vite dev",
  "build": "electron-vite build",
  "package:mac": "electron-vite build && electron-builder --mac",
  "package:win": "electron-vite build && electron-builder --win",
  "package:linux": "electron-vite build && electron-builder --linux"
}
```

---

## 14. 自动更新

- 使用 `electron-updater`
- 发布到 GitHub Releases 后自动检测
- `autoDownload: false`，用户手动触发下载
- 下载进度通过 IPC 推送给前端
- 下载完成后提示重启安装

---

## 15. 其他细节

### 15.1 字体本地化

Google Fonts 替换为本地 woff2 文件，CSS `@font-face` 引用 Vite 别名路径，构建时自动打包。

### 15.2 应用菜单

macOS 标准菜单栏，Windows/Linux 窗口内菜单。开发模式显示 DevTools 项，生产模式隐藏。

### 15.3 开发工作流

- `electron-vite dev`：主进程/预加载/renderer HMR
- 修改 main process → 自动重启 Electron（窗口不掉）
- 后端独立 `tsc --watch + node --watch`

---

## 16. 新增依赖

| 依赖 | 用途 |
|------|------|
| `electron` (v28+) | 桌面壳 |
| `electron-vite` | 构建工具链 |
| `electron-builder` | 打包分发 |
| `electron-updater` | 自动更新 |
| `better-sqlite3` | SQLite 数据库 |
| `electron-rebuild` | 原生模块重编译 |

---

## 17. 风险与缓解

| 风险 | 影响 | 缓解 |
|------|------|------|
| better-sqlite3 Windows 编译失败 | 打包受阻 | electron-rebuild 自动处理，备选 sql.js |
| 平台 API 变更导致适配器失效 | 发布失败 | 适配器接口标准化，单独更新 |
| Cookie 隔离不彻底 | 账号被封 | Chromium StoragePartition 物理隔离 + eslint 规则 |
| 后端子进程内存泄漏 | 性能下降 | 崩溃重启 + 定期健康检查 |
| 大版本 Electron 升级不兼容 | 构建失败 | 锁定 Electron 版本号 |
