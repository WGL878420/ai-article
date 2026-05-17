import Router from 'koa-router'
import { PublishLog } from '../models/PublishLog'
import { Article } from '../models/Article'
import { Platform } from '../models/Platform'
import { PlatformAccount } from '../models/PlatformAccount'
import { WechatAccount } from '../models/WechatAccount'
import { executePublish, preprocessForPlatform } from '../platforms/publish-engine'
import { processContentInjections } from '../services/write-service'
import { decrypt } from '../services/encryption'

export const publishRoutes = new Router({ prefix: '/publish' })

// ---- Preview ----
publishRoutes.post('/preview', async (ctx) => {
  const { article_id, platform_ids } = ctx.request.body as any
  if (!article_id || !platform_ids?.length) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少 article_id 或 platform_ids' }
    return
  }

  const article = await Article.findByPk(article_id)
  if (!article) { ctx.status = 404; ctx.body = { code: 404, message: '文章不存在' }; return }

  const platforms = await Platform.findAll({ where: { id: platform_ids } })

  const previews = await Promise.all(platforms.map(async (p) => {
    try {
      const { content, constraintViolations } = await preprocessForPlatform(p.type, article.content)
      const violations = [...constraintViolations]
      const platConstraints = p.get('constraints') as any
      if (platConstraints?.title?.maxChars > 0 && article.title.length > platConstraints.title.maxChars) {
        violations.push(`标题超出字数限制: ${article.title.length}/${platConstraints.title.maxChars}`)
      }
      if (platConstraints?.summary?.maxChars > 0 && (article.summary || '').length > platConstraints.summary.maxChars) {
        violations.push(`摘要超出字数限制: ${(article.summary||'').length}/${platConstraints.summary.maxChars}`)
      }
      return {
        platform_id: p.id, platform_type: p.type, platform_name: p.name,
        content_preview: content.substring(0, 500),
        constraint_violations: violations, ok: violations.length === 0,
      }
    } catch (e: any) {
      return {
        platform_id: p.id, platform_type: p.type, platform_name: p.name,
        constraint_violations: [e.message], ok: false,
      }
    }
  }))

  ctx.body = { code: 200, data: { previews } }
})

// ---- Execute publish to single platform ----
publishRoutes.post('/execute', async (ctx) => {
  const { article_id, platform_type, account_id } = ctx.request.body as any
  if (!article_id || !platform_type || !account_id) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少 article_id, platform_type 或 account_id' }
    return
  }

  const article = await Article.findByPk(article_id)
  if (!article) { ctx.status = 404; ctx.body = { code: 404, message: '文章不存在' }; return }

  const account = await PlatformAccount.findByPk(account_id)
  if (!account) { ctx.status = 404; ctx.body = { code: 404, message: '账号不存在' }; return }

  // Apply content injections to article before publishing
  const injected = await processContentInjections(article.content)
  const publishContent = injected.content

  try {
    // For weixin, if platform_account has no credentials, fall back to wechat_accounts
    let credentials = account.credentials || ''
    if (platform_type === 'weixin' && !credentials) {
      const wAcc = await WechatAccount.findOne({ where: { status: 'enabled' } })
      if (wAcc) {
        const secret = decrypt(wAcc.secret)
        credentials = JSON.stringify({ appid: wAcc.appid, secret })
      }
    }

    const result = await executePublish(platform_type, {
      id: article.id,
      title: article.title,
      content: publishContent,
      summary: article.summary || '',
      cover_image: article.cover_image || '',
      tags: article.tags || '',
    }, {
      id: account.id,
      platform_id: account.platform_id,
      label: account.label,
      auth_type: account.auth_type,
      credentials,
      session_key: account.session_key,
      platform_config: account.platform_config || {},
    })

    const platform = await Platform.findOne({ where: { type: platform_type } })
    await PublishLog.create({
      article_id: article.id,
      platform_id: platform?.id || 0,
      account_id: account.id,
      status: result.success ? 'success' : 'failed',
      external_id: result.postId || null,
      platform_url: result.postUrl || null,
      error_message: result.error || null,
      published_at: result.success ? new Date() : null,
    } as any)

    if (result.success) {
      article.status = 'published'
      await article.save()
    }

    ctx.body = { code: 200, data: { result } }
  } catch (e: any) {
    ctx.status = 500
    ctx.body = { code: 500, message: e.message }
  }
})

