import Router from 'koa-router'
import { fetchAllSources, fetchBySource } from '../services/hot-service'

export const hotRoutes = new Router({ prefix: '/hot' })

const DEFAULT_WEIGHTS: Record<string, number> = {
  weibo: 10, zhihu: 8, baidu: 7, douyin: 9,
  bilibili: 6, toutiao: 8, weixin: 5, '36kr': 4,
  juejin: 3, sspai: 2, ithome: 3, thepaper: 4,
}

let platformWeights: Record<string, number> = { ...DEFAULT_WEIGHTS }

// Get hot searches
hotRoutes.get('/', async (ctx) => {
  const source = ctx.query.source as string | undefined

  if (source && source !== 'all') {
    const items = await fetchBySource(source)
    ctx.body = { code: 200, data: { source, items } }
    return
  }

  const items = await fetchAllSources()
  ctx.body = { code: 200, data: { source: 'all', items } }
})

// Get platform weights
hotRoutes.get('/weights', async (ctx) => {
  ctx.body = { code: 200, data: platformWeights }
})

// Update platform weights
hotRoutes.put('/weights', async (ctx) => {
  const weights = ctx.request.body as Record<string, number>
  if (!weights || typeof weights !== 'object') {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供权重配置' }
    return
  }
  platformWeights = { ...platformWeights, ...weights }
  ctx.body = { code: 200, data: platformWeights }
})

// Weighted random topic suggestion
hotRoutes.get('/suggest', async (ctx) => {
  const allItems = await fetchAllSources()
  const weighted: Array<{ source: string; title: string; hot: number; weight: number }> = []

  for (const item of allItems) {
    const src = (item as any).source || 'unknown'
    const w = platformWeights[src] || 1
    weighted.push({ source: src, title: (item as any).title, hot: (item as any).hot || 0, weight: w })
  }

  weighted.sort((a, b) => (b.hot * b.weight) - (a.hot * a.weight))
  const top = weighted.slice(0, 10)
  ctx.body = { code: 200, data: top }
})
