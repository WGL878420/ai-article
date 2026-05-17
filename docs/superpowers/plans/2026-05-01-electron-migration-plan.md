# Electron Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate AiArticle from Web + Chrome Extension to Electron desktop app, preserving all features and styles, with multi-account platform isolation.

**Architecture:** Thin Electron shell — Vue 3 frontend in renderer process, Koa 2 backend spawned as child process, Chrome Extension publishing logic internalized into main process with Chromium-level session isolation per platform account. SQLite replaces MySQL.

**Tech Stack:** Electron v28+, electron-vite, Vue 3 + Vite + Tailwind v4, Koa 2 + Sequelize + SQLite, better-sqlite3, electron-builder, electron-updater.

---

## Task 1: Project Foundation — electron-vite Scaffold

**Files:**
- Modify: `package.json` (root)
- Create: `electron-vite.config.ts`
- Create: `electron/main/index.ts`
- Create: `electron/preload/index.ts`
- Create: `electron/main/adapters/types.ts`

- [ ] **Step 1: Install Electron dependencies**

```bash
cd /Users/dsphere0037/Desktop/AiArticle
npm install --save-dev electron electron-vite electron-builder electron-rebuild
npm install --save electron-updater
```

Expected: dependencies added to package.json.

- [ ] **Step 2: Add scripts to root package.json**

Replace the existing `scripts` section in root `package.json`:

```json
"scripts": {
  "dev": "electron-vite dev",
  "build": "electron-vite build",
  "build:backend": "cd backend && npm run build",
  "package:mac": "npm run build:backend && electron-vite build && electron-builder --mac",
  "package:win": "npm run build:backend && electron-vite build && electron-builder --win",
  "package:linux": "npm run build:backend && electron-vite build && electron-builder --linux"
}
```

- [ ] **Step 3: Create electron-vite.config.ts**

Create `/Users/dsphere0037/Desktop/AiArticle/electron-vite.config.ts`:

```typescript
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: 'dist/main',
      rollupOptions: {
        input: { index: resolve(__dirname, 'electron/main/index.ts') },
      },
    },
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: 'dist/preload',
      rollupOptions: {
        input: { index: resolve(__dirname, 'electron/preload/index.ts') },
      },
    },
  },
  renderer: {
    root: resolve(__dirname, 'frontend'),
    build: {
      outDir: resolve(__dirname, 'dist/renderer'),
      rollupOptions: {
        input: { index: resolve(__dirname, 'frontend/index.html') },
      },
    },
    plugins: [vue(), tailwindcss()],
    resolve: {
      alias: { '@': resolve(__dirname, 'frontend/src') },
    },
  },
})
```

- [ ] **Step 4: Create preload/index.ts (minimal stub)**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/preload/index.ts`:

```typescript
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('aiarticle', {
  isElectron: true,

  checkAuth: (accountId: number) =>
    ipcRenderer.invoke('platform:check-auth', accountId),

  getAllAuthStatus: () =>
    ipcRenderer.invoke('platform:get-all-auth'),

  requestLogin: (accountId: number) =>
    ipcRenderer.invoke('platform:request-login', accountId),

  logout: (accountId: number) =>
    ipcRenderer.invoke('platform:logout', accountId),

  publish: (params: {
    accountId: number
    title: string
    content: string
  }) => ipcRenderer.invoke('platform:publish', params),

  addAccount: (platformId: number, label: string) =>
    ipcRenderer.invoke('platform:add-account', platformId, label),

  removeAccount: (accountId: number) =>
    ipcRenderer.invoke('platform:remove-account', accountId),

  getAccounts: () =>
    ipcRenderer.invoke('platform:get-accounts'),

  onAuthStatusChanged: (callback: (data: any) => void) => {
    const handler = (_event: any, data: any) => callback(data)
    ipcRenderer.on('platform:auth-changed', handler)
    return () => ipcRenderer.removeListener('platform:auth-changed', handler)
  },

  onPublishProgress: (callback: (data: any) => void) => {
    const handler = (_event: any, data: any) => callback(data)
    ipcRenderer.on('platform:publish-progress', handler)
    return () => ipcRenderer.removeListener('platform:publish-progress', handler)
  },
})
```

- [ ] **Step 5: Create main/index.ts (minimal window)**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/index.ts`:

```typescript
import { app, BrowserWindow } from 'electron'
import path from 'path'
import { isDev } from './util'

let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    title: 'AiArticle',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
```

- [ ] **Step 6: Create main/util.ts**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/util.ts`:

```typescript
export const isDev = !app.isPackaged
```

- [ ] **Step 7: Create adapters/types.ts**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/adapters/types.ts`:

```typescript
import type { Session } from 'electron'

export interface AuthResult {
  success: boolean
  accountName?: string
  error?: string
}

export interface PublishResult {
  success: boolean
  url?: string
  error?: string
}

export interface PlatformAdapter {
  platformId: string
  platformName: string
  homepage: string
  checkAuth(session: Session): Promise<AuthResult>
  publish(session: Session, title: string, content: string): Promise<PublishResult>
  uploadImage(session: Session, imageUrl: string): Promise<string>
}
```

- [ ] **Step 8: Verify electron-vite dev starts**

```bash
npm run dev
```

Expected: Electron window opens loading `http://localhost:5173` (the existing Vite dev server). The Vue app should render.

- [ ] **Step 9: Commit**

```bash
git add package.json electron-vite.config.ts electron/
git commit -m "feat: scaffold electron-vite project with minimal window and preload"
```

---

## Task 2: Backend — MySQL to SQLite Migration

**Files:**
- Modify: `backend/src/config/database.ts`
- Modify: `backend/.env`
- Modify: `backend/package.json`
- Modify: `backend/src/index.ts`

- [ ] **Step 1: Install SQLite dependencies in backend**

```bash
cd /Users/dsphere0037/Desktop/AiArticle/backend
npm install --save better-sqlite3
npm uninstall mysql2
```

- [ ] **Step 2: Rewrite database.ts for SQLite**

Replace `/Users/dsphere0037/Desktop/AiArticle/backend/src/config/database.ts`:

```typescript
import { Sequelize } from 'sequelize'
import path from 'path'
import os from 'os'
import dotenv from 'dotenv'
dotenv.config()

const dbPath = process.env.DB_STORAGE || path.join(os.homedir(), '.aiarticle', 'data.db')

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: false,
  define: {
    timestamps: true,
    underscored: false,
  },
})

export default sequelize
```

- [ ] **Step 3: Update .env**

Replace `/Users/dsphere0037/Desktop/AiArticle/backend/.env`:

```bash
DB_STORAGE=~/.aiarticle/data.db
PORT=0
```

- [ ] **Step 4: Update backend package.json scripts**

Replace the scripts in `/Users/dsphere0037/Desktop/AiArticle/backend/package.json`:

```json
"scripts": {
  "dev": "npm run build && node --watch dist/index.js",
  "build": "tsc",
  "start": "node dist/index.js"
}
```

- [ ] **Step 5: Update index.ts for child process mode**

