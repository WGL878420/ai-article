// backend/src/platforms/zip-download/constraints.ts
import { PlatformConstraints } from '../types'

export const zipConstraints: PlatformConstraints = {
  outputFormat: 'markdown',
  title: { maxChars: 0 },
  summary: { maxChars: 0 },
  content: { maxChars: null },
  cover: { required: false, width: 0, height: 0 },
  links: { allowExternal: true, keepDomains: [] },
  images: { maxCount: null },
}
