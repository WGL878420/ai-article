import Router from 'koa-router'
import { WechatAccount } from '../models/WechatAccount'
import { Article } from '../models/Article'
import { ImageModel } from '../models/ImageModel'
import { PublishLog } from '../models/PublishLog'
import { encrypt, decrypt } from '../services/encryption'
import { getAccessToken, uploadImage, uploadCoverImage, createDraft, testAccessToken, WechatApiError, createMinimalPng } from '../services/wechat-api'
import { convertMarkdown } from '../services/wechat-converter'
import { generateImage } from '../services/image-service'
import fs from 'fs'
import path from 'path'
import os from 'os'

export const wechatRoutes = new Router({ prefix: '/wechat' })

// ---- Account CRUD ----

// List all accounts (secret masked)
wechatRoutes.get('/accounts', async (ctx) => {
  const accounts = await WechatAccount.findAll({ order: [['createdAt', 'DESC']] })
  ctx.body = {
    code: 200,
    data: accounts.map(a => ({
      ...a.toJSON(),
      secret: a.secret ? '****' + a.secret.slice(-4) : '',
    })),
  }
})

// Get single account
wechatRoutes.get('/accounts/:id', async (ctx) => {
  const account = await WechatAccount.findByPk(ctx.params.id)
  if (!account) { ctx.status = 404; ctx.body = { code: 404, message: '账号不存在' }; return }
  ctx.body = {
    code: 200,
    data: {
      ...account.toJSON(),
      secret: account.secret ? '****' + account.secret.slice(-4) : '',
    },
  }
})

// Create account
wechatRoutes.post('/accounts', async (ctx) => {
  const { name, appid, secret, author } = ctx.request.body as any
  if (!name || !appid || !secret) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少必填字段: name, appid, secret' }
    return
  }

  const encryptedSecret = encrypt(secret)
  const account = await WechatAccount.create({ name, appid, secret: encryptedSecret, author })

  ctx.body = {
    code: 200,
    data: { ...account.toJSON(), secret: '****' + secret.slice(-4) },
  }
})

// Update account
wechatRoutes.put('/accounts/:id', async (ctx) => {
  const account = await WechatAccount.findByPk(ctx.params.id)
  if (!account) { ctx.status = 404; ctx.body = { code: 404, message: '账号不存在' }; return }

  const updates: any = { ...ctx.request.body }
  // Re-encrypt if a new secret is provided
  if (updates.secret && !updates.secret.startsWith('****')) {
    updates.secret = encrypt(updates.secret)
  } else {
    delete updates.secret // keep existing
  }

  await account.update(updates)
  ctx.body = {
    code: 200,
    data: { ...account.toJSON(), secret: '****' + account.secret.slice(-4) },
  }
})

// Delete account
wechatRoutes.delete('/accounts/:id', async (ctx) => {
  const account = await WechatAccount.findByPk(ctx.params.id)
  if (!account) { ctx.status = 404; ctx.body = { code: 404, message: '账号不存在' }; return }
  await account.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})

// Test connection
wechatRoutes.post('/accounts/:id/test', async (ctx) => {
  const account = await WechatAccount.findByPk(ctx.params.id)
  if (!account) { ctx.status = 404; ctx.body = { code: 404, message: '账号不存在' }; return }

  const secret = decrypt(account.secret)
  const result = await testAccessToken(account.appid, secret)
  ctx.body = { code: 200, data: result }
})

// ---- Publish article to WeChat draft box ----

interface PublishResult {
  account_id: number
  account_name: string
  status: 'success' | 'failed'
  media_id?: string
  error?: string
}

