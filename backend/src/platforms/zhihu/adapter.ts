// backend/src/platforms/zhihu/adapter.ts
import { PlatformAdapter, ArticleData, AccountData, PublishTask, Capability } from '../types'
import { zhihuConstraints } from './constraints'

export class ZhihuAdapter implements PlatformAdapter {
  id = 'zhihu'
  name = '知乎'
  icon = 'https://static.zhihu.com/static/favicon.ico'
  homepage = 'https://www.zhihu.com'
  capabilities: Capability[] = ['article', 'draft', 'image_upload', 'tags', 'cover']
  constraints = zhihuConstraints
  publishMethod = 'browser-extension' as const
  skipImageDomains = ['zhimg.com', 'pic1.zhimg.com', 'pic2.zhimg.com', 'pic3.zhimg.com', 'pic4.zhimg.com']

  preprocess(markdown: string): string {
    return markdown
  }

  async createPublishTask(article: ArticleData, account: AccountData): Promise<PublishTask> {
    return {
      articleId: article.id,
      platformId: 0,
      accountId: account.id,
      content: article.content,
      title: article.title,
      options: { draftOnly: true },
    }
  }

  async uploadImage(imageUrl: string): Promise<{ url: string }> {
    return { url: imageUrl }
  }
}

export const zhihuAdapter = new ZhihuAdapter()
