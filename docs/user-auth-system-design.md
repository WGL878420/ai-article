# AiArticle 用户注册登录 & 个人主页 技术方案 v2.0

> 状态: **已确认** | 待开发

---

## 1. 设计决策

| 决策 | 结论 |
|------|------|
| 系统定位 | 纯本地多用户系统，数据隔离，无角色权限分级 |
| 数据隔离 | 所有用户可操作的表完全隔离（每表加 `user_id`） |
| 注册方式 | 支持两种模式：开放注册 / 邀请码注册，打包时通过环境变量控制 |
| 头像 | 支持自定义上传 + 默认颜色首字母头像 |
| 首次启动 | 显示欢迎引导页 → 注册/登录 |
| 统计面板 | 全维度展示系统内所有相关数据 |

---

## 2. 数据模型

### 2.1 User 表（扩展现有 `users` 表）

```typescript
// 新增字段用 ★ 标记
{
  id:             INTEGER PK      // 已有
  email:          STRING(255) UNIQUE  // ★ 登录账号
  password_hash:  STRING(255)     // ★ bcrypt
  username:       STRING(50) UNIQUE   // ★ @用户名, 3-20字符
  nickname:       STRING(100)     // 已有, 显示名称
  avatar_url:     STRING(500)     // ★ 自定义头像路径
  avatar_color:   STRING(20)      // 已有, 默认头像颜色
  bio:            TEXT            // ★ 个人简介
  status:         STRING(20)      // ★ active / disabled
  last_login_at:  DATE            // ★
  license_id:     STRING(100)     // 已有, nullable
  created_at:     DATE            // 已有
  updated_at:     DATE            // 已有
}
```

**无角色字段** — 纯本地系统，所有用户平等，仅做数据隔离。

### 2.2 数据隔离范围

以下所有表新增 `user_id` 外键，全局查询按当前登录用户过滤：

```
articles             → +user_id
article_types        → +user_id
writing_styles       → +user_id
platform_accounts    → +user_id
publish_logs         → +user_id
models               → +user_id (AI模型配置)
image_models         → +user_id
image_styles         → +user_id
creative_models      → +user_id
generated_images     → +user_id
generated_lyrics     → +user_id
generated_music      → +user_id
wechat_accounts      → +user_id
skills               → +user_id
code_injections      → +user_id
code_pipelines       → +user_id
token_logs           → +user_id
carousel_images      → +user_id
hot_searches         → +user_id (用户收藏的热点)
```

**全局共享（不隔离）**：`platforms`（平台元数据定义）

### 2.3 邀请码表（邀请码模式时启用）

```typescript
// InviteCode 表
{
  id:           INTEGER PK
  code:         STRING(32) UNIQUE   // 邀请码
  used_by:      INTEGER             // 使用者 user_id, nullable
  used_at:      DATE                // 使用时间
  created_at:   DATE
  max_uses:     INTEGER             // 最大使用次数, 默认1
}
```

### 2.4 迁移策略

- Sequelize `sync({ alter: true })` 新增列（nullable）
- 迁移脚本：将现有数据关联到第一个注册的用户
- 后续 `user_id` 改为 NOT NULL

---

## 3. 认证流程

### 3.1 首次启动流程

```
App 启动
  │
  ├─ 有用户存在？
  │   ├─ 是 → localStorage 有 token? 
  │   │        ├─ 有效 → 直接进主页（自动登录）
  │   │        └─ 无效/无 → 登录页
  │   └─ 否 → 欢迎引导页 → 注册页
  │
  └─ 邀请码模式？
      ├─ 是 → 注册需填写有效邀请码
      └─ 否 → 直接注册
```

### 3.2 注册

```
POST /api/auth/register
Body: { email, username, nickname, password, invite_code? }

1. 邮箱格式 + 唯一性校验
2. 用户名格式 + 唯一性校验 (3-20字符, 字母数字下划线)
3. 密码 ≥ 6位
4. 邀请码模式: 验证 invite_code 有效性
5. bcrypt 哈希 (cost=10)
6. 写入 users 表 (status=active)
7. 有邀请码: 标记 invite_code 已使用
8. 返回 JWT + 用户信息 → 自动登录跳转首页
```

### 3.3 登录

```
POST /api/auth/login
Body: { account, password }    // account = email 或 username

1. 查找用户 (email 或 username)
2. bcrypt.compare 验证密码
3. 更新 last_login_at
4. status=disabled → 拒绝
5. 返回 JWT + 用户信息
```

### 3.4 JWT

```json
{
  "sub": 1,
  "iat": 1700000000,
  "exp": 1700086400,     // 7天过期
  "type": "access"
}
```

