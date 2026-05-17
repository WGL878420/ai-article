// backend/src/platforms/wordpress/adapter.ts
import { PlatformAdapter, ArticleData, AccountData, PublishOptions, PublishResult, Capability } from '../types'
import { wordpressConstraints } from './constraints'
import { wpNewPost } from './xmlrpc-client'

export class WordPressAdapter implements PlatformAdapter {
  id = 'wordpress'
  name = 'WordPress'
  icon = ''
  homepage = ''
  capabilities: Capability[] = ['article', 'draft', 'categories', 'tags']
  constraints = wordpressConstraints
  publishMethod = 'server-api' as const
  skipImageDomains: string[] = []

  preprocess(markdown: string): string {
    return markdown
  }

  async publishViaAPI(article: ArticleData, account: AccountData, options?: PublishOptions): Promise<PublishResult> {
    try {
      const creds = typeof account.credentials === 'string'
        ? JSON.parse(account.credentials)
        : account.credentials

      const { postId, postUrl } = await wpNewPost(
        { url: creds.url, username: creds.username, password: creds.password },
        {
          title: article.title,
          content: article.content,
          status: options?.draftOnly !== false ? 'draft' : 'publish',
        }
      )
      return {
        success: true,
        postId,
        postUrl,
        draftOnly: options?.draftOnly !== false,
      }
    } catch (e: any) {
      return { success: false, error: e.message, draftOnly: true }
    }
  }

  async uploadImage(imageUrl: string): Promise<{ url: string }> {
    return { url: imageUrl }
  }
}

export const wordpressAdapter = new WordPressAdapter()
