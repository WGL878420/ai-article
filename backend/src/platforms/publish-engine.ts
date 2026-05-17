// backend/src/platforms/publish-engine.ts
import { getAdapterOrThrow } from './registry'
import { ArticleData, AccountData, PublishOptions, PublishResult } from './types'

export async function executePublish(
  platformId: string,
  article: ArticleData,
  account: AccountData,
  options?: PublishOptions
): Promise<PublishResult> {
  const adapter = getAdapterOrThrow(platformId)

  if (adapter.publishMethod === 'local') {
    throw new Error('Local platforms use exportLocally() instead of executePublish()')
  }

  if (adapter.publishMethod === 'server-api' && adapter.publishViaAPI) {
    return adapter.publishViaAPI(article, account, options)
  }

  if (adapter.publishMethod === 'browser-extension' && adapter.createPublishTask) {
    const task = adapter.createPublishTask(article, account)
    return {
      success: true,
      postId: undefined,
      postUrl: undefined,
      draftOnly: true,
    }
  }

  throw new Error(`Platform "${platformId}" has no executable publish method`)
}

export async function preprocessForPlatform(
  platformId: string,
  markdown: string
): Promise<{ content: string; constraintViolations: string[] }> {
  const adapter = getAdapterOrThrow(platformId)
  const content = adapter.preprocess(markdown)
  const violations: string[] = []

  const { constraints } = adapter
  if (constraints.content.maxChars && markdown.length > constraints.content.maxChars) {
    violations.push(`正文超出字数限制: ${markdown.length}/${constraints.content.maxChars}`)
  }

  return { content, constraintViolations: violations }
}