// ---- Batch publish ----
publishRoutes.post('/batch', async (ctx) => {
  const { article_id, targets } = ctx.request.body as any
  if (!article_id || !targets?.length) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少 article_id 或 targets' }
    return
  }

  const results: Array<{ platform_type: string; success: boolean; postUrl?: string; error?: string }> = []

  // Apply content injections once
  const article = await Article.findByPk(article_id)
  if (!article) {
    ctx.status = 404; ctx.body = { code: 404, message: '文章不存在' }; return
  }
  const injected = await processContentInjections(article.content)
  const publishContent = injected.content

  for (const target of targets) {
    try {

      const account = await PlatformAccount.findByPk(target.account_id)
      if (!account) {
        results.push({ platform_type: target.platform_type, success: false, error: 'Account not found' })
        continue
      }

      let creds = account.credentials || ''
      if (target.platform_type === 'weixin' && !creds) {
        const wAcc = await WechatAccount.findOne({ where: { status: 'enabled' } })
        if (wAcc) {
          const secret = decrypt(wAcc.secret)
          creds = JSON.stringify({ appid: wAcc.appid, secret })
        }
      }

      const result = await executePublish(target.platform_type, {
        id: article.id, title: article.title, content: publishContent,
        summary: article.summary || '', cover_image: article.cover_image || '', tags: article.tags || '',
      }, {
        id: account.id, platform_id: account.platform_id, label: account.label,
        auth_type: account.auth_type, credentials: creds,
        session_key: account.session_key, platform_config: account.platform_config || {},
      })

      const platform = await Platform.findOne({ where: { type: target.platform_type } })
      await PublishLog.create({
        article_id: article.id, platform_id: platform?.id || 0, account_id: account.id,
        status: result.success ? 'success' : 'failed',
        external_id: result.postId || null, platform_url: result.postUrl || null,
        error_message: result.error || null, published_at: result.success ? new Date() : null,
      } as any)

      results.push({ platform_type: target.platform_type, success: result.success, postUrl: result.postUrl, error: result.error })
    } catch (e: any) {
      results.push({ platform_type: target.platform_type, success: false, error: e.message })
    }
  }

  if (results.some(r => r.success)) {
    const article = await Article.findByPk(article_id)
    if (article) { article.status = 'published'; await article.save() }
  }

  ctx.body = { code: 200, data: { results } }
})

// ---- Existing routes (keep unchanged) ----

// Get publish logs for an article
publishRoutes.get('/logs/:articleId', async (ctx) => {
  const logs = await PublishLog.findAll({
    where: { article_id: ctx.params.articleId },
    order: [['createdAt', 'DESC']],
  })
  ctx.body = { code: 200, data: logs }
})

// Publish article to platforms (initiated by web app, executed by extension)
publishRoutes.post('/', async (ctx) => {
  const { article_id, platform_ids } = ctx.request.body as any
  if (!article_id || !platform_ids?.length) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少 article_id 或 platform_ids' }
    return
  }

  const article = await Article.findByPk(article_id)
  if (!article) { ctx.status = 404; ctx.body = { code: 404, message: '文章不存在' }; return }

  const logs = await Promise.all(
    platform_ids.map((platformId: number) =>
      PublishLog.create({
        article_id,
        platform_id: platformId,
        status: 'pending',
      }),
    ),
  )

  ctx.body = {
    code: 200,
    data: { logs, message: '发布任务已创建' },
  }
})

// Update publish log status (called by extension via app bridge)
publishRoutes.put('/logs/:id', async (ctx) => {
  const log = await PublishLog.findByPk(ctx.params.id)
  if (!log) { ctx.status = 404; ctx.body = { code: 404, message: '发布记录不存在' }; return }
  const { status, platform_url, error_message } = ctx.request.body as any
  await log.update({
    status: status || log.status,
    platform_url: platform_url || log.platform_url,
    error_message: error_message || log.error_message,
  })
  ctx.body = { code: 200, data: log }
})

// Get all publish logs with pagination
publishRoutes.get('/', async (ctx) => {
  const { page = '1', pageSize = '20' } = ctx.query as any
  const offset = (parseInt(page) - 1) * parseInt(pageSize)
  const { rows, count } = await PublishLog.findAndCountAll({
    order: [['createdAt', 'DESC']],
    limit: parseInt(pageSize),
    offset,
  })
  ctx.body = { code: 200, data: { list: rows, total: count } }
})

// GET pending tasks (for extension polling)
publishRoutes.get('/pending', async (ctx) => {
  const logs = await PublishLog.findAll({
    where: { status: 'pending' },
    order: [['createdAt', 'ASC']],
    limit: 10,
  })
  ctx.body = { code: 200, data: logs }
})
