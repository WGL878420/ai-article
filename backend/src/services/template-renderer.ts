import { marked } from 'marked'

/**
 * Renders user Markdown content with an AIWriteX-style HTML template.
 *
 * AIWriteX templates are complete example articles (no {{placeholders}}).
 * Strategy:
 *   1. Extract hero header (the section containing <h1>) — keep layout, swap title text
 *   2. Extract footer decoration (section containing "THE END" etc.)
 *   3. Extract inline style patterns from template body elements (h2, p, etc.)
 *   4. Convert user Markdown → HTML and apply extracted styles
 *   5. Assemble: outer-wrapper > hero > content-section > footer > close-wrapper
 */

interface StyleMap {
  h2: string
  h3: string
  p: string
  blockquote: string
  ul: string
  ol: string
  li: string
  code: string
  pre: string
  img: string
  hr: string
  table: string
  th: string
  td: string
}

const DEFAULT_STYLES: StyleMap = {
  h2: 'font-size:20px;font-weight:700;margin:24px 0 12px;line-height:1.4;color:#333;',
  h3: 'font-size:17px;font-weight:600;margin:20px 0 8px;line-height:1.4;color:#444;',
  p: 'font-size:16px;line-height:1.8;margin:0 0 16px;color:#555;',
  blockquote: 'border-left:4px solid #4F46E5;padding:12px 16px;margin:16px 0;background:#F5F3FF;color:#555;border-radius:0 8px 8px 0;',
  ul: 'padding-left:1.5em;margin:12px 0;',
  ol: 'padding-left:1.5em;margin:12px 0;',
  li: 'font-size:16px;line-height:1.8;margin:4px 0;color:#555;',
  code: 'background:#F3F4F6;padding:2px 6px;border-radius:3px;font-size:14px;font-family:monospace;',
  pre: 'background:#1E293B;color:#E2E8F0;padding:16px;border-radius:8px;overflow-x:auto;font-size:13px;line-height:1.6;margin:16px 0;',
  img: 'max-width:100%;height:auto;display:block;margin:16px auto;border-radius:8px;',
  hr: 'border:none;border-top:1px solid #E5E7EB;margin:24px 0;',
  table: 'border-collapse:collapse;width:100%;margin:16px 0;',
  th: 'border:1px solid #E5E7EB;padding:10px 14px;text-align:left;background:#F9FAFB;font-weight:600;',
  td: 'border:1px solid #E5E7EB;padding:10px 14px;text-align:left;',
}

export function renderWithTemplate(
  templateHtml: string,
  markdown: string,
  title: string,
  _author: string,
): string {
  const wrapperStyle = extractWrapperStyle(templateHtml)
  const heroBlock = extractHeroBlock(templateHtml)
  const footerBlock = extractFooterBlock(templateHtml)
  const styles = extractStyles(templateHtml)

  const heroWithTitle = heroBlock
    ? injectTitleIntoHero(heroBlock, title)
    : buildFallbackHero(title)

  const contentHtml = convertAndStyleMarkdown(markdown, styles)

  return [
    `<section style="${wrapperStyle}">`,
    heroWithTitle,
    `<section style="padding:0 16px;margin-bottom:24px;">`,
    contentHtml,
    `</section>`,
    footerBlock || '',
    '</section>',
  ].join('\n')
}

function extractWrapperStyle(html: string): string {
  const m = html.match(/<section\s+style="([^"]*max-width[^"]*)"/)
  return m?.[1] || 'max-width:680px;margin:0 auto;box-sizing:border-box;'
}

/**
 * Find the section that contains <h1> — this is the hero/header block.
 * Walk backward from <h1> to find the nearest enclosing <section>, then
 * find its matching </section>.
 */
function extractHeroBlock(html: string): string | null {
  const h1Idx = html.indexOf('<h1')
  if (h1Idx < 0) return null

  let depth = 0
  let start = -1
  for (let i = h1Idx - 1; i >= 0; i--) {
    if (html.substring(i, i + 10) === '</section>') depth++
    if (html.substring(i, i + 8) === '<section') {
      if (depth > 0) { depth--; continue }
      start = i
      break
    }
  }
  if (start < 0) return null

  depth = 0
  for (let i = start; i < html.length; i++) {
    if (html.substring(i, i + 8) === '<section') depth++
    if (html.substring(i, i + 10) === '</section>') {
      depth--
      if (depth <= 0) {
        return html.substring(start, i + 10)
      }
    }
  }
  return null
}

/**
 * Extract footer: find the innermost balanced section group that wraps "THE END".
 * Go back from the marker to find the nearest <section> that starts a footer block,
 * then find its matching close.
 */
function extractFooterBlock(html: string): string | null {
  const markers = ['THE END', 'the end', '— END —', '·  END  ·']
  for (const marker of markers) {
    const idx = html.indexOf(marker)
    if (idx < 0) continue

    // Walk back to find the nearest enclosing <section> (not the outermost wrapper)
    let start = -1
    let depth = 0
    for (let i = idx - 1; i >= 0; i--) {
      if (html.substring(i, i + 10) === '</section>') depth++
      if (html.substring(i, i + 8) === '<section') {
        if (depth > 0) { depth--; continue }
        start = i
        break
      }
    }
    if (start < 0) continue

    // Find the matching close from start
    depth = 0
    for (let i = start; i < html.length; i++) {
      if (html.substring(i, i + 8) === '<section') depth++
      if (html.substring(i, i + 10) === '</section>') {
        depth--
        if (depth <= 0) {
          return html.substring(start, i + 10)
        }
      }
    }
  }
  return null
}

