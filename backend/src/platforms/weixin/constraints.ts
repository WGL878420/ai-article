// backend/src/platforms/weixin/constraints.ts
import { PlatformConstraints } from '../types'

export const weixinConstraints: PlatformConstraints = {
  outputFormat: 'html',
  title: { maxChars: 64 },
  summary: { maxChars: 120 },
  content: { maxChars: null },
  cover: { required: true, width: 900, height: 383 },
  links: { allowExternal: false, keepDomains: ['mp.weixin.qq.com', 'weixin.qq.com'] },
  images: { maxCount: null },
}
