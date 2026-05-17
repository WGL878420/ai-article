import * as cheerio from 'cheerio'
import { browserCrawlArticle, browserCrawlSogouWechat, browserSearchViaSogou, browserSearchViaBaidu } from './browser-crawl-service'

export interface CrawledArticle {
  title: string
  content: string         // cleaned HTML
  markdown: string        // converted to markdown
  author: string
  digest: string
  publishTime: string
  coverImage: string
  sourceUrl: string
  wordCount: number
}

export interface SearchResultItem {
  title: string
  url: string
  author: string
  digest: string
  coverImage: string
  publishTime: string
  source: string
}

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

export async function crawlWechatArticle(url: string): Promise<CrawledArticle> {
  if (!url.includes('mp.weixin.qq.com')) {
    throw new Error('目前仅支持微信公众号文章链接（mp.weixin.qq.com）')
  }

  const resp = await fetch(url, {
    headers: { 'User-Agent': UA },
    redirect: 'follow',
  })

  if (!resp.ok) {
    throw new Error(`请求失败：HTTP ${resp.status}`)
  }

  const html = await resp.text()
  return parseWechatHtml(html, url)
}

export function parseWechatHtml(html: string, sourceUrl: string): CrawledArticle {
  const $ = cheerio.load(html)

  // Title: multiple possible selectors
  const title =
    $('#activity-name').text().trim() ||
    $('h1.rich_media_title').text().trim() ||
    $('meta[property="og:title"]').attr('content')?.trim() ||
    $('title').text().replace(/-.*$/, '').trim() ||
    ''

  // Author
  const author =
    $('#js_name').text().trim() ||
    $('a#js_name').text().trim() ||
    $('meta[property="og:article:author"]').attr('content')?.trim() ||
    $('meta[name="author"]').attr('content')?.trim() ||
    ''

  // Digest / description
  const digest =
    $('meta[property="og:description"]').attr('content')?.trim() ||
    $('meta[name="description"]').attr('content')?.trim() ||
    ''

  // Cover image
  const coverImage =
    $('meta[property="og:image"]').attr('content')?.trim() ||
    $('meta[name="twitter:image"]').attr('content')?.trim() ||
    ''

  // Publish time (embedded in script or meta)
  let publishTime = ''
  const timeMatch = html.match(/var\s+ct\s*=\s*"(\d+)"/) ||
    html.match(/var\s+publish_time\s*=\s*"([^"]+)"/)
  if (timeMatch) {
    const ts = parseInt(timeMatch[1], 10)
    if (ts > 1e9 && ts < 1e11) {
      publishTime = new Date(ts * 1000).toISOString()
    } else {
      publishTime = timeMatch[1]
    }
  }

  // Content: the rich_media_content div
  const $content = $('#js_content')
  if (!$content.length) {
    throw new Error('无法提取文章内容，可能文章已删除或需要验证')
  }

  // Clean up the content
  $content.find('script, style, iframe, .qr_code_pc, .reward_area, .like_area').remove()
  $content.find('[data-src]').each((_, el) => {
    const dataSrc = $(el).attr('data-src')
    if (dataSrc && !$(el).attr('src')) {
      $(el).attr('src', dataSrc)
    }
  })

  const contentHtml = $content.html()?.trim() || ''
  const markdown = htmlToMarkdown($, $content)
  const wordCount = markdown.replace(/\s+/g, '').length

  return {
    title,
    content: contentHtml,
    markdown,
    author,
    digest,
    publishTime,
    coverImage,
    sourceUrl,
    wordCount,
  }
}