function extractStyles(html: string): StyleMap {
  const heroEnd = findHeroEnd(html)
  const body = heroEnd > 0 ? html.substring(heroEnd) : html

  function findFirst(tag: string): string | null {
    const re = new RegExp(`<${tag}[^>]*?\\sstyle="([^"]+)"`, 'i')
    const m = body.match(re)
    return m?.[1] || null
  }

  function findBodyP(): string | null {
    const matches = [...body.matchAll(/<p[^>]*?\sstyle="([^"]+)"/gi)]
    // Skip the first <p> in body (may still be hero subtitle), use second if available
    if (matches.length >= 2) return matches[1]?.[1] || null
    return matches[0]?.[1] || null
  }

  return {
    h2: findFirst('h2') || DEFAULT_STYLES.h2,
    h3: findFirst('h3') || DEFAULT_STYLES.h3,
    p: findBodyP() || DEFAULT_STYLES.p,
    blockquote: findFirst('blockquote') || DEFAULT_STYLES.blockquote,
    ul: findFirst('ul') || DEFAULT_STYLES.ul,
    ol: findFirst('ol') || DEFAULT_STYLES.ol,
    li: findFirst('li') || DEFAULT_STYLES.li,
    code: findFirst('code') || DEFAULT_STYLES.code,
    pre: findFirst('pre') || DEFAULT_STYLES.pre,
    img: findFirst('img') || DEFAULT_STYLES.img,
    hr: findFirst('hr') || DEFAULT_STYLES.hr,
    table: findFirst('table') || DEFAULT_STYLES.table,
    th: findFirst('th') || DEFAULT_STYLES.th,
    td: findFirst('td') || DEFAULT_STYLES.td,
  }
}

function findHeroEnd(html: string): number {
  const h1Close = html.indexOf('</h1>')
  if (h1Close < 0) return 0
  // Find end of the hero section (next </section> at depth 0 after h1's parent)
  let depth = 0
  for (let i = h1Close; i < html.length; i++) {
    if (html.substring(i, i + 8) === '<section') depth++
    if (html.substring(i, i + 10) === '</section>') {
      if (depth <= 0) return i + 10
      depth--
    }
  }
  return h1Close + 5
}

function injectTitleIntoHero(hero: string, title: string): string {
  if (!title) return hero
  let result = hero.replace(
    /(<h1[^>]*>)([\s\S]*?)(<\/h1>)/i,
    (_m, open, _content, close) => {
      const styledOpen = open.includes('style="')
        ? open.replace('style="', 'style="word-break:break-word;')
        : open.replace('<h1', '<h1 style="word-break:break-word;"')
      return `${styledOpen}${escapeHtml(title)}${close}`
    }
  )

  // Clear the hero subtitle text (first <p> after </h1>) to avoid stale template text
  const h1Close = result.indexOf('</h1>')
  if (h1Close > 0) {
    const afterH1 = result.substring(h1Close + 5)
    const pMatch = afterH1.match(/<p\s[^>]*>([\s\S]*?)<\/p>/)
    if (pMatch && pMatch[1].trim().length > 0) {
      result = result.replace(pMatch[0], pMatch[0].replace(pMatch[1], ''))
    }
  }

  return result
}

function buildFallbackHero(title: string): string {
  if (!title) return ''
  return `<section style="background:linear-gradient(135deg, #667eea 0%, #764ba2 100%);color:white;padding:28px 20px;text-align:center;border-radius:0 0 24px 24px;margin-bottom:24px;">
  <h1 style="margin:0;font-size:26px;line-height:1.3;font-weight:700;word-break:break-word;">${escapeHtml(title)}</h1>
</section>`
}

function convertAndStyleMarkdown(markdown: string, styles: StyleMap): string {
  const mdWithoutTitle = markdown.replace(/^#\s+.+\n?/, '')
  let html = marked.parse(mdWithoutTitle, { breaks: true }) as string

  html = html
    .replace(/<h2>/g, `<h2 style="${styles.h2}">`)
    .replace(/<h2 /g, `<h2 style="${styles.h2}" `)
    .replace(/<h3>/g, `<h3 style="${styles.h3}">`)
    .replace(/<h3 /g, `<h3 style="${styles.h3}" `)
    .replace(/<p>/g, `<p style="${styles.p}">`)
    .replace(/<p /g, `<p style="${styles.p}" `)
    .replace(/<blockquote>/g, `<blockquote style="${styles.blockquote}">`)
    .replace(/<ul>/g, `<ul style="${styles.ul}">`)
    .replace(/<ol>/g, `<ol style="${styles.ol}">`)
    .replace(/<li>/g, `<li style="${styles.li}">`)
    .replace(/<code>/g, `<code style="${styles.code}">`)
    .replace(/<pre>/g, `<pre style="${styles.pre}">`)
    .replace(/<img /g, `<img style="${styles.img}" `)
    .replace(/<hr>/g, `<hr style="${styles.hr}">`)
    .replace(/<hr \/>/g, `<hr style="${styles.hr}">`)
    .replace(/<table>/g, `<table style="${styles.table}">`)
    .replace(/<th>/g, `<th style="${styles.th}">`)
    .replace(/<th /g, `<th style="${styles.th}" `)
    .replace(/<td>/g, `<td style="${styles.td}">`)
    .replace(/<td /g, `<td style="${styles.td}" `)

  // Strip external links (WeChat rejects them)
  html = html.replace(/<a\s+(?:[^>]*?\s+)?href="([^"]*)"[^>]*>(.*?)<\/a>/gi,
    (_match, href, text) => {
      if (href?.includes('weixin.qq.com') || href?.includes('mp.weixin.qq.com')) return _match
      return text
    }
  )

  return html
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
