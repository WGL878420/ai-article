// backend/src/platforms/zhihu/constraints.ts
import { PlatformConstraints } from '../types'

export const zhihuConstraints: PlatformConstraints = {
  outputFormat: 'html',
  title: { maxChars: 0 },
  summary: { maxChars: 0 },
  content: { maxChars: null },
  cover: { required: false, width: 0, height: 0 },
  links: { allowExternal: true, keepDomains: [] },
  images: { maxCount: null },
}
