// backend/src/platforms/zip-download/adapter.ts
import { PlatformAdapter, ArticleData, Capability } from '../types'
import { zipConstraints } from './constraints'
import JSZip from 'jszip'

export class ZipAdapter implements PlatformAdapter {
  id = 'zip-download'
  name = 'Markdown 压缩包'
  icon = ''
  homepage = ''
  capabilities: Capability[] = ['article']
  constraints = zipConstraints
  publishMethod = 'local' as const
  skipImageDomains: string[] = []

  preprocess(markdown: string): string {
    return markdown
  }

  async exportLocally(article: ArticleData): Promise<{ buffer: Buffer; filename: string }> {
    const zip = new JSZip()
    const titleHeading = article.content.startsWith('# ')
      ? article.content
      : `# ${article.title}\n\n${article.content}`
    zip.file('article.md', titleHeading)

    const safeName = article.title
      .replace(/[<>:"/\\|?*]/g, '_')
      .replace(/[\x00-\x1f]/g, '')
      .replace(/\.+$/, '')
      .substring(0, 200) || 'article'

    const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
    return { buffer, filename: `${safeName}.zip` }
  }

  async uploadImage(imageUrl: string): Promise<{ url: string }> {
    return { url: imageUrl }
  }
}

export const zipAdapter = new ZipAdapter()