- 密钥存储在 `~/.aiarticle/jwt-secret`，首次启动自动生成
- 前端存 `localStorage`，axios 拦截器自动附加 `Authorization: Bearer <token>`
- 启动时若 token 有效且未过期 → 自动登录进主页

### 3.5 退出

- 清除 localStorage token
- 跳转登录页

---

## 4. 后端 API

### 4.1 新增 `backend/src/routes/auth.ts`

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/auth/register` | 注册 | 无 |
| POST | `/api/auth/login` | 登录 | 无 |
| GET | `/api/auth/profile` | 获取当前用户信息 | JWT |
| PUT | `/api/auth/profile` | 更新资料（昵称/头像/简介/用户名） | JWT |
| PUT | `/api/auth/password` | 修改密码（需旧密码） | JWT |
| POST | `/api/auth/avatar` | 上传头像（multipart） | JWT |
| GET | `/api/auth/stats` | 获取个人统计数据 | JWT |

### 4.2 新增 `backend/src/middleware/auth.ts`

```typescript
// JWT 验证中间件 — 应用到需要登录的接口
export async function authMiddleware(ctx, next) {
  const token = ctx.headers.authorization?.replace('Bearer ', '')
  if (!token) { ctx.status = 401; ctx.body = { code: 401, message: '请先登录' }; return }
  try {
    ctx.state.user = jwt.verify(token, JWT_SECRET)
    await next()
  } catch {
    ctx.status = 401; ctx.body = { code: 401, message: '登录已过期' }
  }
}
```

### 4.3 两阶段改造

| 阶段 | 范围 |
|------|------|
| **Phase 1**（本次） | auth 路由 + JWT 中间件 + profile 接口 + 核心表加 `user_id` + 前端登录/注册/欢迎页/个人主页/侧边栏改造 |
| **Phase 2**（后续） | 全部业务路由加认证中间件 → 数据按 `user_id` 过滤 |

### 4.4 邀请码模式控制

```bash
# 打包时通过环境变量控制
INVITE_MODE=true   # 邀请码模式 → 注册需要邀请码
INVITE_MODE=false  # 开放模式 → 直接注册（默认）
```

后端通过 `process.env.INVITE_MODE` 判断是否验证邀请码。

邀请码管理（开发阶段）：
- 提供脚本 `scripts/generate-invite-codes.ts` 批量生成邀请码
- 或在 License 管理页面的"开发模式"下提供邀请码生成 UI

---

## 5. 前端设计

### 5.1 新增路由

```typescript
// 空白布局（无侧边栏）
{ path: '/welcome',  name: 'welcome',  component: () => import('@/views/WelcomePage.vue') },
{ path: '/login',    name: 'login',    component: () => import('@/views/LoginPage.vue') },
{ path: '/register', name: 'register', component: () => import('@/views/RegisterPage.vue') },

