import Router from 'koa-router'
import { PlatformAccount } from '../models/PlatformAccount'
import { Platform } from '../models/Platform'

export const accountRoutes = new Router({ prefix: '/accounts' })

accountRoutes.get('/', async (ctx) => {
  const accounts = await PlatformAccount.findAll({
    include: [{ model: Platform, as: 'platform' }],
    order: [['createdAt', 'ASC']],
  })
  ctx.body = { success: true, data: accounts }
})

accountRoutes.post('/', async (ctx) => {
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

accountRoutes.put('/:id', async (ctx) => {
  const { id } = ctx.params
  const { auth_status, account_name, label, last_auth_at } = ctx.request.body as any
  await PlatformAccount.update({ auth_status, account_name, label, last_auth_at }, { where: { id } })
  const account = await PlatformAccount.findByPk(id)
  ctx.body = { success: true, data: account }
})

accountRoutes.delete('/:id', async (ctx) => {
  const { id } = ctx.params
  await PlatformAccount.destroy({ where: { id } })
  ctx.body = { success: true }
})
