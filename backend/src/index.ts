import Koa from 'koa'
import Router from 'koa-router'
import { koaBody } from 'koa-body'
import cors from '@koa/cors'
import serve from 'koa-static'
import dotenv from 'dotenv'
import path from 'path'
import os from 'os'
import fs from 'fs'
import { Platform } from './models/Platform'
import { sequelize } from './config/database'
import { setupAssociations } from './models/index'
import { modelRoutes } from './routes/models'
import { articleRoutes } from './routes/articles'
import { platformRoutes } from './routes/platforms'
import { writeRoutes } from './routes/write'
import { hotRoutes } from './routes/hot'
import { articleTypeRoutes } from './routes/article-types'
import { styleRoutes } from './routes/styles'
import { statsRoutes } from './routes/stats'
import { imageModelRoutes } from './routes/image-models'
import { publishRoutes } from './routes/publish'
import { imageRoutes } from './routes/images'
import { galleryRoutes } from './routes/gallery'
import { wechatRoutes } from './routes/wechat'
import { creativeModelRoutes } from './routes/creative-models'
import { lyricsRoutes } from './routes/lyrics'
import { musicRoutes } from './routes/music'
import { sensitiveRoutes } from './routes/sensitive'
import { carouselRoutes } from './routes/carousel'
import { accountRoutes } from './routes/accounts'
import { skillRoutes } from './routes/skills'
import { injectionRoutes } from './routes/injections'
import { pipelineRoutes } from './routes/pipelines'
import { collaborationRoutes } from './routes/collaboration'
import { marketplaceRoutes } from './routes/marketplace'
import { projectRoutes } from './routes/projects'
import { authRoutes } from './routes/auth'
import { discussionRoutes } from './routes/discussion'
import { htmlTemplateRoutes } from './routes/html-templates'
import { crawlRoutes } from './routes/crawl'
import { createCollaborationServer } from './services/collaboration'
import { createTerminalServer } from './services/terminal'
import http from 'http'

dotenv.config()

// Import models so Sequelize registers them
import './models/Article'
import './models/Model'
import './models/Platform'
import './models/PublishLog'
import './models/WritingStyle'
import './models/HotSearch'
import './models/TokenLog'
import './models/ArticleVersion'
import './models/ArticleType'
import './models/ImageModel'
import './models/ImageStyle'
import './models/GeneratedImage'
import './models/WechatAccount'
import './models/CreativeModel'
import './models/GeneratedLyrics'
import './models/GeneratedMusic'
import './models/CarouselImage'
import './models/PlatformAccount'
import './models/Skill'
import './models/CodeInjection'
import './models/CodePipeline'
import './models/ArticlePlatform'
import './models/User'
import './models/CollaborativeDocument'
import './models/DocumentComment'
import './models/DocumentVersion'
import './models/DocumentOperation'
import './models/Project'
import './models/CodeSymbol'
import './models/InviteCode'
import './models/Discussion'
import './models/DiscussionParticipant'
import './models/DiscussionMessage'
import './models/DiscussionTemplate'
import './models/DiscussionTemplateParticipant'
import './models/HtmlTemplate'

setupAssociations()

// Register platform adapters
import { registerAdapter } from './platforms/registry'
import { weixinAdapter } from './platforms/weixin/adapter'
import { zhihuAdapter } from './platforms/zhihu/adapter'
import { wordpressAdapter } from './platforms/wordpress/adapter'
import { zipAdapter } from './platforms/zip-download/adapter'
registerAdapter(weixinAdapter)
registerAdapter(zhihuAdapter)
registerAdapter(wordpressAdapter)
registerAdapter(zipAdapter)
console.log('[Adapters] Registered:', weixinAdapter.name, zhihuAdapter.name, wordpressAdapter.name, zipAdapter.name, '(4 of 22)')

const app = new Koa()

// Error handler
app.use(async (ctx, next) => {
  try {
    await next()
  } catch (err: any) {
    ctx.status = err.status || 500
    ctx.body = { code: ctx.status, message: err.message || '服务器内部错误' }
    console.error('[Error]', err)
  }
})

// Health check
app.use(async (ctx, next) => {
  if (ctx.path === '/health') {
    ctx.body = { status: 'ok', time: new Date().toISOString() }
    return
  }
  await next()
})

// Serve frontend static files (before body parser to avoid interference)
// __dirname = backend/dist/ in dev, Resources/backend/ in packaged
let publicDir = path.resolve(__dirname, 'public')
if (!fs.existsSync(publicDir)) {
  publicDir = path.resolve(__dirname, '..', 'public')
}
if (!fs.existsSync(publicDir)) {
  publicDir = path.resolve(__dirname, '..', '..', '..', 'out', 'renderer')
}
app.use(serve(publicDir, { maxage: 7 * 24 * 60 * 60 * 1000 }))