wechatRoutes.post('/publish', async (ctx) => {
  const { article_id, account_ids } = ctx.request.body as any

  if (!article_id || !account_ids?.length) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少 article_id 或 account_ids' }
    return
  }

  const article = await Article.findByPk(article_id)
  if (!article) { ctx.status = 404; ctx.body = { code: 404, message: '文章不存在' }; return }

  const accounts = await WechatAccount.findAll({ where: { id: account_ids, status: 'enabled' } })
  if (!accounts.length) {
    ctx.status = 400
    ctx.body = { code: 400, message: '没有找到启用的微信账号' }
    return
  }

  const results: PublishResult[] = []

  for (const account of accounts) {
    try {
      const secret = decrypt(account.secret)

      // 1. Get access token
      const token = await getAccessToken(account.appid, secret)

      // 2. Convert markdown to WeChat HTML
      const { html, title, digest, images } = convertMarkdown(article.content || article.title || '')

      // 3. Upload inline images
      const publicDir = path.resolve(__dirname, '../../public')
      let processedHtml = html
      for (const imgSrc of images) {
        try {
          const imgPath = path.join(publicDir, imgSrc)
          if (fs.existsSync(imgPath)) {
            const wechatUrl = await uploadImage(token, imgPath)
            processedHtml = processedHtml.replace(imgSrc, wechatUrl)
          } else {
            console.warn(`[WeChat] Image not found on disk: ${imgPath}`)
          }
        } catch (imgErr: any) {
          console.warn(`[WeChat] Failed to upload image ${imgSrc}:`, imgErr.message)
          // Continue with other images — don't fail the entire publish
        }
      }

      // 4. Upload cover image (required for draft API)
      let thumbMediaId: string | undefined
      let showCoverPic = 1
      if ((article as any).cover_image) {
        // Try local file first, then remote URL
        let coverPath = (article as any).cover_image
        if (!coverPath.startsWith('http')) {
          coverPath = path.join(publicDir, coverPath)
        }
        try {
          if (coverPath.startsWith('http')) {
            // Download remote image to temp file
            const imgResp = await fetch(coverPath)
            if (imgResp.ok) {
              const tmpFile = path.join(os.tmpdir(), `wechat-cover-${Date.now()}.png`)
              const buf = Buffer.from(await imgResp.arrayBuffer())
              fs.writeFileSync(tmpFile, buf)
              thumbMediaId = await uploadCoverImage(token, tmpFile)
              fs.unlinkSync(tmpFile)
            }
          } else if (fs.existsSync(coverPath)) {
            thumbMediaId = await uploadCoverImage(token, coverPath)
          }
        } catch (coverErr: any) {
          console.warn('[WeChat] Failed to upload cover image:', coverErr.message)
        }
      }

      // No valid cover — try AI generation first
      if (!thumbMediaId) {
        try {
          const imgModel = await ImageModel.findOne({ where: { status: 'enabled' } })
          if (imgModel) {
            console.log('[WeChat] Auto-generating cover via AI model:', imgModel.name)
            const prompt = (article as any).summary || article.title || '微信公众号封面图'
            const urls = await generateImage({
              model: imgModel,
              prompt: `微信公众号文章封面图，900x383尺寸，${prompt}`,
              size: '900x383',
              n: 1,
            })
            if (urls?.[0]) {
              const imgResp = await fetch(urls[0])
              if (imgResp.ok) {
                const tmpFile = path.join(os.tmpdir(), `wechat-ai-cover-${Date.now()}.png`)
                fs.writeFileSync(tmpFile, Buffer.from(await imgResp.arrayBuffer()))
                thumbMediaId = await uploadCoverImage(token, tmpFile)
                fs.unlinkSync(tmpFile)
                // Save generated cover to article
                ;(article as any).cover_image = urls[0]
                await article.save()
              }
            }
          }
        } catch (genErr: any) {
          console.warn('[WeChat] AI cover generation failed:', genErr.message)
        }
      }

      // Still no cover — fallback to placeholder PNG
      if (!thumbMediaId) {
        try {
          const tmpFile = path.join(os.tmpdir(), `wechat-placeholder-${Date.now()}.png`)
          const placeholderPng = createMinimalPng(900, 383)
          fs.writeFileSync(tmpFile, placeholderPng)
          thumbMediaId = await uploadCoverImage(token, tmpFile)
          fs.unlinkSync(tmpFile)
          showCoverPic = 0
        } catch (coverErr: any) {
          console.warn('[WeChat] Failed to create placeholder cover:', coverErr.message)
        }
      }

      // Last resort: try to publish without cover
      if (!thumbMediaId) {
        console.warn('[WeChat] No cover image available, publishing without cover')
        showCoverPic = 0
        thumbMediaId = ''
      }

      // 5. Create draft
      const draftTitle = title || article.title || '未命名'
      // Digest strict 120 char limit (WeChat 45004)
      const rawDigest = (article as any).summary || (article as any).seo_title || digest || ''
      const finalDigest = rawDigest.length > 120
        ? rawDigest.substring(0, 117) + '...'
        : rawDigest
      const author = account.author || undefined
      const draftResult = await createDraft(token, {
        title: draftTitle,
        content: processedHtml,
        digest: finalDigest,
        thumb_media_id: thumbMediaId,
        author,
        show_cover_pic: showCoverPic,
      })

      // 6. Create publish log
      await PublishLog.create({
        article_id: article.id,
        platform_id: null, // WeChat server-side, not extension-based
        account_id: account.id,
        status: 'success',
        draft_media_id: draftResult.media_id,
        published_at: new Date(),
      })

      results.push({
        account_id: account.id,
        account_name: account.name,
        status: 'success',
        media_id: draftResult.media_id,
      })
    } catch (err: any) {
      console.error(`[WeChat] Publish failed for account ${account.name}:`, err)

      await PublishLog.create({
        article_id: article.id,
        platform_id: null,
        account_id: account.id,
        status: 'failed',
        error_message: err instanceof WechatApiError
          ? `[${err.errcode}] ${err.message}`
          : err.message || '未知错误',
      })

      results.push({
        account_id: account.id,
        account_name: account.name,
        status: 'failed',
        error: err.message || '发布失败',
      })
    }
  }

  // If at least one account succeeded, mark article as published
  const anySuccess = results.some(r => r.status === 'success')
  if (anySuccess && article.status !== 'published') {
    await article.update({ status: 'published' })
  }

  ctx.body = { code: 200, data: { results } }
})