Modify `/Users/dsphere0037/Desktop/AiArticle/backend/src/index.ts` — replace the `start()` function's listen call:

```typescript
async function start() {
  try {
    await sequelize.authenticate()
    console.log('[DB] SQLite connected')
  } catch (err) {
    console.warn('[DB] SQLite unavailable, starting anyway:', err)
  }

  try {
    await sequelize.sync()
    console.log('[DB] Models synced')
  } catch (err) {
    console.warn('[DB] Sync failed:', err)
  }

  const PORT = parseInt(process.env.PORT || '3001', 10)
  const server = app.listen(PORT, () => {
    const addr = server.address()
    const actualPort = typeof addr === 'object' && addr ? addr.port : PORT
    console.log(`[Server] running on port ${actualPort}`)

    // Notify parent process (Electron) of the port
    if (process.send) {
      process.send({ type: 'PORT', port: actualPort })
    }
  })
}
```

Replace the existing `start()` function (around lines 100-117) with the above.

- [ ] **Step 6: Add graceful shutdown handler**

At the end of `backend/src/index.ts`, add:

```typescript
process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM received, shutting down...')
  app.removeAllListeners()
  sequelize.close()
  process.exit(0)
})
```

- [ ] **Step 7: Build backend and verify**

```bash
cd /Users/dsphere0037/Desktop/AiArticle/backend
npm run build
```

Expected: `dist/` directory created with compiled JS. No TypeScript errors.

- [ ] **Step 8: Commit**

```bash
git add backend/
git commit -m "feat: migrate backend from MySQL to SQLite, support child process mode"
```

---

## Task 3: Backend — PlatformAccount Model

**Files:**
- Create: `backend/src/models/PlatformAccount.ts`
- Modify: `backend/src/models/index.ts`
- Create: `backend/src/routes/accounts.ts`

- [ ] **Step 1: Create PlatformAccount model**

Create `/Users/dsphere0037/Desktop/AiArticle/backend/src/models/PlatformAccount.ts`:

```typescript
import { DataTypes, Model, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import sequelize from '../config/database'

class PlatformAccount extends Model<
  InferAttributes<PlatformAccount>,
  InferCreationAttributes<PlatformAccount>
> {
  declare id: number
  declare platform_id: number
  declare label: string
  declare account_name: string | null
  declare session_key: string
  declare auth_status: 'unauthenticated' | 'authenticated' | 'expired'
  declare last_auth_at: Date | null
  declare created_at: Date
}

PlatformAccount.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    platform_id: { type: DataTypes.INTEGER, allowNull: false },
    label: { type: DataTypes.STRING(100), allowNull: false },
    account_name: { type: DataTypes.STRING(100), allowNull: true },
    session_key: { type: DataTypes.STRING(50), allowNull: false },
    auth_status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'unauthenticated',
    },
    last_auth_at: { type: DataTypes.DATE, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'PlatformAccount',
    tableName: 'platform_accounts',
    timestamps: false,
  }
)

export default PlatformAccount
```

- [ ] **Step 2: Register model in index.ts**

In `/Users/dsphere0037/Desktop/AiArticle/backend/src/models/index.ts`, add the import and call `setupAssociations`:

```typescript
import PlatformAccount from './PlatformAccount'
```

Add import at top (after existing model imports). Then in `setupAssociations()`, add:

```typescript
PlatformAccount.belongsTo(Platform, { foreignKey: 'platform_id', as: 'platform' })
Platform.hasMany(PlatformAccount, { foreignKey: 'platform_id' })

PublishLog.belongsTo(PlatformAccount, { foreignKey: 'account_id', as: 'account' })
PlatformAccount.hasMany(PublishLog, { foreignKey: 'account_id' })
```

- [ ] **Step 3: Add account_id to PublishLog model**

Read `/Users/dsphere0037/Desktop/AiArticle/backend/src/models/PublishLog.ts`, find the `init` call, add:

```typescript
account_id: { type: DataTypes.INTEGER, allowNull: true },
```

Place it after the `platform_id` field.

- [ ] **Step 4: Create accounts CRUD route**

Create `/Users/dsphere0037/Desktop/AiArticle/backend/src/routes/accounts.ts`:

```typescript
import Router from 'koa-router'
import PlatformAccount from '../models/PlatformAccount'
import Platform from '../models/Platform'

const router = new Router()

router.get('/', async (ctx) => {
  const accounts = await PlatformAccount.findAll({
    include: [{ model: Platform, as: 'platform' }],
    order: [['created_at', 'ASC']],
  })
  ctx.body = { success: true, data: accounts }
})

router.post('/', async (ctx) => {
  const { platform_id, label, account_name } = ctx.request.body as any
  const account = await PlatformAccount.create({
    platform_id,
    label,
    account_name: account_name || null,
    session_key: `acc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    auth_status: 'unauthenticated',
  })
  ctx.body = { success: true, data: account }
})

router.put('/:id', async (ctx) => {
  const { id } = ctx.params
  const { auth_status, account_name, label } = ctx.request.body as any
  await PlatformAccount.update({ auth_status, account_name, label }, { where: { id } })
  const account = await PlatformAccount.findByPk(id)
  ctx.body = { success: true, data: account }
})

router.delete('/:id', async (ctx) => {
  const { id } = ctx.params
  await PlatformAccount.destroy({ where: { id } })
  ctx.body = { success: true }
})

export default router
```

- [ ] **Step 5: Register route in backend/src/index.ts**

In `/Users/dsphere0037/Desktop/AiArticle/backend/src/index.ts`, add:

```typescript
import accountsRouter from './routes/accounts'
```

Then add to the router:

```typescript
router.use('/accounts', accountsRouter.routes(), accountsRouter.allowedMethods())
```

- [ ] **Step 6: Rebuild backend**

```bash
cd /Users/dsphere0037/Desktop/AiArticle/backend && npm run build
```

Expected: No TypeScript errors.

- [ ] **Step 7: Commit**

```bash
git add backend/src/models/PlatformAccount.ts backend/src/models/index.ts backend/src/models/PublishLog.ts backend/src/routes/accounts.ts backend/src/index.ts
git commit -m "feat: add PlatformAccount model and accounts CRUD API"
```

---

## Task 4: Electron Main — Backend Process Manager

**Files:**
- Create: `electron/main/backend-process.ts`
- Modify: `electron/main/index.ts`

- [ ] **Step 1: Create backend-process.ts**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/backend-process.ts`:

