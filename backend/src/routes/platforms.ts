import Router from 'koa-router'
import { Platform } from '../models/Platform'
import { PlatformAccount } from '../models/PlatformAccount'

export const platformRoutes = new Router({ prefix: '/platforms' })

// List all platforms
platformRoutes.get('/', async (ctx) => {
  const platforms = await Platform.findAll({ order: [['createdAt', 'DESC']] })
  ctx.body = { code: 200, data: platforms }
})

// Create platform
platformRoutes.post('/', async (ctx) => {
  const { name, type } = ctx.request.body as any
  const platform = await Platform.create({ name, type })
  ctx.body = { code: 200, data: platform }
})

// ---- Account management (MUST be before /:id catch-all) ----

// List accounts for a platform
platformRoutes.get('/:id/accounts', async (ctx) => {
  const platformId = Number(ctx.params.id)
  const accounts = await PlatformAccount.findAll({
    where: { platform_id: platformId },
    attributes: { exclude: ['credentials'] },
  })
  ctx.body = { code: 200, data: accounts }
})

// Create account for a platform
platformRoutes.post('/:id/accounts', async (ctx) => {
  const platformId = Number(ctx.params.id)
  const { label, auth_type, credentials, platform_config } = ctx.request.body as any

  const platform = await Platform.findByPk(platformId)
  if (!platform) { ctx.status = 404; ctx.body = { code: 404, message: '平台不存在' }; return }

  const account = await PlatformAccount.create({
    platform_id: platformId,
    label,
    auth_type: auth_type || 'browser_session',
    credentials: credentials ? JSON.stringify(credentials) : null,
    platform_config: platform_config || null,
    session_key: '',
    auth_status: 'authenticated',
    status: 'enabled',
  } as any)

  ctx.status = 201
  ctx.body = { code: 200, data: account }
})

// Update account
platformRoutes.put('/:id/accounts/:accountId', async (ctx) => {
  const accountId = Number(ctx.params.accountId)
  const { label, credentials, platform_config, status } = ctx.request.body as any

  const account = await PlatformAccount.findByPk(accountId)
  if (!account) { ctx.status = 404; ctx.body = { code: 404, message: '账号不存在' }; return }

  if (label !== undefined) account.label = label
  if (credentials !== undefined) account.credentials = JSON.stringify(credentials)
  if (platform_config !== undefined) account.platform_config = platform_config
  if (status !== undefined) account.status = status
  await account.save()

  ctx.body = { code: 200, data: account }
})

// Delete account
platformRoutes.delete('/:id/accounts/:accountId', async (ctx) => {
  const accountId = Number(ctx.params.accountId)
  const account = await PlatformAccount.findByPk(accountId)
  if (!account) { ctx.status = 404; ctx.body = { code: 404, message: '账号不存在' }; return }

  await account.destroy()
  ctx.status = 204
})

// ---- Platform CRUD (/:id catch-all — MUST be LAST) ----

// Update platform (auth status, etc.)
platformRoutes.put('/:id', async (ctx) => {
  const platform = await Platform.findByPk(ctx.params.id)
  if (!platform) { ctx.status = 404; ctx.body = { code: 404, message: '平台不存在' }; return }
  await platform.update(ctx.request.body as any)
  ctx.body = { code: 200, data: platform }
})

// Get platform by id
platformRoutes.get('/:id', async (ctx) => {
  const platform = await Platform.findByPk(ctx.params.id)
  if (!platform) { ctx.status = 404; ctx.body = { code: 404, message: '平台不存在' }; return }
  ctx.body = { code: 200, data: platform }
})

// Delete platform
platformRoutes.delete('/:id', async (ctx) => {
  const platform = await Platform.findByPk(ctx.params.id)
  if (!platform) { ctx.status = 404; ctx.body = { code: 404, message: '平台不存在' }; return }
  await platform.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})