// ---- Preview: Markdown → WeChat-compatible HTML ----

wechatRoutes.post('/preview-html', async (ctx) => {
  const { markdown, template_id, author, title: customTitle } = ctx.request.body as any

  if (!markdown?.trim()) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供 Markdown 内容' }
    return
  }

  try {
    const result = convertMarkdown(markdown)
    let finalHtml: string

    if (template_id) {
      const { HtmlTemplate } = await import('../models/HtmlTemplate')
      const tpl = await HtmlTemplate.findByPk(template_id)
      if (tpl) {
        const { renderWithTemplate } = await import('../services/template-renderer')
        finalHtml = renderWithTemplate(
          tpl.html_content,
          markdown,
          customTitle || result.title || '',
          author || '',
        )
      } else {
        finalHtml = postProcessForWechat(result.html)
      }
    } else {
      finalHtml = postProcessForWechat(result.html)
    }

    ctx.body = {
      code: 200,
      data: {
        html: finalHtml,
        title: customTitle || result.title,
        digest: result.digest,
        images: result.images,
      },
    }
  } catch (err: any) {
    ctx.status = 500
    ctx.body = { code: 500, message: err.message || '转换失败' }
  }
})

function postProcessForWechat(html: string): string {
  let result = html
  // div → section (WeChat compatibility)
  result = result.replace(/<div/g, '<section').replace(/<\/div>/g, '</section>')
  // Add first-line indent to paragraphs
  result = result.replace(/<p\s/g, '<p style="text-indent: 2em;" ')
  result = result.replace(/<p>/g, '<p style="text-indent: 2em;">')
  // Compress whitespace
  result = result.replace(/\n\s*\n/g, '\n')
  return result
}