```typescript
import { fork, ChildProcess } from 'child_process'
import path from 'path'
import { app } from 'electron'

export class BackendProcess {
  private process: ChildProcess | null = null
  private port: number | null = null
  private retries = 0
  private maxRetries = 3

  start(): Promise<number> {
    return new Promise((resolve, reject) => {
      const backendPath = app.isPackaged
        ? path.join(process.resourcesPath, 'backend', 'index.js')
        : path.join(__dirname, '../../backend/dist/index.js')

      this.process = fork(backendPath, [], {
        env: { ...process.env },
        silent: true,
      })

      if (!this.process) {
        reject(new Error('Failed to fork backend process'))
        return
      }

      this.process.on('message', (msg: any) => {
        if (msg.type === 'PORT') {
          this.port = msg.port
          this.retries = 0
          resolve(this.port)
        }
      })

      this.process.on('error', (err) => {
        console.error('[Backend] process error:', err)
        this.handleRestart(resolve, reject)
      })

      this.process.on('exit', (code) => {
        if (code !== 0 && this.retries < this.maxRetries) {
          console.warn(`[Backend] exited with code ${code}, restarting...`)
          this.retries++
          this.start().then(resolve).catch(reject)
        }
      })

      if (this.process.stdout) {
        this.process.stdout.on('data', (data) => {
          console.log(`[Backend stdout]: ${data}`)
        })
      }
      if (this.process.stderr) {
        this.process.stderr.on('data', (data) => {
          console.error(`[Backend stderr]: ${data}`)
        })
      }
    })
  }

  private handleRestart(resolve: (port: number) => void, reject: (err: Error) => void) {
    if (this.retries < this.maxRetries) {
      this.retries++
      setTimeout(() => this.start().then(resolve).catch(reject), 2000)
    } else {
      reject(new Error(`Backend failed after ${this.maxRetries} retries`))
    }
  }

  getPort(): number | null {
    return this.port
  }

  stop(): void {
    if (this.process) {
      this.process.kill('SIGTERM')
      this.process = null
    }
  }
}
```

- [ ] **Step 2: Integrate BackendProcess into main/index.ts**

Replace `/Users/dsphere0037/Desktop/AiArticle/electron/main/index.ts`:

```typescript
import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import { BackendProcess } from './backend-process'

let mainWindow: BrowserWindow | null = null
const backend = new BackendProcess()

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    title: 'AiArticle',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  })

  if (!app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }
}

async function start() {
  try {
    const port = await backend.start()
    console.log(`[Main] Backend started on port ${port}`)

    // Expose port to renderer via IPC
    ipcMain.handle('backend:getPort', () => port)
  } catch (err) {
    console.error('[Main] Failed to start backend:', err)
  }

  createWindow()
}

app.whenReady().then(start)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', () => {
  backend.stop()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
```

- [ ] **Step 3: Verify backend starts with Electron**

```bash
cd /Users/dsphere0037/Desktop/AiArticle
npm run build:backend    # ensure backend is compiled
npm run dev              # start electron-vite dev
```

Expected: Electron window opens. Check console for `[Backend]` startup messages. Backend should log port number.

- [ ] **Step 4: Commit**

```bash
git add electron/main/backend-process.ts electron/main/index.ts
git commit -m "feat: add backend process manager with auto-restart"
```

---

## Task 5: Electron Main — Auth Manager

**Files:**
- Create: `electron/main/auth-manager.ts`
- Create: `electron/main/adapters/index.ts`
- Create: `electron/main/adapters/weixin.ts`
- Create: `electron/main/adapters/zhihu.ts`
- Create: `electron/main/adapters/csdn.ts`
- Create: `electron/main/adapters/juejin.ts`
- Create: `electron/main/adapters/segmentfault.ts`

- [ ] **Step 1: Create adapters/index.ts (registry)**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/adapters/index.ts`:

```typescript
import type { PlatformAdapter } from './types'
import { weixinAdapter } from './weixin'
import { zhihuAdapter } from './zhihu'
import { csdnAdapter } from './csdn'
import { juejinAdapter } from './juejin'
import { segmentfaultAdapter } from './segmentfault'

export const adapters: Record<string, PlatformAdapter> = {
  weixin: weixinAdapter,
  zhihu: zhihuAdapter,
  csdn: csdnAdapter,
  juejin: juejinAdapter,
  segmentfault: segmentfaultAdapter,
}

export function getAdapter(platformId: string): PlatformAdapter | undefined {
  return adapters[platformId]
}

export const platformNames: Record<string, string> = {
  weixin: '微信公众号',
  zhihu: '知乎',
  csdn: 'CSDN',
  juejin: '掘金',
  segmentfault: 'SegmentFault',
}
```

- [ ] **Step 2: Create weixin adapter**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/adapters/weixin.ts`:

```typescript
import type { PlatformAdapter, AuthResult, PublishResult } from './types'
import type { Session } from 'electron'

export const weixinAdapter: PlatformAdapter = {
  platformId: 'weixin',
  platformName: '微信公众号',
  homepage: 'https://mp.weixin.qq.com/',

  async checkAuth(session: Session): Promise<AuthResult> {
    try {
      const resp = await session.fetch(
        'https://mp.weixin.qq.com/cgi-bin/appmsg?action=list_ex&begin=0&count=1&type=1&fakeid=1',
        { credentials: 'include' }
      )
      if (resp.ok) {
        const data = await resp.json()
        if (data.base_resp?.ret === 0) {
          return { success: true, accountName: '微信公众号账号' }
        }
      }
      return { success: false, error: '未登录或会话已过期' }
    } catch {
      return { success: false, error: '无法连接到微信公众号' }
    }
  },

  async publish(session: Session, title: string, content: string): Promise<PublishResult> {
    try {
      const resp = await session.fetch(
        'https://mp.weixin.qq.com/cgi-bin/appmsg?action=checkall&random=' + Math.random(),
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content, appmsgid: '', idx: 1 }),
        }
      )
      if (resp.ok) return { success: true, url: 'https://mp.weixin.qq.com/' }
      return { success: false, error: `发布失败: HTTP ${resp.status}` }
    } catch (e: any) {
      return { success: false, error: e.message || '发布请求失败' }
    }
  },

  async uploadImage(_session: Session, imageUrl: string): Promise<string> {
    return imageUrl
  },
}
```

- [ ] **Step 3: Create zhihu adapter**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/adapters/zhihu.ts`:

```typescript
import type { PlatformAdapter, AuthResult, PublishResult } from './types'
import type { Session } from 'electron'

export const zhihuAdapter: PlatformAdapter = {
  platformId: 'zhihu',
  platformName: '知乎',
  homepage: 'https://www.zhihu.com/',

  async checkAuth(session: Session): Promise<AuthResult> {
    try {
      const resp = await session.fetch('https://www.zhihu.com/api/v4/me', { credentials: 'include' })
      if (resp.ok) {
        const data = await resp.json()
        return { success: true, accountName: data.name || '知乎用户' }
      }
      return { success: false, error: '未登录知乎' }
    } catch {
      return { success: false, error: '无法连接到知乎' }
    }
  },

  async publish(session: Session, title: string, content: string): Promise<PublishResult> {
    try {
      const resp = await session.fetch('https://zhuanlan.zhihu.com/api/drafts', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, type: 'draft' }),
      })
      if (resp.ok) {
        const data = await resp.json() as any
        return { success: true, url: data.url || 'https://zhuanlan.zhihu.com/' }
      }
      return { success: false, error: `保存草稿失败: HTTP ${resp.status}` }
    } catch (e: any) {
      return { success: false, error: e.message || '发布请求失败' }
    }
  },

  async uploadImage(_session: Session, imageUrl: string): Promise<string> {
    return imageUrl
  },
}
```

- [ ] **Step 4: Create csdn adapter**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/adapters/csdn.ts`:

```typescript
import type { PlatformAdapter, AuthResult, PublishResult } from './types'
import type { Session } from 'electron'

export const csdnAdapter: PlatformAdapter = {
  platformId: 'csdn',
  platformName: 'CSDN',
  homepage: 'https://www.csdn.net/',

  async checkAuth(session: Session): Promise<AuthResult> {
    try {
      const resp = await session.fetch('https://bizapi.csdn.net/user/info', { credentials: 'include' })
      if (resp.ok) {
        const data = await resp.json()
        if (data.code === 200) {
          return { success: true, accountName: data.data?.username || 'CSDN 用户' }
        }
      }
      return { success: false, error: '未登录 CSDN' }
    } catch {
      return { success: false, error: '无法连接到 CSDN' }
    }
  },

  async publish(session: Session, title: string, content: string): Promise<PublishResult> {
    try {
      const resp = await session.fetch('https://editor.csdn.net/md?not_checkout=1&articleId=', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, markdowncontent: content, tags: '' }),
      })
      if (resp.ok) return { success: true, url: 'https://blog.csdn.net/' }
      return { success: false, error: `保存失败: HTTP ${resp.status}` }
    } catch (e: any) {
      return { success: false, error: e.message || '发布请求失败' }
    }
  },

  async uploadImage(session: Session, imageUrl: string): Promise<string> {
    try {
      const resp = await session.fetch(imageUrl)
      const buffer = await resp.arrayBuffer()
      const formData = new FormData()
      formData.append('file', new Blob([buffer]), 'image.png')
      const uploadResp = await session.fetch('https://imgservice.csdn.net/v2/image/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })
      if (uploadResp.ok) {
        const data = await uploadResp.json() as any
        return data.data?.url || imageUrl
      }
      return imageUrl
    } catch {
      return imageUrl
    }
  },
}
```

- [ ] **Step 5: Create juejin adapter**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/adapters/juejin.ts`:

```typescript
import type { PlatformAdapter, AuthResult, PublishResult } from './types'
import type { Session } from 'electron'

export const juejinAdapter: PlatformAdapter = {
  platformId: 'juejin',
  platformName: '掘金',
  homepage: 'https://juejin.cn/',

  async checkAuth(session: Session): Promise<AuthResult> {
    try {
      const resp = await session.fetch('https://api.juejin.cn/user_api/v1/user/get', { credentials: 'include' })
      if (resp.ok) {
        const data = await resp.json()
        if (data.err_no === 0) {
          return { success: true, accountName: data.data?.user_name || '掘金用户' }
        }
      }
      return { success: false, error: '未登录掘金' }
    } catch {
      return { success: false, error: '无法连接到掘金' }
    }
  },

  async publish(session: Session, title: string, content: string): Promise<PublishResult> {
    try {
      const resp = await session.fetch('https://api.juejin.cn/content_api/v1/article_draft/create', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, mark_content: content, tag_ids: [], category_id: '1' }),
      })
      if (resp.ok) return { success: true, url: 'https://juejin.cn/' }
      return { success: false, error: `保存草稿失败: HTTP ${resp.status}` }
    } catch (e: any) {
      return { success: false, error: e.message || '发布请求失败' }
    }
  },

  async uploadImage(_session: Session, imageUrl: string): Promise<string> {
    return imageUrl
  },
}
```

- [ ] **Step 6: Create segmentfault adapter**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/adapters/segmentfault.ts`:

```typescript
import type { PlatformAdapter, AuthResult, PublishResult } from './types'
import type { Session } from 'electron'

export const segmentfaultAdapter: PlatformAdapter = {
  platformId: 'segmentfault',
  platformName: 'SegmentFault',
  homepage: 'https://segmentfault.com/',

  async checkAuth(session: Session): Promise<AuthResult> {
    try {
      const resp = await session.fetch('https://segmentfault.com/gateway/user/info', { credentials: 'include' })
      if (resp.ok) {
        const data = await resp.json()
        if (data.code === 0) {
          return { success: true, accountName: data.data?.username || 'SF 用户' }
        }
      }
      return { success: false, error: '未登录 SegmentFault' }
    } catch {
      return { success: false, error: '无法连接到 SegmentFault' }
    }
  },

  async publish(session: Session, title: string, content: string): Promise<PublishResult> {
    try {
      const resp = await session.fetch('https://segmentfault.com/gateway/article/draft/save', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, tags: '' }),
      })
      if (resp.ok) return { success: true, url: 'https://segmentfault.com/' }
      return { success: false, error: `保存草稿失败: HTTP ${resp.status}` }
    } catch (e: any) {
      return { success: false, error: e.message || '发布请求失败' }
    }
  },

  async uploadImage(_session: Session, imageUrl: string): Promise<string> {
    return imageUrl
  },
}
```

- [ ] **Step 7: Commit**

```bash
git add electron/main/adapters/
git commit -m "feat: migrate 6 platform adapters from Chrome extension to Electron"
```

- [ ] **Step 8: Create auth-manager.ts**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/auth-manager.ts`:

```typescript
import { BrowserWindow, session as electronSession, Session } from 'electron'
import { getAdapter } from './adapters'
import { registerHeaderRules } from './header-rules'

interface PlatformAccount {
  id: number
  platform_id: number
  label: string
  account_name: string | null
  session_key: string
  auth_status: 'unauthenticated' | 'authenticated' | 'expired'
}

interface AuthState {
  accountId: number
  status: 'unauthenticated' | 'authenticating' | 'authenticated' | 'expired'
  accountName?: string
}

const LOGIN_TIMEOUT_MS = 15 * 60 * 1000
const sessions = new Map<number, Session>()
const loginWindows = new Map<number, BrowserWindow>()
const authStates = new Map<number, AuthState>()
const loginMutex = new Set<number>()

let backendPort: number | null = null

function apiUrl(path: string): string {
  return `http://localhost:${backendPort}/api${path}`
}