// 主布局（有侧边栏）
{ path: '/profile',  name: 'profile',  component: () => import('@/views/ProfilePage.vue'), meta: { requiresAuth: true } },
{ path: '/profile/edit', name: 'profile-edit', component: () => import('@/views/ProfileEdit.vue'), meta: { requiresAuth: true } },
```

### 5.2 路由守卫

```typescript
router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  // 需要登录的页面 → 未登录跳转登录页
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return next({ name: 'login', query: { redirect: to.fullPath } })
  }

  // 已登录不能访问 welcome/login/register → 跳转首页
  if (auth.isLoggedIn && ['welcome', 'login', 'register'].includes(to.name as string)) {
    return next('/')
  }

  next()
})
```

### 5.3 页面设计

#### 5.3.1 欢迎引导页 `WelcomePage.vue`

```
┌───────────────────────────────────────────┐
│                                           │
│         ┌──────────────┐                  │
│         │  AiArticle   │  Logo + 名称     │
│         │  Logo / Icon │                  │
│         └──────────────┘                  │
│                                           │
│       AI 智能写作 · 多平台一键发布         │
│                                           │
│  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐     │
│  │ ✍️  │  │ 🤖  │  │ 📝  │  │ 🚀  │     │
│  │智能 │  │多模型│  │编辑器│  │一键  │     │
│  │写作 │  │支持  │  │     │  │发布  │     │
│  └─────┘  └─────┘  └─────┘  └─────┘     │
│                                           │
│     [ 创建账号 ]    [ 我已有一个账号 → ]  │
│                                           │
└───────────────────────────────────────────┘
```

- 4 个功能卡片：智能写作、多模型 AI 支持、Markdown 编辑器、一键多平台发布
- 底部两个入口：注册 / 登录
- 淡入动画 + 渐变背景

#### 5.3.2 登录页 `LoginPage.vue`

```
┌──────────────────────────────────────┐
│                                      │
│          AiArticle                   │
│          欢迎回来                    │
│                                      │
│   ┌──────────────────────────────┐   │
│   │  📧  邮箱或用户名            │   │
│   ├──────────────────────────────┤   │
│   │  🔒  密码                    │   │
│   ├──────────────────────────────┤   │
│   │  ☑ 记住我     忘记密码?     │   │
│   │                              │   │
│   │      [ 登  录 ]             │   │
│   └──────────────────────────────┘   │
│                                      │
│     还没有账号？ 立即注册 →         │
│                                      │
└──────────────────────────────────────┘
```

- 默认勾选"记住我"（token 存 localStorage）
- 登录失败 toast 提示
- 输入校验（空值提示）

#### 5.3.3 注册页 `RegisterPage.vue`

```
┌──────────────────────────────────────┐
│          AiArticle                   │
│          创建账号                    │
│                                      │
│   ┌──────────────────────────────┐   │
│   │  📧  邮箱 (用于登录)         │   │
│   │  👤  用户名 (@name)          │   │
│   │  ✏️  昵称 (显示名称)         │   │
│   │  🔒  密码 (至少6位)          │   │
│   │  🔒  确认密码               │   │
│   │  🎫  邀请码 (邀请码模式时)   │   │
│   │                              │   │
│   │      [ 注  册 ]             │   │
│   └──────────────────────────────┘   │
│                                      │
│     已有账号？ 立即登录 →           │
└──────────────────────────────────────┘
```

#### 5.3.4 个人主页 `ProfilePage.vue`

```
┌──────────────────────────────────────────────────────────┐
│  个人主页                                    [ 编辑资料 ] │
│                                                          │
│  ┌──────────────────────────────────────────────────────┐│
│  │  ┌────────┐                                         ││
│  │  │        │  @username                              ││
│  │  │  头像  │  email@example.com                      ││
│  │  │        │  注册于 2026-01-15                       ││
│  │  └────────┘  "个人简介..."                          ││
│  └──────────────────────────────────────────────────────┘│
│                                                          │
│  ┌─ 📊 数据概览 ───────────────────────────────────────┐│
│  │                                                     ││
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐     ││
│  │  │  12  │ │  45  │ │   5  │ │  23  │ │   8  │     ││
│  │  │ 文章 │ │ 发布 │ │ 模型 │ │ 图片 │ │ 平台 │     ││
│  │  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘     ││
│  │                                                     ││
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐     ││
│  │  │   3  │ │   5  │ │  10  │ │  20  │ │  15  │     ││
│  │  │ 草稿 │ │ 风格 │ │ 类型 │ │ 歌词 │ │ 音乐 │     ││
│  │  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘     ││
│  │                                                     ││
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐     ││
│  │  │  12  │ │  30  │ │  18  │ │   6  │ │   4  │     ││
│  │  │ 技能 │ │ 注入 │ │ 流水 │ │ 微信 │ │热点  │     ││
│  │  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘     ││
│  └──────────────────────────────────────────────────────┘│
│                                                          │
│  ┌─ 📝 最近文章 ───────────────────────────────────────┐│
│  │  [文章卡片1]  [文章卡片2]  [文章卡片3]              ││
│  └──────────────────────────────────────────────────────┘│
│                                                          │
│  ┌─ 🔒 账号安全 ───────────────────────────────────────┐│
│  │  [ 修改密码 ]    [ 修改邮箱 ]                       ││
│  └──────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────┘
```

**统计指标**（`GET /api/auth/stats` 返回）：

| 指标 | 数据来源 |
|------|---------|
| 文章总数 | `articles` 表 count |
| 草稿数 | `articles` status=draft count |
| 发布次数 | `publish_logs` 表 count |
| 模型数量 | `models` 表 count |
| 图片数量 | `generated_images` 表 count |
| 平台账号数 | `platform_accounts` 表 count |
| 写作风格数 | `writing_styles` 表 count |
| 文章类型数 | `article_types` 表 count |
| 歌词数量 | `generated_lyrics` 表 count |
| 音乐数量 | `generated_music` 表 count |
| 技能数量 | `skills` 表 count |
| 代码注入数 | `code_injections` 表 count |
| 流水线数 | `code_pipelines` 表 count |
| 微信账号数 | `wechat_accounts` 表 count |
| 热点收藏数 | `hot_searches` 表 count（用户相关） |
| Token 消耗 | `token_logs` 表 sum |

#### 5.3.5 编辑资料 `ProfileEdit.vue`

```
┌──────────────────────────────────────────────────┐
│  ← 返回          编辑资料                        │
│                                                  │
│  头像    [当前头像]  [点击上传]                  │
│  用户名  [_____________] @                       │
│  昵称    [_____________]                         │
│  邮箱    [_____________]                         │
│  简介    [_____________]                         │
│          [_____________]                         │
│                                                  │
│          [ 保存修改 ]                            │
└──────────────────────────────────────────────────┘
```

### 5.4 Pinia Auth Store

```typescript
// frontend/src/stores/auth.ts
interface AuthState {
  user: User | null
  token: string | null
  isLoggedIn: boolean
}

