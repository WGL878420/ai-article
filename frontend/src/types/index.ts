// ===== 平台 =====
export interface Platform {
  id: number
  name: string
  type: string
  auth_status: 'unauthorized' | 'authorized' | 'expired'
  auth_info: string | null
  status: 'enabled' | 'disabled'
  last_auth_at: string | null
  createdAt: string
  updatedAt: string
}

// ===== 文章 =====
export interface Article {
  id: number
  title: string
  content: string | null
  summary: string | null
  tags: string | null
  status: 'draft' | 'published' | 'failed'
  model_id: number | null
  style_id: number | null
  article_type: string | null
  prompt: string | null
  seo_title: string | null
  cover_image: string | null
  total_tokens: number
  total_cost: number
  read_time: number | null
  createdAt: string
  updatedAt: string
}

// ===== 文本模型 =====
export interface TextModel {
  id: number
  name: string
  provider: string
  model_name: string
  base_url: string | null
  api_key: string | null
  price_per_1m_input: number
  price_per_1m_output: number
  status: 'enabled' | 'disabled'
  temperature: number
  max_tokens: number
  top_p: number
  top_k: number | null
  presence_penalty: number
  frequency_penalty: number
  createdAt: string
  updatedAt: string
}

// ===== 图片模型 =====
export interface ImageModel {
  id: number
  name: string
  provider: 'openai' | 'stability' | 'minimax' | 'custom'
  model_name: string
  base_url: string | null
  api_key: string | null
  default_size: string
  default_style: string | null
  price_per_image: number
  status: 'enabled' | 'disabled'
  createdAt: string
  updatedAt: string
}

// ===== 热搜项 =====
export interface HotItem {
  id: string
  title: string
  source: string
  热度: number
  rank: number
  url: string
}

// ===== 写作向导步骤 =====
export type WizardStep = 'topic' | 'outline' | 'write' | 'finish'

export interface WizardStepMeta {
  id: WizardStep
  title: string
  description: string
}

export const WIZARD_STEPS: WizardStepMeta[] = [
  { id: 'topic', title: '选题', description: '选择主题与类型' },
  { id: 'write', title: '写作', description: 'AI 生成与编辑' },
  { id: 'finish', title: '完成', description: '检查与发布' },
]

// ===== 文章类型 =====
export interface ArticleType {
  id: number
  name: string
  description: string
  structure_template: string
  writing_prompt: string
  seo_prompt: string
  icon: string
  sort_order: number
  is_default: boolean
}

// ===== 写作风格 =====
export interface WritingStyle {
  id: number
  name: string
  description: string
  prompt_template: string
  is_default: boolean
}

// ===== 发布记录 =====
export interface PublishLog {
  id: number
  article_id: number
  platform_id: number
  account_id: number | null
  status: 'pending' | 'success' | 'failed'
  platform_url: string | null
  draft_media_id: string | null
  error_message: string | null
  retry_count: number
}

// ===== 创意生成模型（歌词/音乐） =====
export interface CreativeModel {
  id: number
  name: string
  provider: string
  model_type: 'lyrics' | 'music'
  model_name: string
  base_url: string | null
  api_key: string | null
  lyrics_mode: string | null
  audio_sample_rate: number | null
  audio_bitrate: number | null
  audio_format: string | null
  status: 'enabled' | 'disabled'
  createdAt: string
  updatedAt: string
}

// ===== 微信账号 (deprecated — use PlatformAccount) =====
export interface WechatAccount {
  id: number
  name: string
  appid: string
  secret: string
  author: string | null
  status: 'enabled' | 'disabled'
  createdAt: string
  updatedAt: string
}

// ===== 平台（通用） =====
export interface PlatformConstraints {
  outputFormat: string
  title: { maxChars: number }
  summary: { maxChars: number }
  content: { maxChars: number | null }
  cover: { required: boolean; width: number; height: number }
  links: { allowExternal: boolean; keepDomains: string[] }
  images: { maxCount: number | null }
}

export interface PlatformInfo {
  id: number
  name: string
  type: string
  publish_method: 'server-api' | 'browser-extension' | 'local'
  constraints: PlatformConstraints | null
  status: 'enabled' | 'disabled'
}

export interface PlatformAccount {
  id: number
  platform_id: number
  label: string
  auth_type: 'api_credentials' | 'browser_session' | 'none'
  auth_status: string
  status: 'enabled' | 'disabled'
  platform_config: Record<string, any> | null
  last_auth_at: string | null
}

export interface PublishResult {
  platform_type: string
  success: boolean
  postId?: string
  postUrl?: string
  error?: string
}

export interface ArticlePlatform {
  id: number
  article_id: number
  platform_id: number
}

// ===== 文档协同 =====
export interface CollabUser {
  id: number
  nickname: string
  avatar_color: string
  license_id: string | null
  createdAt: string
  updatedAt: string
}

export interface CollabDocument {
  id: number
  title: string
  yjs_state: null
  html_blocks: { raw?: string; filename?: string } | null
  created_by: number | null
  status: 'active' | 'archived'
  creator?: CollabUser | null
  createdAt: string
  updatedAt: string
}

export interface CollabComment {
  id: number
  doc_id: number
  user_id: number | null
  content: string
  selection: { from: number; to: number; text?: string } | null
  parent_id: number | null
  resolved: boolean
  user?: CollabUser | null
  replies?: CollabComment[]
  createdAt: string
  updatedAt: string
}

export interface CollabVersion {
  id: number
  doc_id: number
  version: number
  snapshot: Record<string, any> | null
  created_by: number | null
  creator?: CollabUser | null
  createdAt: string
}

export interface CollabOperation {
  id: number
  doc_id: number
  user_id: number | null
  op_type: 'edit' | 'comment_add' | 'comment_reply' | 'comment_resolve' | 'version_save' | 'version_restore' | 'html_block_edit' | 'create'
  summary: string
  content_diff: string | null
  selection: Record<string, any> | null
  comment_id: number | null
  user?: CollabUser | null
  createdAt: string
}
