// backend/src/platforms/types.ts

export type Capability = 'article' | 'draft' | 'image_upload' | 'tags' | 'cover' | 'categories'
export type PublishMethod = 'server-api' | 'browser-extension' | 'local'
export type OutputFormat = 'html' | 'markdown' | 'lake' | 'draftjs' | 'custom' | 'plaintext'

export interface PlatformConstraints {
  outputFormat: OutputFormat
  title: { maxChars: number }
  summary: { maxChars: number }
  content: { maxChars: number | null }
  cover: { required: boolean; width: number; height: number }
  links: { allowExternal: boolean; keepDomains: string[] }
  images: { maxCount: number | null }
}

export interface PreprocessOptions {
  noImages?: boolean
  noLinks?: boolean
}

export interface ArticleData {
  id: number
  title: string
  content: string
  summary: string
  cover_image: string
  tags: string
}

export interface AccountData {
  id: number
  platform_id: number
  label: string
  auth_type: string
  credentials: string
  session_key: string
  platform_config: Record<string, any>
}

export interface PublishOptions {
  draftOnly?: boolean
  [key: string]: any
}

export interface PublishResult {
  success: boolean
  postId?: string
  postUrl?: string
  draftOnly: boolean
  error?: string
}

export interface PublishTask {
  articleId: number
  platformId: number
  accountId: number
  content: string
  title: string
  options: PublishOptions
}

export interface PlatformAdapter {
  id: string
  name: string
  icon: string
  homepage: string
  capabilities: Capability[]
  constraints: PlatformConstraints
  publishMethod: PublishMethod

  preprocess(markdown: string, options?: PreprocessOptions): string
  publishViaAPI?(article: ArticleData, account: AccountData, options?: PublishOptions): Promise<PublishResult>
  createPublishTask?(article: ArticleData, account: AccountData): Promise<PublishTask>
  exportLocally?(article: ArticleData): Promise<{ buffer: Buffer; filename: string }>
  uploadImage(imageUrl: string): Promise<{ url: string }>
  skipImageDomains: string[]
}