function htmlToMarkdown($: cheerio.CheerioAPI, $root: cheerio.Cheerio<any>): string {
  const lines: string[] = []

  function processNode(node: any, depth: number = 0) {
    const $el = $(node)
    const tag = node.tagName?.toLowerCase()

    if (node.type === 'text') {
      const text = $(node).text().trim()
      if (text) lines.push(text)
      return
    }

    if (!tag) return

    switch (tag) {
      case 'h1':
        lines.push(`\n# ${$el.text().trim()}\n`)
        break
      case 'h2':
        lines.push(`\n## ${$el.text().trim()}\n`)
        break
      case 'h3':
        lines.push(`\n### ${$el.text().trim()}\n`)
        break
      case 'h4':
        lines.push(`\n#### ${$el.text().trim()}\n`)
        break
      case 'p': {
        const text = $el.text().trim()
        if (text) lines.push(`\n${text}\n`)
        break
      }
      case 'blockquote': {
        const text = $el.text().trim()
        if (text) lines.push(`\n> ${text.replace(/\n/g, '\n> ')}\n`)
        break
      }
      case 'strong':
      case 'b':
        lines.push(`**${$el.text().trim()}**`)
        break
      case 'em':
      case 'i':
        lines.push(`*${$el.text().trim()}*`)
        break
      case 'ul':
        $el.children('li').each((_, li) => {
          lines.push(`- ${$(li).text().trim()}`)
        })
        lines.push('')
        break
      case 'ol':
        $el.children('li').each((idx, li) => {
          lines.push(`${idx + 1}. ${$(li).text().trim()}`)
        })
        lines.push('')
        break
      case 'img': {
        const src = $el.attr('src') || $el.attr('data-src') || ''
        const alt = $el.attr('alt') || ''
        if (src) lines.push(`\n![${alt}](${src})\n`)
        break
      }
      case 'br':
        lines.push('')
        break
      case 'hr':
        lines.push('\n---\n')
        break
      case 'pre':
      case 'code': {
        const code = $el.text().trim()
        if (tag === 'pre' || code.includes('\n')) {
          lines.push(`\n\`\`\`\n${code}\n\`\`\`\n`)
        } else if (code) {
          lines.push(`\`${code}\``)
        }
        break
      }
      default:
        // Recurse into container elements like div, section, span
        $el.contents().each((_, child) => processNode(child, depth + 1))
        break
    }
  }

  $root.contents().each((_, child) => processNode(child))

  return lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

async function resolveRedirectUrl(url: string): Promise<string> {
  try {
    const resp = await fetch(url, {
      headers: { 'User-Agent': UA },
      redirect: 'manual',
    })
    const location = resp.headers.get('location')
    if (location && location !== url) return location
    if (resp.status >= 200 && resp.status < 400) {
      const html = await resp.text()
      const metaRefresh = html.match(/<meta[^>]+http-equiv=["']refresh["'][^>]+url=["']([^"']+)["']/i)
      if (metaRefresh) return metaRefresh[1]
      const jsRedirect = html.match(/window\.location(?:\.href)?\s*=\s*["']([^"']+)["']/)
      if (jsRedirect) return jsRedirect[1]
    }
  } catch { /* fall through */ }
  return url
}

export async function crawlGenericArticle(url: string): Promise<CrawledArticle> {
  const isSearchPage = (u: string) =>
    /^https?:\/\/(www\.)?baidu\.com\/s\?/.test(u) || u.includes('sogou.com/web?')

  if (isSearchPage(url)) {
    throw new Error('这是搜索引擎链接，请粘贴真实的文章链接（如 mp.weixin.qq.com/s/xxx）')
  }

  let finalUrl = url
  if (url.includes('weixin.sogou.com/link') || (url.includes('sogou.com/link') && url.includes('weixin'))) {
    console.log('[crawl] Sogou WeChat link detected, using browser crawl...')
    try {
      const result = await browserCrawlSogouWechat(url)
      if (result.resolvedUrl.includes('mp.weixin.qq.com') && (result.title || result.markdown.length > 50)) {
        return {
          title: result.title,
          content: result.content,
          markdown: result.markdown,
          author: result.author,
          digest: result.digest,
          publishTime: '',
          coverImage: '',
          sourceUrl: result.resolvedUrl,
          wordCount: result.markdown.replace(/\s+/g, '').length,
        }
      }
      if (result.title || result.markdown.length > 50) {
        return {
          title: result.title,
          content: result.content,
          markdown: result.markdown,
          author: result.author,
          digest: result.digest,
          publishTime: '',
          coverImage: '',
          sourceUrl: url,
          wordCount: result.markdown.replace(/\s+/g, '').length,
        }
      }
    } catch (err) {
      console.error('[crawl] Sogou WeChat browser crawl failed:', err)
    }
    throw new Error('搜狗微信反爬拦截，请点击「打开原文」在浏览器中查看，复制微信文章链接后粘贴到输入框中解析')
  }

  if (url.includes('sogou.com/link') || url.includes('baidu.com/link')) {
    finalUrl = await resolveRedirectUrl(url)
    console.log('[crawl] Resolved redirect:', url, '->', finalUrl)
    if (finalUrl.includes('antispider') || finalUrl === url) {
      console.log('[crawl] Redirect blocked, trying browser crawl...')
      try {
        const browserResult = await browserCrawlArticle(url)
        if (browserResult.title || browserResult.markdown.length > 50) {
          return {
            title: browserResult.title,
            content: browserResult.content,
            markdown: browserResult.markdown,
            author: browserResult.author,
            digest: browserResult.digest,
            publishTime: '',
            coverImage: '',
            sourceUrl: url,
            wordCount: browserResult.markdown.replace(/\s+/g, '').length,
          }
        }
      } catch (err) {
        console.error('[crawl] Browser crawl also failed:', err)
      }
      throw new Error('搜索引擎反爬拦截，请手动在浏览器中打开原文，复制真实链接后粘贴到输入框中')
    }
  }

  if (finalUrl.includes('mp.weixin.qq.com')) {
    return crawlWechatArticle(finalUrl)
  }

  // Platform-specific crawlers
  const juejinMatch = finalUrl.match(/juejin\.cn\/post\/(\d+)/)
  if (juejinMatch) {
    try {
      const result = await crawlJuejinArticle(juejinMatch[1])
      if (result.title || result.markdown) return result
    } catch { /* fallback */ }
  }

  const zhihuArticleMatch = finalUrl.match(/zhuanlan\.zhihu\.com\/p\/(\d+)/)
  if (zhihuArticleMatch) {
    try {
      const result = await crawlZhihuArticle(zhihuArticleMatch[1])
      if (result.title || result.markdown) return result
    } catch { /* fallback */ }
  }

  if (finalUrl.includes('blog.csdn.net') || finalUrl.includes('csdn.net/article')) {
    try {
      const result = await crawlCSDNArticle(finalUrl)
      if (result.title || result.markdown) return result
    } catch { /* fallback */ }
  }

  if (finalUrl.includes('toutiao.com/group') || finalUrl.includes('toutiao.com/article') || finalUrl.includes('toutiao.com/a')) {
    try {
      const result = await crawlToutiaoArticle(finalUrl)
      if (result.title || result.markdown) return result
    } catch { /* fallback */ }
  }

  let resp: Response
  try {
    resp = await fetch(finalUrl, {
      headers: { 'User-Agent': UA },
      redirect: 'follow',
    })
  } catch {
    console.log('[crawl] Fetch failed, trying browser...')
    const browserResult = await browserCrawlArticle(finalUrl)
    return {
      title: browserResult.title,
      content: browserResult.content,
      markdown: browserResult.markdown,
      author: browserResult.author,
      digest: browserResult.digest,
      publishTime: '',
      coverImage: '',
      sourceUrl: url,
      wordCount: browserResult.markdown.replace(/\s+/g, '').length,
    }
  }

  if (!resp.ok) {
    console.log(`[crawl] HTTP ${resp.status}, trying browser fallback...`)
    try {
      const browserResult = await browserCrawlArticle(finalUrl)
      if (browserResult.title || browserResult.markdown.length > 50) {
        return {
          title: browserResult.title,
          content: browserResult.content,
          markdown: browserResult.markdown,
          author: browserResult.author,
          digest: browserResult.digest,
          publishTime: '',
          coverImage: '',
          sourceUrl: url,
          wordCount: browserResult.markdown.replace(/\s+/g, '').length,
        }
      }
    } catch { /* browser also failed */ }
    throw new Error(`请求失败：HTTP ${resp.status}`)
  }

  const html = await resp.text()
  const $ = cheerio.load(html)

  const title =
    $('meta[property="og:title"]').attr('content')?.trim() ||
    $('h1').first().text().trim() ||
    $('title').text().trim() ||
    ''

  const author =
    $('meta[name="author"]').attr('content')?.trim() ||
    $('meta[property="article:author"]').attr('content')?.trim() ||
    ''

  const digest =
    $('meta[property="og:description"]').attr('content')?.trim() ||
    $('meta[name="description"]').attr('content')?.trim() ||
    ''

  const coverImage =
    $('meta[property="og:image"]').attr('content')?.trim() ||
    ''

  const contentSelectors = [
    '#js_content', '.rich_media_content',
    'article', '.article-content', '.post-content', '.entry-content',
    '.Post-RichTextContainer', '.RichContent-inner',
    '.article-detail .article-content', '.markdown-body', '.article_content',
    '.post_body', '.Post-Main', '.PostIndex-content',
    '.content', 'main',
    '#content', '.main-content', '[role="main"]',
  ]
  let $content: cheerio.Cheerio<any> | null = null
  for (const sel of contentSelectors) {
    const $c = $(sel)
    if ($c.length && $c.text().trim().length > 100) {
      $content = $c
      break
    }
  }
  if (!$content) $content = $('body')

  $content.find('script, style, nav, header, footer, .sidebar, .comment, .ad, .recommend, .related, .share-bar').remove()

  const contentHtml = $content.html()?.trim() || ''
  const markdown = htmlToMarkdown($, $content)

  if (markdown.length < 50 && contentHtml.length < 200) {
    console.log('[crawl] Fetch got minimal content, trying browser fallback...')
    try {
      const browserResult = await browserCrawlArticle(finalUrl)
      if (browserResult.markdown.length > 50 || browserResult.content.length > 200) {
        return {
          title: browserResult.title || title,
          content: browserResult.content,
          markdown: browserResult.markdown,
          author: browserResult.author || author,
          digest: browserResult.digest || digest,
          publishTime: '',
          coverImage,
          sourceUrl: url,
          wordCount: browserResult.markdown.replace(/\s+/g, '').length,
        }
      }
    } catch (err) {
      console.error('[crawl] Browser fallback failed:', err)
    }
  }

  return {
    title,
    content: contentHtml,
    markdown,
    author,
    digest,
    publishTime: '',
    coverImage,
    sourceUrl: url,
    wordCount: markdown.replace(/\s+/g, '').length,
  }
}

// ── Platform-specific article crawlers ──

async function crawlCSDNArticle(url: string): Promise<CrawledArticle> {
  const resp = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' })
  if (!resp.ok) throw new Error(`CSDN 请求失败: ${resp.status}`)
  const html = await resp.text()
  const $ = cheerio.load(html)

  const title = $('h1.title-article').text().trim() || $('h1').first().text().trim() || $('title').text().trim()
  const author = $('.follow-nickName, .user-name').first().text().trim()
  const $content = $('#content_views, .article_content, #article_content')
  $content.find('script, style, .hide-article-box, .comment-box').remove()

  const contentHtml = $content.html()?.trim() || ''
  const markdown = htmlToMarkdown($, $content)

  return {
    title, content: contentHtml, markdown, author,
    digest: $('meta[name="description"]').attr('content')?.trim() || '',
    publishTime: $('.time, .article-bar-top span').first().text().trim(),
    coverImage: $('meta[property="og:image"]').attr('content')?.trim() || '',
    sourceUrl: url,
    wordCount: markdown.replace(/\s+/g, '').length,
  }
}

async function crawlToutiaoArticle(url: string): Promise<CrawledArticle> {
  const idMatch = url.match(/(?:group|article|a|i)\/(\d+)/)
  if (!idMatch) throw new Error('无法提取头条文章 ID')
  const articleId = idMatch[1]

  const mobileUA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'
  const resp = await fetch(`https://m.toutiao.com/i${articleId}/info/`, {
    headers: { 'User-Agent': mobileUA },
  })
  if (!resp.ok) throw new Error(`头条 API 请求失败: ${resp.status}`)
  const json = await resp.json() as any
  if (!json.success || !json.data) throw new Error('头条 API 返回空数据')

  const data = json.data
  const contentHtml = data.content || ''
  const $c = cheerio.load(contentHtml)
  $c('script, style').remove()
  const markdown = htmlToMarkdown($c, $c.root())

  return {
    title: data.title || '',
    content: contentHtml,
    markdown,
    author: data.detail_source || data.media_name || '',
    digest: (data.abstract || '').slice(0, 200),
    publishTime: data.publish_time ? new Date(data.publish_time * 1000).toISOString() : '',
    coverImage: '',
    sourceUrl: url,
    wordCount: markdown.replace(/\s+/g, '').length,
  }
}

async function crawlJuejinArticle(articleId: string): Promise<CrawledArticle> {
  const resp = await fetch(`https://api.juejin.cn/content_api/v1/article/detail`, {
    method: 'POST',
    headers: { 'User-Agent': UA, 'Content-Type': 'application/json' },
    body: JSON.stringify({ article_id: articleId }),
  })
  if (!resp.ok) throw new Error(`掘金 API 请求失败: ${resp.status}`)
  const json = await resp.json() as any
  const info = json?.data?.article_info || {}
  const user = json?.data?.author_user_info || {}
  const content = info.mark_content || info.content || ''

  return {
    title: info.title || '',
    content: content,
    markdown: content,
    author: user.user_name || '',
    digest: (info.brief_content || '').slice(0, 200),
    publishTime: info.ctime ? new Date(parseInt(info.ctime) * 1000).toISOString() : '',
    coverImage: info.cover_image || '',
    sourceUrl: `https://juejin.cn/post/${articleId}`,
    wordCount: content.replace(/[#*`>\-\s]/g, '').length,
  }
}

async function crawlZhihuArticle(articleId: string): Promise<CrawledArticle> {
  const resp = await fetch(`https://www.zhihu.com/api/v4/articles/${articleId}`, {
    headers: { 'User-Agent': UA },
  })
  if (!resp.ok) throw new Error(`知乎 API 请求失败: ${resp.status}`)
  const json = await resp.json() as any
  const content = json.content || ''

  return {
    title: json.title || '',
    content: content,
    markdown: content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
    author: json.author?.name || '',
    digest: (json.excerpt || '').slice(0, 200),
    publishTime: json.created ? new Date(json.created * 1000).toISOString() : '',
    coverImage: json.image_url || '',
    sourceUrl: `https://zhuanlan.zhihu.com/p/${articleId}`,
    wordCount: content.replace(/<[^>]*>/g, '').replace(/\s+/g, '').length,
  }
}

// ── Multi-platform article search ──

export async function searchArticles(
  keyword: string,
  platform: string = 'wechat',
  page: number = 1,
  sort: string = 'relevance',
): Promise<SearchResultItem[]> {
  try {
    switch (platform) {
      case 'wechat':
        return await searchWechat(keyword, page, sort)
      case 'juejin':
        return await searchJuejin(keyword, page)
      case 'csdn':
        return await searchCSDN(keyword, page)
      case 'toutiao':
        return await searchToutiao(keyword, page)
      case 'bilibili':
        return await searchBilibili(keyword, page)
      case 'baidu':
        return await searchBaidu(keyword, page)
      case 'zhihu':
        return await searchZhihu(keyword, page)
      case '36kr':
        return await search36kr(keyword, page)
      default:
        return await searchBaidu(keyword, page)
    }
  } catch (err: any) {
    console.error(`[Search/${platform}] Error:`, err)
    if (err.message?.includes('验证码') || err.message?.includes('反爬')) {
      throw err
    }
    return []
  }
}

async function searchWechat(keyword: string, page: number, sort: string = 'relevance'): Promise<SearchResultItem[]> {
  const sortParam = sort === 'time' ? '&sort=1' : ''
  const url = `https://weixin.sogou.com/weixin?type=2&query=${encodeURIComponent(keyword)}&page=${page}${sortParam}`
  try {
    const resp = await fetch(url, {
      headers: {
        'User-Agent': UA,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9',
        'Referer': 'https://weixin.sogou.com/',
      },
    })
    if (!resp.ok) return []
    const html = await resp.text()
    if (html.includes('VerifyCode') || html.includes('验证码')) {
      console.warn('[searchWechat] 搜狗触发验证码，请稍后再试')
      throw new Error('搜狗微信搜索触发了验证码，请稍后再试（通常等待几分钟即可恢复）')
    }
    const $ = cheerio.load(html)
    const results: SearchResultItem[] = []

    $('ul.news-list li, .news-list2 li, div.txt-box').each((_, el) => {
      const $el = $(el)
      const $a = $el.find('h3 a, .tit a').first()
      const title = $a.text().trim()
      const href = $a.attr('href') || ''
      const digest = $el.find('p.txt-info, .txt-info').text().trim()
      const author = $el.find('a.account, .s-p a[href*="gzh"]').first().text().trim()
        || $el.find('.account').text().trim()
      const img = $el.find('img').first().attr('src') || ''

      let publishTime = ''
      const elHtml = $.html(el)
      const tsMatch = elHtml.match(/timeConvert\('(\d+)'\)/)
      if (tsMatch) {
        const ts = parseInt(tsMatch[1], 10)
        if (ts > 1e9) publishTime = new Date(ts * 1000).toISOString()
      }

      if (title && href) {
        results.push({
          title: cleanHtmlTags(title),
          url: href.startsWith('http') ? href : `https://weixin.sogou.com${href}`,
          author,
          digest: cleanHtmlTags(digest).slice(0, 200),
          coverImage: img.startsWith('//') ? `https:${img}` : img,
          publishTime,
          source: 'wechat',
        })
      }
    })

    const seen = new Set<string>()
    const unique = results.filter(r => {
      if (seen.has(r.title)) return false
      seen.add(r.title)
      return true
    })

    if (sort === 'time') {
      unique.sort((a, b) => {
        const ta = a.publishTime ? new Date(a.publishTime).getTime() : 0
        const tb = b.publishTime ? new Date(b.publishTime).getTime() : 0
        return tb - ta
      })
    }

    return unique
  } catch (err: any) {
    console.error('[Search/WeChat] Error:', err)
    if (err.message?.includes('验证码') || err.message?.includes('反爬')) throw err
    return []
  }
}

async function searchCSDN(keyword: string, page: number): Promise<SearchResultItem[]> {
  const url = `https://so.csdn.net/api/v3/search?q=${encodeURIComponent(keyword)}&t=blog&p=${page}&s=0&tm=0&lv=-1&ft=0&l=&u=&ct=-1&pnt=-1&ry=-1&ss=-1&dct=-1&vt=-1&fst=-1&ra=-1&kb=all&ud=-1&wt=-1&dr=-1&er=-1&dt=-1&rg=-1`
  try {
    const resp = await fetch(url, {
      headers: { 'User-Agent': UA, 'Accept': 'application/json', 'Referer': 'https://so.csdn.net/' },
    })
    if (!resp.ok) return []
    const json = await resp.json() as any
    const items = json.result_vos || []
    return items.slice(0, 15).map((item: any) => ({
      title: cleanHtmlTags(item.title || ''),
      url: item.url || '',
      author: item.nickname || '',
      digest: cleanHtmlTags(item.description || '').slice(0, 200),
      coverImage: item.pic_url || '',
      publishTime: item.create_time_str || '',
      source: 'csdn',
    })).filter((r: SearchResultItem) => r.title && r.url)
  } catch (err) {
    console.error('[Search/CSDN] Error:', err)
    return []
  }
}

async function searchToutiao(keyword: string, _page: number): Promise<SearchResultItem[]> {
  const url = `https://so.toutiao.com/search?keyword=${encodeURIComponent(keyword)}&pd=information&dvpf=pc`
  try {
    const resp = await fetch(url, { headers: { 'User-Agent': UA } })
    if (!resp.ok) return []
    const html = await resp.text()

    const results: SearchResultItem[] = []
    const scriptRegex = /<script[^>]*>(.*?)<\/script>/gs
    let match: RegExpExecArray | null
    while ((match = scriptRegex.exec(html)) !== null) {
      const s = match[1]
      if (s.length < 3000 || !s.includes('"article_url"')) continue
      try {
        const d = JSON.parse(s) as any
        const data = d.data || {}
        const title = data.title || ''
        const articleUrl = data.article_url || data.ttsearch_msite_url || ''
        if (!title || !articleUrl) continue
        results.push({
          title: cleanHtmlTags(title),
          url: articleUrl,
          author: data.source || data.media_name || '',
          digest: cleanHtmlTags(data.abstract || '').slice(0, 200),
          coverImage: data.middle_image_url || '',
          publishTime: '',
          source: 'toutiao',
        })
      } catch { /* not valid JSON, skip */ }
    }
    return results.slice(0, 15)
  } catch (err) {
    console.error('[Search/Toutiao] Error:', err)
    return []
  }
}

let lastSogouTime = 0
const SOGOU_COOLDOWN = 3000

async function searchViaSogou(keyword: string, site: string, source: string): Promise<SearchResultItem[]> {
  const now = Date.now()
  const wait = SOGOU_COOLDOWN - (now - lastSogouTime)
  if (wait > 0) await new Promise(r => setTimeout(r, wait))
  lastSogouTime = Date.now()

  const query = site ? `${keyword} site:${site}` : keyword
  const url = `https://www.sogou.com/web?query=${encodeURIComponent(query)}`
  try {
    const resp = await fetch(url, {
      headers: {
        'User-Agent': UA,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Referer': 'https://www.sogou.com/',
      },
    })
    if (!resp.ok) return []
    const html = await resp.text()
    if (html.includes('antispider') || html.includes('VerifyCode') || html.includes('验证码')) {
      console.warn(`[Search/Sogou] Antispider/验证码 triggered for ${source}`)
      throw new Error('搜狗搜索触发了反爬验证，请稍后再试')
    }
    const $ = cheerio.load(html)
    const results: SearchResultItem[] = []

    $('div.vrwrap, div.rb').each((_, el) => {
      const $el = $(el)
      const $a = $el.find('h3 a, .vr-title a, .pt a').first()
      const title = $a.text().trim()
      let href = $a.attr('href') || ''
      if (href && !href.startsWith('http')) href = `https://www.sogou.com${href}`
      const digest = $el.find('.str_info, .star-wiki, .space-txt, .text-layout').text().trim()

      if (title && href && !title.includes('搜狗站长平台')) {
        results.push({
          title: cleanHtmlTags(title),
          url: href,
          author: '',
          digest: cleanHtmlTags(digest).slice(0, 200),
          coverImage: '',
          publishTime: '',
          source,
        })
      }
    })

    return results.slice(0, 15)
  } catch (err) {
    console.error(`[Search/Sogou/${source}] Error:`, err)
    return []
  }
}

async function searchWithSogouFallback(keyword: string, site: string, source: string): Promise<SearchResultItem[]> {
  let results = await searchViaSogou(keyword, site, source)
  if (results.length === 0) {
    console.log(`[Search/${source}] Sogou fetch failed, trying browser...`)
    try {
      const browserResults = await browserSearchViaSogou(keyword, site, source)
      results = browserResults.map(r => ({
        ...r, author: '', coverImage: '', publishTime: '',
      }))
    } catch (err) {
      console.error(`[Search/${source}] Browser fallback also failed:`, err)
    }
  }
  return results
}

async function searchBilibili(keyword: string, _page: number): Promise<SearchResultItem[]> {
  return searchWithSogouFallback(keyword, 'bilibili.com', 'bilibili')
}

async function searchBaidu(keyword: string, _page: number): Promise<SearchResultItem[]> {
  let results = await searchViaSogou(keyword, '', 'baidu')
  if (results.length === 0) {
    try {
      const browserResults = await browserSearchViaBaidu(keyword, 'baidu')
      results = browserResults.map(r => ({ ...r, author: '', coverImage: '', publishTime: '' }))
    } catch { /* ignore */ }
  }
  return results
}

async function searchZhihu(keyword: string, _page: number): Promise<SearchResultItem[]> {
  return searchWithSogouFallback(keyword, 'zhihu.com', 'zhihu')
}

async function search36kr(keyword: string, _page: number): Promise<SearchResultItem[]> {
  return searchWithSogouFallback(keyword, '36kr.com', '36kr')
}

async function searchJuejin(keyword: string, page: number): Promise<SearchResultItem[]> {
  try {
    const resp = await fetch('https://api.juejin.cn/search_api/v1/search', {
      method: 'POST',
      headers: {
        'User-Agent': UA,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id_type: 0,
        key_word: keyword,
        cursor: String((page - 1) * 10),
        limit: 10,
        search_type: 0,
        sort_type: 0,
      }),
    })
    if (!resp.ok) return []
    const json = await resp.json() as any
    const items = json.data || []

    return items.map((item: any) => {
      const info = item.result_model?.article_info || {}
      const user = item.result_model?.author_user_info || {}
      return {
        title: cleanHtmlTags(info.title || ''),
        url: `https://juejin.cn/post/${info.article_id}`,
        author: user.user_name || '',
        digest: cleanHtmlTags(info.brief_content || '').slice(0, 200),
        coverImage: info.cover_image || '',
        publishTime: info.ctime ? new Date(parseInt(info.ctime) * 1000).toISOString() : '',
        source: 'juejin',
      } as SearchResultItem
    }).filter((r: SearchResultItem) => r.title)
  } catch {
    return []
  }
}

function cleanHtmlTags(str: string): string {
  return str.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/gi, ' ').trim()
}