// Serve uploaded files
app.use(async (ctx, next) => {
  if (ctx.path.startsWith('/uploads/')) {
    const filePath = path.join(process.cwd(), ctx.path)
    if (fs.existsSync(filePath)) {
      ctx.type = path.extname(filePath)
      ctx.body = fs.createReadStream(filePath)
      return
    }
  }
  await next()
})

// CORS & body parser
app.use(cors({ origin: true, credentials: true }))
app.use(koaBody({ multipart: true, jsonLimit: '10mb' }))

// API routes (must be before SPA fallback)
const router = new Router({ prefix: '/api' })
router.use(modelRoutes.routes())
router.use(articleRoutes.routes())
router.use(platformRoutes.routes())
router.use(writeRoutes.routes())
router.use(hotRoutes.routes())
router.use(articleTypeRoutes.routes())
router.use(styleRoutes.routes())
router.use(statsRoutes.routes())
router.use(imageModelRoutes.routes())
router.use(publishRoutes.routes())
router.use(imageRoutes.routes())
router.use(galleryRoutes.routes())
router.use(creativeModelRoutes.routes())
router.use(lyricsRoutes.routes())
router.use(musicRoutes.routes())
router.use(sensitiveRoutes.routes())
router.use(carouselRoutes.routes())
router.use(wechatRoutes.routes())
router.use(accountRoutes.routes())
router.use(skillRoutes.routes())
router.use(injectionRoutes.routes())
router.use(pipelineRoutes.routes())
router.use(collaborationRoutes.routes())
router.use(marketplaceRoutes.routes())
router.use(projectRoutes.routes())
router.use(authRoutes.routes())
router.use(discussionRoutes.routes())
router.use(htmlTemplateRoutes.routes())
router.use(crawlRoutes.routes())

app.use(router.routes())
app.use(router.allowedMethods())

// Fallback to index.html for SPA routing (after API routes)
app.use(async (ctx, next) => {
  await next()
  if (ctx.status === 404 && ctx.method === 'GET') {
    const indexPath = path.join(publicDir, 'index.html')
    if (fs.existsSync(indexPath)) {
      ctx.type = 'html'
      ctx.body = fs.createReadStream(indexPath)
    }
  }
})

async function runMigrations() {
  const query = sequelize.getQueryInterface()
  const columnDefs: Record<string, string> = {
    email: 'VARCHAR(255)',
    password_hash: 'VARCHAR(255)',
    username: 'VARCHAR(50)',
    avatar_url: 'VARCHAR(500)',
    bio: 'TEXT',
    status: "VARCHAR(20) DEFAULT 'active'",
    last_login_at: 'DATETIME',
  }
  for (const [col, def] of Object.entries(columnDefs)) {
    try {
      const desc = await query.describeTable('users') as any
      if (!desc[col]) {
        await sequelize.query(`ALTER TABLE users ADD COLUMN ${col} ${def}`)
      }
    } catch { /* column might exist already */ }
  }
  console.log('[DB] Migrations complete')
}