async function fetchJson(path: string, init?: RequestInit) {
  const resp = await fetch(apiUrl(path), {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  const data = await resp.json() as any
  return data
}

export class AuthManager {
  setPort(port: number) {
    backendPort = port
  }

  async getOrCreateSession(accountId: number): Promise<Session> {
    let s = sessions.get(accountId)
    if (!s) {
      const data = await fetchJson(`/accounts/${accountId}`)
      const account = data?.data
      s = electronSession.fromPartition(`persist:acc_${accountId}`)
      if (account) {
        registerHeaderRules(s, account.platform_id)
      }
      sessions.set(accountId, s)
    }
    return s
  }

  async check(accountId: number): Promise<AuthState> {
    try {
      const data = await fetchJson(`/accounts/${accountId}`)
      const account = data?.data as PlatformAccount | undefined
      if (!account) {
        return { accountId, status: 'unauthenticated' }
      }
      const s = await this.getOrCreateSession(accountId)
      const adapter = getAdapter(getPlatformIdFromAccount(account))
      if (!adapter) {
        return { accountId, status: 'unauthenticated' }
      }
      const result = await adapter.checkAuth(s)
      const state: AuthState = {
        accountId,
        status: result.success ? 'authenticated' : 'unauthenticated',
        accountName: result.accountName,
      }
      authStates.set(accountId, state)
      return state
    } catch {
      return { accountId, status: 'unauthenticated' }
    }
  }

  async getAll(): Promise<AuthState[]> {
    const data = await fetchJson('/accounts')
    const accounts = data?.data as PlatformAccount[]
    if (!accounts?.length) return []
    const results = await Promise.all(accounts.map((a) => this.check(a.id)))
    return results
  }

  async openLogin(accountId: number): Promise<AuthState> {
    if (loginMutex.has(accountId)) {
      return authStates.get(accountId) || { accountId, status: 'authenticating' }
    }
    loginMutex.add(accountId)

    const data = await fetchJson(`/accounts/${accountId}`)
    const account = data?.data as PlatformAccount
    if (!account) {
      loginMutex.delete(accountId)
      return { accountId, status: 'unauthenticated' }
    }

    authStates.set(accountId, { accountId, status: 'authenticating' })

    const adapter = getAdapter(getPlatformIdFromAccount(account))

    return new Promise(async (resolve) => {
      const s = await this.getOrCreateSession(accountId)
      const win = new BrowserWindow({
        width: 750,
        height: 600,
        resizable: false,
        title: `登录 ${adapter?.platformName || '平台'}`,
        webPreferences: {
          session: s,
          nodeIntegration: false,
          contextIsolation: true,
        },
      })

      if (!adapter) {
        win.close()
        loginMutex.delete(accountId)
        resolve({ accountId, status: 'unauthenticated' })
        return
      }

      loginWindows.set(accountId, win)

      const timeout = setTimeout(() => {
        win.close()
      }, LOGIN_TIMEOUT_MS)

      win.loadURL(adapter.homepage)

      win.on('closed', () => {
        clearTimeout(timeout)
        loginWindows.delete(accountId)
        loginMutex.delete(accountId)
        this.check(accountId).then((state) => {
          resolve(state)
        })
      })
    })
  }

  async logout(accountId: number): Promise<void> {
    const s = sessions.get(accountId)
    if (s) {
      await s.clearStorageData({
        storages: ['cookies', 'localstorage', 'cachestorage'],
      })
      sessions.delete(accountId)
    }
    authStates.delete(accountId)
  }
}

// Helper: infer platform ID from account object
function getPlatformIdFromAccount(account: PlatformAccount): string {
  const platformMap: Record<number, string> = {
    1: 'weixin',
    2: 'zhihu',
    3: 'csdn',
    4: 'juejin',
    5: 'segmentfault',
  }
  // Fallback: try to resolve by platform_id value
  return platformMap[account.platform_id] || ''
}
```

- [ ] **Step 9: Commit**

```bash
git add electron/main/auth-manager.ts
git commit -m "feat: add multi-account auth manager with BrowserWindow login"
```

---

## Task 6: Electron Main — Header Rules

**Files:**
- Create: `electron/main/header-rules.ts`

- [ ] **Step 1: Create header-rules.ts**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/header-rules.ts`:

```typescript
import { Session } from 'electron'

interface HeaderRule {
  urlFilter: string
  origin: string
  referer: string
}

const platformRules: Record<number, HeaderRule[]> = {
  // WeChat platform_id = 1
  1: [
    { urlFilter: '*://mp.weixin.qq.com/cgi-bin/*', origin: 'https://mp.weixin.qq.com', referer: 'https://mp.weixin.qq.com/' },
  ],
  // Zhihu platform_id = 2
  2: [
    { urlFilter: '*://zhuanlan.zhihu.com/api/*', origin: 'https://zhuanlan.zhihu.com', referer: 'https://zhuanlan.zhihu.com/' },
  ],
  // CSDN platform_id = 3
  3: [
    { urlFilter: '*://bizapi.csdn.net/*', origin: 'https://editor.csdn.net', referer: 'https://editor.csdn.net/' },
    { urlFilter: '*://editor.csdn.net/*', origin: 'https://editor.csdn.net', referer: 'https://editor.csdn.net/' },
    { urlFilter: '*://imgservice.csdn.net/*', origin: 'https://editor.csdn.net', referer: 'https://editor.csdn.net/' },
  ],
  // Juejin platform_id = 4
  4: [
    { urlFilter: '*://api.juejin.cn/*', origin: 'https://juejin.cn', referer: 'https://juejin.cn/' },
  ],
  // Segentfault platform_id = 5
  5: [
    { urlFilter: '*://segmentfault.com/gateway/*', origin: 'https://segmentfault.com', referer: 'https://segmentfault.com/' },
  ],
}

function matchUrl(url: string, filter: string): boolean {
  const regex = new RegExp('^' + filter.replace(/\*/g, '.*') + '$')
  return regex.test(url)
}

export function registerHeaderRules(session: Session, platformId: number) {
  const rules = platformRules[platformId]
  if (!rules) return

  session.webRequest.onBeforeSendHeaders((details, callback) => {
    for (const rule of rules) {
      if (matchUrl(details.url, rule.urlFilter)) {
        details.requestHeaders['Origin'] = rule.origin
        details.requestHeaders['Referer'] = rule.referer
        break
      }
    }
    callback({ requestHeaders: details.requestHeaders })
  })
}
```

- [ ] **Step 2: Commit**

```bash
git add electron/main/header-rules.ts
git commit -m "feat: add header rules for platform API request Origin/Referer injection"
```

---

## Task 7: Electron Main — Publish Engine

**Files:**
- Create: `electron/main/publish-engine.ts`

- [ ] **Step 1: Create publish-engine.ts**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/publish-engine.ts`:

```typescript
import { BrowserWindow } from 'electron'
import { getAdapter } from './adapters'
import { AuthManager } from './auth-manager'
import type { PublishResult } from './adapters/types'

let backendPort: number | null = null

export class PublishEngine {
  private authManager: AuthManager
  private mainWindow: BrowserWindow | null

  constructor(authManager: AuthManager, mainWindow: BrowserWindow | null) {
    this.authManager = authManager
    this.mainWindow = mainWindow
  }

  setPort(port: number) {
    backendPort = port
  }

  private apiUrl(path: string): string {
    return `http://localhost:${backendPort}/api${path}`
  }

  async publish(accountId: number, title: string, content: string): Promise<PublishResult> {
    // Get account info from backend
    const resp = await fetch(
      this.apiUrl(`/accounts/${accountId}`),
      { headers: { 'Content-Type': 'application/json' } }
    )
    const data = await resp.json() as any
    const account = data?.data

    if (!account) {
      return { success: false, error: '账号不存在' }
    }

    const adapter = getAdapter('weixin') // Resolve from account.platform_id
    // We need to resolve platformId from account's platform relationship
    const platformResp = await fetch(
      this.apiUrl(`/platforms/${account.platform_id}`),
      { headers: { 'Content-Type': 'application/json' } }
    )
    const platformData = await platformResp.json() as any
    const platform = platformData?.data
    const actualAdapter = platform ? getAdapter(platform.type) : null

    if (!actualAdapter) {
      return { success: false, error: '平台适配器不存在' }
    }

    const session = await this.authManager.getOrCreateSession(accountId)
    const result = await actualAdapter.publish(session, title, content)

    // Notify frontend via IPC
    if (this.mainWindow) {
      this.mainWindow.webContents.send('platform:publish-progress', {
        accountId,
        platformId: account.platform_id,
        status: result.success ? 'success' : 'failed',
        message: result.error,
        url: result.url,
      })
    }

    // Log publish result to backend
    await fetch(this.apiUrl('/publish'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        account_id: accountId,
        platform_id: account.platform_id,
        status: result.success ? 'success' : 'failed',
        platform_url: result.url,
        error_message: result.error,
      }),
    })

    return result
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add electron/main/publish-engine.ts
git commit -m "feat: add publish engine with platform adapter dispatch"
```

---

## Task 8: Electron Main — Wire IPC Handlers

**Files:**
- Modify: `electron/main/index.ts`

- [ ] **Step 1: Replace main/index.ts with full IPC wiring**

Replace `/Users/dsphere0037/Desktop/AiArticle/electron/main/index.ts`:

```typescript
import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import { BackendProcess } from './backend-process'
import { AuthManager } from './auth-manager'
import { PublishEngine } from './publish-engine'
import { platformNames } from './adapters'

let mainWindow: BrowserWindow | null = null
const backend = new BackendProcess()
const authManager = new AuthManager()
const publishEngine = new PublishEngine(authManager, null)

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    title: 'AiArticle',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  })

  // Update publishEngine's mainWindow reference
  ;(publishEngine as any).mainWindow = mainWindow

  if (!app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }
}

