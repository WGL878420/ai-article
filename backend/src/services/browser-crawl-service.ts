/* Playwright-free stubs — all browser-based features gracefully degrade */

export interface BrowserCrawlResult {
  title: string
  content: string
  markdown: string
  author: string
  digest: string
  sourceUrl: string
}

export interface BrowserSearchResult {
  title: string
  url: string
  digest: string
  source: string
}

export async function closeBrowser() { /* noop */ }

export async function browserCrawlArticle(url: string): Promise<BrowserCrawlResult> {
  throw new Error('浏览器爬取不可用（Playwright 未启用），请使用直接链接')
}

export async function browserCrawlSogouWechat(url: string): Promise<BrowserCrawlResult & { resolvedUrl: string }> {
  throw new Error('搜狗微信浏览器爬取不可用（Playwright 未启用）')
}

export async function browserSearchViaSogou(
  keyword: string,
  site?: string,
  source: string = 'search',
): Promise<BrowserSearchResult[]> {
  return []
}

export async function browserSearchViaBaidu(keyword: string, source: string = 'baidu'): Promise<BrowserSearchResult[]> {
  return []
}

export async function browserResolveRedirect(url: string): Promise<string> {
  return url
}
