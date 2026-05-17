// backend/src/platforms/weixin/adapter.ts
import { PlatformAdapter, ArticleData, AccountData, PublishOptions, PublishResult, Capability } from '../types'
import { weixinConstraints } from './constraints'
import * as WechatApi from './wechat-api'
import { convertMarkdown } from '../../services/wechat-converter'
import fs from 'fs'
import path from 'path'
import os from 'os'

const PUBLIC_DIR = path.resolve(__dirname, '../../../public')

export class WeixinAdapter implements PlatformAdapter {
  id = 'weixin'
  name = '微信公众号'
  icon = 'https://mp.weixin.qq.com/favicon.ico'
  homepage = 'https://mp.weixin.qq.com'
  capabilities: Capability[] = ['article', 'draft', 'image_upload', 'cover']
  constraints = weixinConstraints
  publishMethod = 'server-api' as const
  skipImageDomains = ['mmbiz.qpic.cn', 'mmbiz.qlogo.cn']

  preprocess(markdown: string): string {
    return convertMarkdown(markdown).html
  }

  async publishViaAPI(article: ArticleData, account: AccountData, options?: PublishOptions): Promise<PublishResult> {
    try {
      let appid: string, secret: string

      if (account.credentials) {
        const creds = typeof account.credentials === 'string'
          ? JSON.parse(account.credentials)
          : account.credentials
        appid = creds.appid
        secret = creds.secret
      } else {
        return { success: false, error: '未配置 API 凭证 (appid/secret)', draftOnly: true }
      }

      if (!appid || !secret) {
        return { success: false, error: 'API 凭证不完整 (需要 appid 和 secret)', draftOnly: true }
      }

      const token = await WechatApi.getAccessToken(appid, secret)

      // Convert markdown and extract images
      const { html: rawHtml, images: imagePaths } = convertMarkdown(article.content)

      // Upload inline images to WeChat and replace URLs
      let processedHtml = rawHtml
      for (const imgSrc of imagePaths) {
        try {
          const imgPath = path.join(PUBLIC_DIR, imgSrc)
          if (fs.existsSync(imgPath)) {
            const wechatUrl = await WechatApi.uploadImage(token, imgPath)
            processedHtml = processedHtml.replace(imgSrc, wechatUrl)
          }
        } catch (e: any) {
          console.warn('[WeChat] Failed to upload inline image:', imgSrc, e.message)
        }
      }

      // Upload cover image
      let thumbMediaId = ''
      if (article.cover_image) {
        thumbMediaId = await uploadCoverToWechat(token, article.cover_image)
      }
      if (!thumbMediaId) {
        thumbMediaId = await createAndUploadPlaceholder(token)
      }

      const result = await WechatApi.createDraft(token, {
        title: article.title,
        content: processedHtml,
        digest: (article.summary || '').substring(0, 120),
        author: (account.platform_config as any)?.author || '',
        thumb_media_id: thumbMediaId || undefined,
        show_cover_pic: article.cover_image ? 1 : 0,
      })

      const draftUrl = `https://mp.weixin.qq.com/cgi-bin/appmsg?t=media/appmsg_edit&action=edit&type=77&appmsgid=${result.media_id}&token=${token}&lang=zh_CN`

      return {
        success: true,
        postId: result.media_id,
        postUrl: draftUrl,
        draftOnly: options?.draftOnly !== false,
      }
    } catch (e: any) {
      return {
        success: false,
        error: e.message || '微信公众号发布失败',
        draftOnly: true,
      }
    }
  }

  async uploadImage(imageUrl: string): Promise<{ url: string }> {
    return { url: imageUrl }
  }
}

async function uploadCoverToWechat(token: string, coverImage: string): Promise<string> {
  if (!coverImage.startsWith('http')) {
    const localPath = path.join(PUBLIC_DIR, coverImage)
    if (fs.existsSync(localPath)) {
      return await WechatApi.uploadCoverImage(token, localPath)
    }
    return ''
  }

  try {
    const res = await fetch(coverImage)
    if (!res.ok) return ''
    const tmpFile = path.join(os.tmpdir(), `wechat-cover-${Date.now()}.png`)
    fs.writeFileSync(tmpFile, Buffer.from(await res.arrayBuffer()))
    const mediaId = await WechatApi.uploadCoverImage(token, tmpFile)
    try { fs.unlinkSync(tmpFile) } catch {}
    return mediaId
  } catch {
    return ''
  }
}

async function createAndUploadPlaceholder(token: string): Promise<string> {
  try {
    const buf = WechatApi.createMinimalPng(900, 383)
    const tmpFile = path.join(os.tmpdir(), `wechat-ph-${Date.now()}.png`)
    fs.writeFileSync(tmpFile, buf)
    const mediaId = await WechatApi.uploadCoverImage(token, tmpFile)
    try { fs.unlinkSync(tmpFile) } catch {}
    return mediaId
  } catch {
    return ''
  }
}

export const weixinAdapter = new WeixinAdapter()