async function seedPlatforms() {
  const defaults: Array<{ type: string; name: string; publish_method: string; constraints?: string | null }> = [
    { type: 'weixin',             name: '微信公众号',         publish_method: 'server-api',         constraints: JSON.stringify({outputFormat:'html',title:{maxChars:64},summary:{maxChars:120},content:{maxChars:null},cover:{required:true,width:900,height:383},links:{allowExternal:false,keepDomains:['mp.weixin.qq.com','weixin.qq.com']},images:{maxCount:null}}) },
    { type: 'zhihu',              name: '知乎',               publish_method: 'browser-extension',  constraints: null },
    { type: 'juejin',             name: '掘金',               publish_method: 'browser-extension',  constraints: null },
    { type: 'csdn',               name: 'CSDN',               publish_method: 'browser-extension',  constraints: null },
    { type: 'baijiahao',          name: '百家号',             publish_method: 'browser-extension',  constraints: null },
    { type: 'bilibili',           name: '哔哩哔哩',           publish_method: 'browser-extension',  constraints: null },
    { type: 'weibo',              name: '微博',               publish_method: 'browser-extension',  constraints: null },
    { type: 'segmentfault',       name: '思否',               publish_method: 'browser-extension',  constraints: null },
    { type: 'oschina',            name: '开源中国',           publish_method: 'browser-extension',  constraints: null },
    { type: 'yuque',              name: '语雀',               publish_method: 'browser-extension',  constraints: null },
    { type: 'cnblogs',            name: '博客园',             publish_method: 'browser-extension',  constraints: null },
    { type: 'woshipm',            name: '人人都是产品经理',   publish_method: 'browser-extension',  constraints: null },
    { type: 'imooc',              name: '慕课手记',           publish_method: 'browser-extension',  constraints: null },
    { type: '51cto',              name: '51CTO',              publish_method: 'browser-extension',  constraints: null },
    { type: 'xueqiu',             name: '雪球',               publish_method: 'browser-extension',  constraints: null },
    { type: 'eastmoney',          name: '东方财富',           publish_method: 'browser-extension',  constraints: null },
    { type: 'douban',             name: '豆瓣',               publish_method: 'browser-extension',  constraints: null },
    { type: 'sohu',               name: '搜狐号',             publish_method: 'browser-extension',  constraints: null },
    { type: 'wordpress',          name: 'WordPress',          publish_method: 'server-api',         constraints: null },
    { type: 'metaweblog-typecho', name: 'MetaWeblog/Typecho', publish_method: 'server-api',         constraints: null },
    { type: 'zip-download',       name: 'Markdown压缩包下载', publish_method: 'local',              constraints: null },
    { type: 'xiaohongshu',        name: '小红书',             publish_method: 'browser-extension',  constraints: JSON.stringify({outputFormat:'plaintext',title:{maxChars:20},summary:{maxChars:0},content:{maxChars:1000},cover:{required:false,width:0,height:0},links:{allowExternal:false,keepDomains:[]},images:{maxCount:9}}) },
  ]

  for (const p of defaults) {
    const existing = await Platform.findOne({ where: { type: p.type } })
    if (!existing) {
      await Platform.create(p as any)
      console.log(`[DB] Seeded platform: ${p.name}`)
    } else {
      await existing.update({ publish_method: p.publish_method, name: p.name } as any)
      console.log(`[DB] Updated platform: ${p.name}`)
    }
  }
}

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
    await runMigrations()
    await seedPlatforms()
  } catch (err) {
    console.warn('[DB] Sync failed:', err)
  }

  const PORT = parseInt(process.env.PORT || '3001', 10)
  const server = http.createServer(app.callback())
  createCollaborationServer(server)
  createTerminalServer(server)

  server.listen(PORT, () => {
    const addr = server.address()
    const actualPort = typeof addr === 'object' && addr ? addr.port : PORT
    console.log(`[Server] running on port ${actualPort}`)

    if (process.send) {
      process.send({ type: 'PORT', port: actualPort })
    }
  })

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[Server] Port ${PORT} in use, retrying with random port...`)
      server.listen(0)
    } else {
      throw err
    }
  })
}

process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM received, shutting down...')
  app.removeAllListeners()
  sequelize.close()
  process.exit(0)
})

// Ensure data directory exists
const dbPath = process.env.DB_STORAGE || path.join(os.homedir(), '.aiarticle', 'data.db')
const expandedPath = dbPath.replace(/^~/, os.homedir())
const dbDir = path.dirname(expandedPath)
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true })
}

// Migrate old database from legacy path (where ~ wasn't expanded)
const legacyDbPath = path.join(__dirname, '..', '~', '.aiarticle', 'data.db')
if (fs.existsSync(legacyDbPath) && !fs.existsSync(expandedPath)) {
  console.log('[DB] Migrating legacy database to new location...')
  console.log(`[DB]   from: ${legacyDbPath}`)
  console.log(`[DB]   to:   ${expandedPath}`)
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true })
  }
  fs.copyFileSync(legacyDbPath, expandedPath)
  console.log('[DB] Migration complete')
}

// Copy seed database from resources if no user DB exists (packaged app first launch)
const seedPaths = [
  path.join(__dirname, '..', 'resources', 'seed.db'),            // dev mode: backend/dist/../resources/seed.db → backend/resources/seed.db
  path.join((process as any).resourcesPath || '', 'backend', 'resources', 'seed.db'), // packaged: Resources/backend/resources/seed.db
]
for (const seedPath of seedPaths) {
  if (fs.existsSync(seedPath) && !fs.existsSync(expandedPath)) {
    console.log('[DB] First launch — copying seed database...')
    console.log(`[DB]   from: ${seedPath}`)
    console.log(`[DB]   to:   ${expandedPath}`)
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true })
    }
    fs.copyFileSync(seedPath, expandedPath)
    console.log('[DB] Seed database installed')
    break
  }
}

start()
