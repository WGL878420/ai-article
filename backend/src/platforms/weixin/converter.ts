// backend/src/platforms/weixin/converter.ts
// Migrated from services/wechat-converter.ts
import { marked } from 'marked'

const INLINE_STYLES = `
<style>
  h1 { font-size: 22px; font-weight: bold; margin: 1em 0 0.5em; line-height: 1.4; }
  h2 { font-size: 18px; font-weight: bold; margin: 0.8em 0 0.4em; line-height: 1.4; }
  h3 { font-size: 16px; font-weight: bold; margin: 0.6em 0 0.3em; line-height: 1.4; }
  p { font-size: 15px; line-height: 1.75; margin: 0.8em 0; color: #333; }
  img { max-width: 100%; height: auto; display: block; margin: 1em auto; border-radius: 4px; }
  blockquote { border-left: 4px solid #4F46E5; padding: 0.5em 1em; margin: 1em 0; background: #F5F3FF; color: #555; }
  code { background: #F3F4F6; padding: 2px 6px; border-radius: 3px; font-size: 14px; font-family: monospace; }
  pre { background: #1E293B; color: #E2E8F0; padding: 1em; border-radius: 6px; overflow-x: auto; font-size: 13px; line-height: 1.6; }
  pre code { background: none; padding: 0; color: inherit; }
  ul, ol { padding-left: 1.5em; }
  li { font-size: 15px; line-height: 1.75; margin: 0.3em 0; }
  hr { border: none; border-top: 1px solid #E5E7EB; margin: 1.5em 0; }
  table { border-collapse: collapse; width: 100%; margin: 1em 0; }
  th, td { border: 1px solid #E5E7EB; padding: 8px 12px; text-align: left; }
  th { background: #F9FAFB; font-weight: 600; }
  strong { font-weight: 600; }
  em { font-style: italic; }
</style>
`

function stripExternalLinks(html: string): string {
  return html.replace(/<a\s+(?:[^>]*?\s+)?href="([^"]*)"[^>]*>(.*?)<\/a>/gi, (_match, href, text) => {
    if (href && (href.includes('weixin.qq.com') || href.includes('mp.weixin.qq.com'))) {
      return _match
    }
    return text
  })
}

export function convertMarkdownToWechatHtml(markdown: string): string {
  let html = marked.parse(markdown, { breaks: true }) as string
  html = stripExternalLinks(html)
  html = INLINE_STYLES + html
  return html
}
