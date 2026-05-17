import Router from 'koa-router'
import { Op } from 'sequelize'
import { Article } from '../models/Article'
import { TokenLog } from '../models/TokenLog'
import { PublishLog } from '../models/PublishLog'

export const statsRoutes = new Router({ prefix: '/stats' })

statsRoutes.get('/overview', async (ctx) => {
  const totalArticles = await Article.count()
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0)
  const todayGenerated = await Article.count({
    where: { createdAt: { [Op.gte]: todayStart } },
  })

  const publishLogs = await PublishLog.findAll({ raw: true })
  const totalPublish = publishLogs.length
  const successPublish = publishLogs.filter(l => l.status === 'success').length
  const publishSuccessRate = totalPublish > 0 ? Math.round((successPublish / totalPublish) * 100) : 0

  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0)
  const monthlyCost = await TokenLog.sum('cost', {
    where: { createdAt: { [Op.gte]: monthStart } },
  }) || 0

  ctx.body = {
    code: 200,
    data: { totalArticles, todayGenerated, publishSuccessRate, monthlyCost },
  }
})

statsRoutes.get('/daily', async (ctx) => {
  const results = await TokenLog.findAll({
    attributes: [
      [TokenLog.sequelize!.fn('DATE', TokenLog.sequelize!.col('createdAt')), 'date'],
      [TokenLog.sequelize!.fn('COUNT', TokenLog.sequelize!.col('id')), 'count'],
      [TokenLog.sequelize!.fn('SUM', TokenLog.sequelize!.col('cost')), 'cost'],
      [TokenLog.sequelize!.fn('SUM', TokenLog.sequelize!.col('total_tokens')), 'total_tokens'],
    ],
    where: {
      createdAt: { [Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    },
    group: [TokenLog.sequelize!.fn('DATE', TokenLog.sequelize!.col('createdAt'))],
    order: [[TokenLog.sequelize!.fn('DATE', TokenLog.sequelize!.col('createdAt')), 'ASC']],
    raw: true,
  })
  ctx.body = { code: 200, data: results }
})

statsRoutes.get('/model-costs', async (ctx) => {
  const results = await TokenLog.findAll({
    attributes: [
      'model_id',
      [TokenLog.sequelize!.fn('SUM', TokenLog.sequelize!.col('cost')), 'total_cost'],
      [TokenLog.sequelize!.fn('SUM', TokenLog.sequelize!.col('total_tokens')), 'total_tokens'],
    ],
    include: [{ association: 'model', attributes: ['name', 'provider'] }],
    group: ['model_id'],
    order: [[TokenLog.sequelize!.fn('SUM', TokenLog.sequelize!.col('cost')), 'DESC']],
    raw: true,
    nest: true,
  })
  ctx.body = { code: 200, data: results }
})
