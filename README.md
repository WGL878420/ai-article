# AiArticle

AI 自动写作与多平台发布桌面客户端，基于 Electron + Vue 3 + Koa 2 构建。

## 功能概览

- **AI 写作向导** — 从选题、大纲、写作到 SEO 优化的 8 步向导式创作流程
- **多平台发布** — 支持微信公众号、知乎、CSDN、掘金等 32 个内容平台的一键发布
- **热点广场** — 30 分钟自动刷新热点话题，快速捕捉流量选题
- **AI 创意生成** — 歌词生成、音乐创作、文章配图
- **平台账号管理** — 每个账号独立 cookie 隔离（WebView partition），多账号同时登录
- **风格与排版** — 12 套预设主题、写作风格配置、微信富文本排版
- **图片管理** — AI 生图、图片上传、微信公众号封面图自动生成
- **文章管理** — 版本历史、发布记录、统计分析
- **软件授权** — 硬件指纹绑定授权，支持功能开关

## 技术栈

| 层 | 技术 |
|---|------|
| 桌面框架 | Electron 41 + electron-vite |
| 前端 | Vue 3 + TypeScript + Vite + Tailwind CSS v4 |
| 后端 | Koa 2 + Sequelize + SQLite |
| 数据库 | SQLite（数据存储在 `~/.aiarticle/data.db`） |
| 构建 | electron-builder（macOS / Windows / Linux） |
| AI 模型 | OpenAI 兼容 API（多模型可配置） |

## 项目结构

```
AiArticle/
├── src/
│   ├── main/              # Electron 主进程
│   │   ├── index.ts           # 窗口创建、IPC 注册、应用入口
│   │   ├── backend-process.ts # 后端子进程管理
│   │   ├── auth-manager.ts    # 平台认证管理（WebView 登录）
│   │   ├── publish-engine.ts  # 文章发布引擎
│   │   ├── adapters/          # 平台适配器（weixin/zhihu/csdn/juejin/segmentfault）
│   │   ├── license/           # 软件授权系统
│   │   └── updater.ts         # 自动更新
│   ├── preload/            # Electron 预加载脚本（contextBridge IPC）
│   └── renderer/           # 构建时指向 frontend/
├── frontend/               # Vue 3 前端
│   └── src/
│       ├── views/              # 20+ 页面组件
│       ├── components/wizard/  # 写作向导步骤组件（S01–S08）
│       ├── components/layout/  # 布局组件（Sidebar/NavBar/ThemePicker）
│       ├── stores/             # Pinia 状态管理
│       ├── router/             # Vue Router 路由
│       └── types/              # TypeScript 类型定义
├── backend/                # Koa 2 后端
│   └── src/
│       ├── index.ts            # 应用入口、路由挂载
│       ├── models/             # Sequelize 模型（20+ 个）
│       ├── routes/             # API 路由（20+ 个模块）
│       ├── services/           # 业务服务（AI/微信/热点/敏感词等）
│       └── config/database.ts  # SQLite 数据库配置
├── scripts/                # 工具脚本（授权密钥生成等）
├── PRD.md                  # 产品需求文档
└── package.json            # electron-vite + electron-builder 配置
```

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装与运行

```bash
# 安装依赖
cd frontend && npm install && cd ..
cd backend && npm install && cd ..
npm install

# Electron 开发模式（前端 + 后端 + Electron 窗口）
npm run dev

# 或仅启动前后端（无需 Electron）
./start.sh
```

### 环境变量

后端需要配置 `.env` 文件（放在 `backend/.env`）：

```env
PORT=3001
DB_STORAGE=~/.aiarticle/data.db    # SQLite 数据库路径
OPENAI_API_KEY=sk-xxx              # AI 模型 API Key
OPENAI_BASE_URL=https://api.openai.com/v1
```

### 构建与打包

```bash
npm run build            # electron-vite 构建
npm run package:mac      # 打包 macOS 应用
npm run package:win      # 打包 Windows 应用
npm run package:linux    # 打包 Linux 应用
```

## 支持的平台

微信公众号、知乎、CSDN、掘金、SegmentFault、微博、今日头条、百家号、B站、博客园、WordPress、简书、开源中国、腾讯云社区、阿里云开发者、51CTO、网易号、搜狐号、企鹅号、大鱼号、一点资讯、钛媒体、虎嗅、36氪、人人都是产品经理、V2EX、小红书、豆瓣、雪球、InfoQ、牛客网、GitHub

## 路线图

- [x] AI 写作向导（选题 → 大纲 → 写作 → SEO → 发布）
- [x] Electron 桌面客户端
- [x] SQLite 本地数据库
- [x] 多平台 WebView 认证
- [x] 软件授权系统
- [x] 歌词/音乐 AI 创作
- [x] 敏感词检测
- [ ] 写作技能市场