function registerIPC() {
  ipcMain.handle('backend:getPort', () => backend.getPort())

  ipcMain.handle('platform:check-auth', async (_, accountId: number) => {
    return authManager.check(accountId)
  })

  ipcMain.handle('platform:get-all-auth', async () => {
    return authManager.getAll()
  })

  ipcMain.handle('platform:request-login', async (_, accountId: number) => {
    return authManager.openLogin(accountId)
  })

  ipcMain.handle('platform:logout', async (_, accountId: number) => {
    await authManager.logout(accountId)
  })

  ipcMain.handle('platform:publish', async (_, params: { accountId: number; title: string; content: string }) => {
    return publishEngine.publish(params.accountId, params.title, params.content)
  })

  // Platform account CRUD (pass through to backend)
  const apiUrl = () => `http://localhost:${backend.getPort()}/api`

  ipcMain.handle('platform:add-account', async (_, platformId: number, label: string) => {
    const resp = await fetch(`${apiUrl()}/accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform_id: platformId, label }),
    })
    return resp.json()
  })

  ipcMain.handle('platform:remove-account', async (_, accountId: number) => {
    const resp = await fetch(`${apiUrl()}/accounts/${accountId}`, { method: 'DELETE' })
    return resp.json()
  })

  ipcMain.handle('platform:get-accounts', async () => {
    const resp = await fetch(`${apiUrl()}/accounts`)
    return resp.json()
  })
}

async function start() {
  try {
    const port = await backend.start()
    console.log(`[Main] Backend started on port ${port}`)
    authManager.setPort(port)
    publishEngine.setPort(port)
  } catch (err) {
    console.error('[Main] Failed to start backend:', err)
  }

  registerIPC()
  createWindow()
}

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      mainWindow.show()
      mainWindow.focus()
    }
  })

  app.whenReady().then(start)
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', () => {
  backend.stop()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
```

- [ ] **Step 2: Add application menu**

Add to `main/index.ts`, import `Menu` and add after the `registerIPC()` call in `start()`:

```typescript
import { app, BrowserWindow, ipcMain, Menu } from 'electron'

// In start(), after registerIPC():
if (!app.isPackaged) {
  // Dev: full menu with DevTools
  const menu = Menu.buildFromTemplate([
    {
      label: 'AiArticle',
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo' }, { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' }, { role: 'copy' }, { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: '视图',
      submenu: [
        { role: 'reload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'resetZoom' },
      ],
    },
  ])
  Menu.setApplicationMenu(menu)
}
```

- [ ] **Step 3: Commit**

```bash
git add electron/main/index.ts
git commit -m "feat: wire all IPC handlers for auth, publish, and accounts"
```

---

## Task 9: Auto Updater

**Files:**
- Create: `electron/main/updater.ts`
- Modify: `electron/main/index.ts` (import and call setup)

- [ ] **Step 1: Create updater.ts**

Create `/Users/dsphere0037/Desktop/AiArticle/electron/main/updater.ts`:

```typescript
import { autoUpdater } from 'electron-updater'
import { BrowserWindow } from 'electron'

export function setupAutoUpdater(mainWindow: BrowserWindow) {
  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('update-available', (info) => {
    mainWindow.webContents.send('update:available', {
      version: info.version,
      releaseNotes: info.releaseNotes,
    })
  })

  autoUpdater.on('download-progress', (progress) => {
    mainWindow.webContents.send('update:progress', {
      percent: progress.percent,
    })
  })

  autoUpdater.on('update-downloaded', () => {
    mainWindow.webContents.send('update:downloaded')
  })

  autoUpdater.on('error', (err) => {
    console.error('[Updater] Error:', err)
  })

  // Check for updates after window is ready
  setTimeout(() => autoUpdater.checkForUpdatesAndNotify(), 5000)
}
```

- [ ] **Step 2: Integrate into main/index.ts**

In `electron/main/index.ts`, add import:

```typescript
import { setupAutoUpdater } from './updater'
```

After `createWindow()` in the `start()` function, add:

```typescript
if (mainWindow) {
  setupAutoUpdater(mainWindow)
}
```

And add IPC handlers:

```typescript
ipcMain.handle('update:start-download', () => autoUpdater.downloadUpdate())
ipcMain.handle('update:install', () => autoUpdater.quitAndInstall())
```

- [ ] **Step 3: Commit**

```bash
git add electron/main/updater.ts electron/main/index.ts
git commit -m "feat: add auto-update support via electron-updater"
```

---

## Task 10: Frontend — Remove Chrome Extension Detection

**Files:**
- Modify: `frontend/src/App.vue`
- Modify: `frontend/src/stores/app.ts`
- Delete: `frontend/src/components/layout/ExtensionBanner.vue`
- Modify: `frontend/src/components/layout/Sidebar.vue`
- Modify: `frontend/src/components/layout/NavBar.vue`
- Modify: `frontend/src/router/index.ts`

- [ ] **Step 1: Update app store — replace extension with electronReady**

In `/Users/dsphere0037/Desktop/AiArticle/frontend/src/stores/app.ts`:

- Remove `extensionInstalled` and `extensionChecking` refs (lines ~23-24)
- Remove `setExtensionInstalled` function (lines ~26-29)
- Add at the top of the setup function:

```typescript
const electronReady = ref(!!(window as any).aiarticle?.isElectron)
```

- In the return object, replace `extensionInstalled` and `extensionChecking` with `electronReady`

- [ ] **Step 2: Update App.vue — remove extension detection, simplify onMounted**

Read `/Users/dsphere0037/Desktop/AiArticle/frontend/src/App.vue`. Replace the `onMounted` block:

```typescript
// Original lines 9-19, replace with:
onMounted(() => {
  // Electron environment is detected in app store init
})
```

Remove the `message` event listener and `postMessage` ping. Remove `ExtensionBanner` import and usage from the template.

- [ ] **Step 3: Delete ExtensionBanner.vue**

```bash
rm /Users/dsphere0037/Desktop/AiArticle/frontend/src/components/layout/ExtensionBanner.vue
```

- [ ] **Step 4: Update Sidebar.vue**

In `/Users/dsphere0037/Desktop/AiArticle/frontend/src/components/layout/Sidebar.vue`:

Find the extension status indicator (lines ~114-116). Replace with:

```html
<span title="Electron 已连接">
  <Puzzle class="h-3 w-3 text-emerald-500" />
  <span class="h-1.5 w-1.5 rounded-full bg-emerald-500" />
</span>
```

- [ ] **Step 5: Update NavBar.vue**

In `/Users/dsphere0037/Desktop/AiArticle/frontend/src/components/layout/NavBar.vue`:

Find the extension status text (lines ~43-50). Replace with:

```html
<div class="flex items-center gap-1 text-sm text-emerald-600">
  <span class="h-2 w-2 rounded-full bg-emerald-500" />
  Electron
</div>
```

- [ ] **Step 6: Update router — hash history**

In `/Users/dsphere0037/Desktop/AiArticle/frontend/src/router/index.ts`:

```typescript
// Change:
import { createRouter, createWebHistory } from 'vue-router'

// To:
import { createRouter, createWebHashHistory } from 'vue-router'

// Change:
history: createWebHistory(),

// To:
history: createWebHashHistory(),
```

- [ ] **Step 7: Verify UI renders in Electron**

```bash
npm run dev
```

Expected: Electron window opens. Sidebar shows green dot. NavBar shows "Electron". No extension banner. ExtensionBanner.vue no longer referenced.

- [ ] **Step 8: Commit**

```bash
git add frontend/
git commit -m "feat: replace Chrome extension detection with Electron env detection"
```

---

## Task 11: Frontend — Platform Manage Page Updates

**Files:**
- Modify: `frontend/src/views/PlatformManage.vue`

- [ ] **Step 1: Replace postMessage calls with window.aiarticle**

Search for all `window.postMessage` calls in PlatformManage.vue and replace:

For `CHECK_AUTH`:
```typescript
// Before:
window.postMessage({ type: 'CHECK_AUTH', payload: { platformId } }, '*')

// After (Electron):
if (window.aiarticle?.isElectron) {
  const result = await window.aiarticle.checkAuth(accountId)
  // result = { accountId, status, accountName }
}
```

For `GET_ALL_AUTH_STATUS`:
```typescript
// Before:
window.postMessage({ type: 'GET_ALL_AUTH_STATUS' }, '*')

// After:
if (window.aiarticle?.isElectron) {
  const statuses = await window.aiarticle.getAllAuthStatus()
}
```

For `PUBLISH_ARTICLE`:
```typescript
// Before:
window.postMessage({ type: 'PUBLISH_ARTICLE', payload: { title, content, platformIds } }, '*')

// After:
if (window.aiarticle?.isElectron) {
  await window.aiarticle.publish({ accountId, title, content })
}
```

Remove all `window.addEventListener('message', ...)` listeners since Electron uses IPC instead.

- [ ] **Step 2: Add account management UI**

Add sections for:
- Listing accounts per platform (from `GET /api/accounts`)
- "添加账号" button calling `window.aiarticle.addAccount(platformId, label)`
- "登录" button calling `window.aiarticle.requestLogin(accountId)`
- "登出" button calling `window.aiarticle.logout(accountId)`
- Status display: auth_status with green/amber/gray dots

- [ ] **Step 3: Commit**

```bash
git add frontend/src/views/PlatformManage.vue
git commit -m "feat: replace postMessage with IPC calls in PlatformManage"
```

---

## Task 12: Frontend — Responsive Layout

**Files:**
- Modify: `frontend/src/components/layout/Sidebar.vue`
- Modify: `frontend/src/views/ArticleList.vue`
- Modify: `frontend/src/views/Dashboard.vue`
- Modify: `frontend/src/views/HotTopics.vue`
- Modify: `frontend/src/views/ImageGallery.vue`
- Modify: `frontend/src/views/WriteWizard.vue`

- [ ] **Step 1: Sidebar — add bottom TabBar for sm screens**

In `Sidebar.vue`, add responsive classes:

```html
<!-- Add lg: prefix to current layout, add sm:hidden/lg:hidden for dual layout -->
<aside class="
  lg:relative lg:flex lg:flex-col lg:w-[220px] lg:h-full lg:border-r lg:border-divider
  fixed bottom-0 left-0 right-0 z-50
  sm:flex-row sm:items-center sm:justify-around sm:h-14
  lg:flex-col lg:h-full
  bg-card
">
  <!-- Desktop nav items: visible on lg+ -->
  <nav class="hidden lg:flex lg:flex-col ...">
    <!-- current nav items -->
  </nav>

  <!-- Mobile TabBar: visible below lg -->
  <nav class="lg:hidden flex items-center justify-around w-full h-full">
    <!-- 4-5 key nav icons: home, hot, write, articles, settings -->
  </nav>
</aside>
```

- [ ] **Step 2: Dashboard — responsive grid**

```html
<!-- From grid-cols-4 to responsive -->
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
  <!-- stat cards -->
</div>
```

- [ ] **Step 3: ArticleList — table → card list**

```html
<!-- Desktop table (lg+) -->
<table class="hidden lg:table w-full">
  <!-- existing table -->
</table>

<!-- Mobile card list (<lg) -->
<div class="lg:hidden space-y-3">
  <div v-for="article in articles" class="card p-4">
    <h3>{{ article.title }}</h3>
    <div class="flex gap-2 mt-2 text-hint text-sm">
      <span>{{ article.status }}</span>
      <span>{{ article.platform }}</span>
    </div>
  </div>
</div>
```

- [ ] **Step 4: HotTopics — responsive grid**

```html
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
```

- [ ] **Step 5: ImageGallery — responsive grid**

```html
<div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
```

- [ ] **Step 6: WriteWizard — stack on small**

```html
<!-- Sidebar column -->
<div class="lg:w-[220px] w-full ...">
<!-- Content column -->
<div class="flex-1 w-full ...">
```

- [ ] **Step 7: Commit**

```bash
git add frontend/src/components/layout/Sidebar.vue frontend/src/views/
git commit -m "feat: add responsive layout — bottom TabBar, card list, adaptive grids"
```

---

## Task 13: Frontend — Font Localization

**Files:**
- Modify: `frontend/index.html`
- Modify: `frontend/src/style.css`
- Create: `frontend/src/assets/fonts/`

- [ ] **Step 1: Download Noto fonts**

```bash
mkdir -p /Users/dsphere0037/Desktop/AiArticle/frontend/src/assets/fonts

# Download Noto Sans SC woff2 files via npm
cd /Users/dsphere0037/Desktop/AiArticle/frontend
npm install --save @fontsource/noto-sans-sc @fontsource/noto-serif-sc
```

- [ ] **Step 2: Add @font-face in style.css**

At the top of `/Users/dsphere0037/Desktop/AiArticle/frontend/src/style.css`, before the `@import "tailwindcss"` line, add:

```css
@import '@fontsource/noto-sans-sc/400.css';
@import '@fontsource/noto-sans-sc/500.css';
@import '@fontsource/noto-sans-sc/700.css';
@import '@fontsource/noto-serif-sc/700.css';
```

- [ ] **Step 3: Remove Google Fonts from index.html**

In `/Users/dsphere0037/Desktop/AiArticle/frontend/index.html`, remove the Google Fonts `<link>` tags.

- [ ] **Step 4: Commit**

```bash
git add frontend/index.html frontend/src/style.css frontend/package.json
git commit -m "feat: bundle Noto fonts locally for offline Electron use"
```

---

## Task 14: electron-builder Configuration

**Files:**
- Modify: `package.json` (root, add build config)

- [ ] **Step 1: Add electron-builder config to root package.json**

Add to root `package.json`:

```json
"main": "dist/main/index.js",
"build": {
  "appId": "com.aiarticle.app",
  "productName": "AiArticle",
  "directories": {
    "output": "release"
  },
  "files": [
    "dist/**/*",
    "node_modules/**/*"
  ],
  "mac": {
    "target": ["dmg", "zip"],
    "category": "public.app-category.productivity",
    "icon": "icons/icon.icns"
  },
  "win": {
    "target": ["nsis"],
    "icon": "icons/icon.ico"
  },
  "linux": {
    "target": ["AppImage", "deb"],
    "icon": "icons/icon.png"
  },
  "extraResources": [
    {
      "from": "backend/dist",
      "to": "backend"
    }
  ],
  "publish": {
    "provider": "github",
    "owner": "YOUR_GITHUB_USERNAME",
    "repo": "AiArticle"
  }
}
```

- [ ] **Step 2: Create app icons directory**

```bash
mkdir -p /Users/dsphere0037/Desktop/AiArticle/icons
# Place icon files: icon.icns (macOS), icon.ico (Windows), icon.png (Linux)
```

- [ ] **Step 3: Commit**

```bash
git add package.json icons/
git commit -m "chore: add electron-builder config and app icons"
```

---

## Task 15: Delete Chrome Extension

- [ ] **Step 1: Remove chrome-extension directory**

```bash
rm -rf /Users/dsphere0037/Desktop/AiArticle/chrome-extension
```

- [ ] **Step 2: Remove chrome-extension from .gitignore if listed**

```bash
git add -A && git status
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "chore: remove Chrome extension directory"
```

---

## Task 16: Cleanup — Remove old dev scripts referencing extension

**Files:**
- Modify: `package.json` (root)

- [ ] **Step 1: Update root package.json**

Remove any scripts referencing the Chrome extension. Ensure root package.json has:

```json
{
  "scripts": {
    "dev": "electron-vite dev",
    "build": "electron-vite build",
    "build:backend": "cd backend && npm run build",
    "package:mac": "npm run build:backend && electron-vite build && electron-builder --mac",
    "package:win": "npm run build:backend && electron-vite build && electron-builder --win",
    "package:linux": "npm run build:backend && electron-vite build && electron-builder --linux"
  }
}
```

- [ ] **Step 2: Remove old start.sh if it references chrome-extension**

Check and clean up `start.sh`.

- [ ] **Step 3: Commit**

```bash
git add package.json
git commit -m "chore: clean up scripts, remove extension references"
```

---

## Task 17: Verify Full Build

- [ ] **Step 1: Rebuild backend**

```bash
cd /Users/dsphere0037/Desktop/AiArticle/backend && npm run build
```

Expected: No TypeScript errors.

- [ ] **Step 2: Build Electron**

```bash
cd /Users/dsphere0037/Desktop/AiArticle
npm run build
```

Expected: `dist/main/`, `dist/preload/`, `dist/renderer/` directories created.

- [ ] **Step 3: Package for macOS**

```bash
npm run package:mac
```

Expected: `.dmg` file created in `release/` directory.

- [ ] **Step 4: Launch packaged app and test**

```bash
open release/mac-arm64/AiArticle.app
```

Verify:
- App window opens
- Backend starts (check log)
- No white screen
- Navigate to all pages
- No missing styles
- Theme switching works
- Dark mode works

- [ ] **Step 5: Commit if any fixes needed**

```bash
git add -A
git commit -m "fix: final build adjustments"
```

---

## Task 18: Data Migration — MySQL to SQLite (if needed)

**Files:**
- Create: `backend/src/config/migrate-mysql-to-sqlite.ts`

- [ ] **Step 1: Create migration script**

Create `/Users/dsphere0037/Desktop/AiArticle/backend/src/config/migrate-mysql-to-sqlite.ts`:

```typescript
// Standalone migration script: reads from MySQL, writes to SQLite
// Run: npx tsx src/config/migrate-mysql-to-sqlite.ts
```

This script:
1. Connects to MySQL using old env vars
2. Reads all tables
3. Writes to SQLite database
4. Reports stats

(Non-critical, implement only if existing MySQL users need migration.)

- [ ] **Step 2: Commit**

```bash
git add backend/src/config/migrate-mysql-to-sqlite.ts
git commit -m "feat: add MySQL to SQLite migration script"
```

---

## Implementation Order Summary

```
Task 1:  Project Foundation          ← Must start here
Task 2:  Backend SQLite Migration    ← Dependency for Task 3
Task 3:  Backend PlatformAccount     ← Dependency for Task 4,8
Task 4:  Backend Process Manager     ← Dependency for Task 8
Task 5:  Auth Manager + Adapters      ← Can run parallel with Task 2-4
Task 6:  Header Rules                ← After Task 5
Task 7:  Publish Engine              ← After Task 5-6
Task 8:  IPC Handlers                ← After Task 4,5,6,7
Task 9:  Auto Updater                ← After Task 8
Task 10: Frontend Extension Removal  ← Can run parallel with Task 2-8
Task 11: Platform Manage Page        ← After Task 10
Task 12: Responsive Layout           ← After Task 10
Task 13: Font Localization           ← After Task 10
Task 14: electron-builder Config     ← After Task 1
Task 15: Delete Chrome Extension     ← Anytime
Task 16: Cleanup                     ← Anytime
Task 17: Verify Build                ← After all tasks
Task 18: Data Migration              ← Optional, after all tasks
```