// Actions
init()           → localStorage 恢复 token → 验证 → 自动登录
login(account, password)       → POST /api/auth/login
register(data)                 → POST /api/auth/register
logout()                       → 清 token, 跳登录
fetchProfile()                 → GET /api/auth/profile
updateProfile(data)            → PUT /api/auth/profile
uploadAvatar(file)             → POST /api/auth/avatar (multipart)
changePassword(old, new)       → PUT /api/auth/password
fetchStats()                   → GET /api/auth/stats
```

### 5.5 Axios 拦截器

```typescript
// 请求拦截：自动附加 token
axios.interceptors.request.use(config => {
  const token = authStore.token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截：token 过期 → 跳转登录
axios.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      authStore.logout()
    }
    return Promise.reject(err)
  }
)
```

### 5.6 侧边栏改造

在侧边栏底部（主题切换下方）添加用户区域：

```html
<!-- 用户区域 — 仅登录后显示 -->
<div class="border-t border-divider pt-2 mt-auto">
  <router-link to="/profile" class="flex items-center gap-2 px-3 py-2">
    <img :src="user.avatar_url || defaultAvatar" class="w-7 h-7 rounded-full" />
    <span class="text-sm truncate">@{{ user.username }}</span>
  </router-link>
  <button @click="logout" class="text-xs text-hint">退出登录</button>
</div>
```

---

## 6. 新增依赖

### 后端

```bash
npm install bcryptjs jsonwebtoken
npm install -D @types/bcryptjs @types/jsonwebtoken
```

### 前端

无需新增依赖。

---

## 7. 文件清单

### 新增文件

```
backend/src/routes/auth.ts              # 认证路由
backend/src/middleware/auth.ts           # JWT 中间件
backend/src/routes/invite-codes.ts       # 邀请码管理路由 (Phase 2)
backend/src/models/InviteCode.ts         # 邀请码模型
scripts/generate-invite-codes.ts         # 邀请码生成脚本

frontend/src/views/WelcomePage.vue       # 欢迎引导页
frontend/src/views/LoginPage.vue         # 登录页
frontend/src/views/RegisterPage.vue      # 注册页
frontend/src/views/ProfilePage.vue       # 个人主页
frontend/src/views/ProfileEdit.vue       # 编辑资料
frontend/src/stores/auth.ts              # 认证状态管理
```

### 修改文件

```
backend/src/models/User.ts               # 扩展字段
backend/src/models/index.ts              # 新建 invite_codes 关联
backend/src/index.ts                     # 注册 auth 路由 + 中间件
backend/src/routes/*.ts                  # Phase 2: 加认证 + user_id 过滤
... (所有涉及数据隔离的表)

frontend/src/router/index.ts             # 新增路由 + 守卫
frontend/src/App.vue                     # blank 布局支持
frontend/src/components/layout/Sidebar.vue  # 底部用户区域
frontend/src/main.ts                     # axios 拦截器注册
frontend/src/stores/app.ts               # auto-init auth store
```

---

## 8. 开发阶段

| 阶段 | 内容 | 预估 |
|------|------|-----|
| **P1** | User 模型扩展 + 迁移脚本 + InviteCode 模型 | 小 |
| **P2** | 后端 auth 路由（register/login/profile/password/avatar/stats） | 中 |
| **P3** | JWT 中间件 + 后端 auth 路由应用 | 小 |
| **P4** | 前端 AuthStore + axios 拦截器 + 路由守卫 | 中 |
| **P5** | 欢迎引导页 + 登录页 + 注册页 | 中 |
| **P6** | 个人主页（信息展示 + 统计 + 编辑资料） | 中 |
| **P7** | 侧边栏用户区域 + 退出登录 | 小 |
| **P8** | 邀请码机制（生成脚本 + 注册验证 + 环境变量控制） | 小 |
| **P9** | Phase 2: 全量数据隔离（所有业务表 + user_id + 路由过滤） | 大 |

---

## 9. 确认清单

| # | 事项 | 状态 |
|---|------|------|
| 1 | 所有表按用户隔离 | ✅ |
| 2 | 两阶段改造 | ✅ |
| 3 | 无角色系统 | ✅ |
| 4 | 开放注册 + 邀请码双模式 | ✅ |
| 5 | 支持自定义头像上传 | ✅ |
| 6 | 首次启动欢迎引导页 | ✅ |
| 7 | 统计面板全维度展示 | ✅ |

---

**确认后立即开始 P1 开发。**
