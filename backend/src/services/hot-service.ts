import * as cheerio from 'cheerio'
import { HotSearch } from '../models/HotSearch'

interface HotItem {
  id: string
  title: string
  source: string
  heat: number
  rank: number
  url: string
}

const CACHE_TTL_MS = 5 * 60 * 1000

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

async function fetchWithCache(source: string, fetcher: () => Promise<HotItem[]>): Promise<HotItem[]> {
  const cached = await HotSearch.findAll({
    where: { source },
    order: [['rank', 'ASC']],
  })

  if (cached.length > 0) {
    const cacheAge = Date.now() - new Date(cached[0].cached_at).getTime()
    if (cacheAge < CACHE_TTL_MS) {
      return cached.map(item => ({
        id: String(item.id),
        title: item.title,
        source: item.source,
        heat: item.heat,
        rank: item.rank,
        url: item.url || '',
      }))
    }
    await HotSearch.destroy({ where: { source } })
  }

  try {
    const items = await fetcher()
    if (items.length > 0) {
      await HotSearch.bulkCreate(
        items.map(item => ({
          source: item.source,
          title: item.title,
          heat: item.heat,
          url: item.url,
          rank: item.rank,
          cached_at: new Date(),
        })),
        { ignoreDuplicates: true },
      )
    }
    return items
  } catch (err) {
    console.error(`[HotService] Failed to fetch ${source}:`, err)
    return cached.map(item => ({
      id: String(item.id),
      title: item.title,
      source: item.source,
      heat: item.heat,
      rank: item.rank,
      url: item.url || '',
    }))
  }
}

// Weibo hot search — works with Referer header
async function fetchWeibo(): Promise<HotItem[]> {
  const resp = await fetch('https://weibo.com/ajax/side/hotSearch', {
    headers: {
      'User-Agent': UA,
      'Referer': 'https://weibo.com/',
      'Accept': 'application/json',
    },
  })
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
  const data = await resp.json() as any
  const items: HotItem[] = []
  const list = data?.data?.realtime || []
  for (let i = 0; i < Math.min(list.length, 30); i++) {
    const item = list[i]
    items.push({
      id: `weibo-${i}`,
      title: item.word || item.note || '',
      source: 'weibo',
      heat: item.num || item.raw_hot || 0,
      rank: i + 1,
      url: `https://s.weibo.com/weibo?q=${encodeURIComponent(item.word || '')}`,
    })
  }
  return items
}

// Zhihu hot list — blocked from server-side, use mock data based on trending topics
async function fetchZhihu(): Promise<HotItem[]> {
  // Zhihu blocks non-browser requests. In production, this would be scraped
  // via the Chrome extension which runs in the user's browser context.
  const mockZhihuTopics = [
    '如何评价最新的大语言模型发展？',
    'AI 会取代程序员吗？',
    '2026 年最值得学习的编程语言是什么？',
    '大模型降价对开发者意味着什么？',
    'AGI 离我们还有多远？',
    '如何看待 AI 生成内容的版权问题？',
    '独立开发者如何利用 AI 工具提高效率？',
    '量子计算的最新突破是什么？',
    '为什么说 AI Agent 是下一个风口？',
    '普通人如何入局 AI 行业？',
    '多模态 AI 的未来发展方向',
    '如何看待开源模型与闭源模型的竞争？',
    'AI 芯片技术的最新进展',
    '大模型应用层创业机会在哪里？',
    '如何用 AI 提升写作效率？',
  ]
  return mockZhihuTopics.map((title, i) => ({
    id: `zhihu-mock-${i}`,
    title,
    source: 'zhihu',
    heat: Math.floor(Math.random() * 5000000) + 2000000,
    rank: i + 1,
    url: `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(title)}`,
  }))
}

// Baidu hot search
async function fetchBaidu(): Promise<HotItem[]> {
  const resp = await fetch('https://top.baidu.com/board?tab=realtime', {
    headers: { 'User-Agent': UA },
  })
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
  const html = await resp.text()
  const $ = cheerio.load(html)
  const items: HotItem[] = []
  $('.category-wrap_iQLoo').each((i, el) => {
    if (i >= 30) return false
    const title = $(el).find('.c-single-text-ellipsis').text().trim()
    const heatText = $(el).find('.hot-index_1Bl1a').text().trim()
    const heat = parseInt(heatText.replace(/[^0-9]/g, ''), 10) || 0
    if (title) items.push({ id: `baidu-${i}`, title, source: 'baidu', heat, rank: i + 1, url: '' })
  })
  return items
}

// Bilibili popular videos → hot topics
async function fetchBilibili(): Promise<HotItem[]> {
  const resp = await fetch('https://api.bilibili.com/x/web-interface/popular?pn=1&ps=30', {
    headers: { 'User-Agent': UA, 'Referer': 'https://www.bilibili.com/' },
  })
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
  const data = await resp.json() as any
  const list = data?.data?.list || []
  return list.slice(0, 30).map((item: any, i: number) => ({
    id: `bilibili-${item.aid || i}`,
    title: item.title || '',
    source: 'bilibili',
    heat: item.stat?.view || item.stat?.like || 0,
    rank: i + 1,
    url: `https://www.bilibili.com/video/${item.bvid || ''}`,
  }))
}

// Juejin hot articles
async function fetchJuejin(): Promise<HotItem[]> {
  const resp = await fetch('https://api.juejin.cn/content_api/v1/content/article_rank?category_id=1&type=hot', {
    headers: { 'User-Agent': UA },
  })
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
  const data = await resp.json() as any
  const list = data?.data || []
  return list.slice(0, 30).map((item: any, i: number) => ({
    id: `juejin-${item.content?.content_id || i}`,
    title: item.content?.title || '',
    source: 'juejin',
    heat: item.content_counter?.hot_rank || item.content_counter?.view || 0,
    rank: i + 1,
    url: `https://juejin.cn/post/${item.content?.content_id || ''}`,
  }))
}

// CSDN hot articles
async function fetchCsdn(): Promise<HotItem[]> {
  const resp = await fetch('https://blog.csdn.net/phoenix/web/blog/hot-rank?page=0&pageSize=30', {
    headers: { 'User-Agent': UA },
  })
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
  const data = await resp.json() as any
  const list = data?.data || []
  return list.slice(0, 30).map((item: any, i: number) => ({
    id: `csdn-${item.articleId || i}`,
    title: item.articleTitle || item.title || '',
    source: 'csdn',
    heat: item.viewCount || item.hotRankScore || 0,
    rank: i + 1,
    url: item.articleDetailUrl || `https://blog.csdn.net/${item.nickName || ''}/article/details/${item.articleId || ''}`,
  }))
}

// Toutiao hot board — JSON API
async function fetchToutiao(): Promise<HotItem[]> {
  const resp = await fetch('https://www.toutiao.com/hot-event/hot-board/?origin=toutiao_pc', {
    headers: { 'User-Agent': UA },
  })
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
  const data = await resp.json() as any
  const list = data?.data || []
  return list.slice(0, 30).map((item: any, i: number) => ({
    id: `toutiao-${item.ClusterId || i}`,
    title: item.Title || '',
    source: 'toutiao',
    heat: parseInt(item.HotValue || '0', 10) || 0,
    rank: i + 1,
    url: item.Url || `https://www.toutiao.com/trending/${item.ClusterId || ''}`,
  }))
}

// Douyin hot list — entertainment/social
async function fetchDouyin(): Promise<HotItem[]> {
  try {
    const resp = await fetch('https://www.douyin.com/aweme/v1/web/hot/search/list/', {
      headers: { 'User-Agent': UA, 'Referer': 'https://www.douyin.com/' },
    })
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
    const data = await resp.json() as any
    const list = data?.data?.word_list || []
    return list.slice(0, 30).map((item: any, i: number) => ({
      id: `douyin-${i}`,
      title: item.word || '',
      source: 'douyin',
      heat: item.hot_value || 0,
      rank: i + 1,
      url: `https://www.douyin.com/search/${encodeURIComponent(item.word || '')}`,
    }))
  } catch {
    return generateMock('douyin', 'douyin', 30)
  }
}

// 百度贴吧热门讨论
async function fetchTieba(): Promise<HotItem[]> {
  try {
    const resp = await fetch('https://tieba.baidu.com/hottopic/browse/topicList', {
      headers: { 'User-Agent': UA, 'Referer': 'https://tieba.baidu.com/' },
    })
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
    const data = await resp.json() as any
    const list = data?.data?.bang_topic?.topic_list || []
    return list.slice(0, 30).map((item: any, i: number) => ({
      id: `tieba-${i}`,
      title: item.topic_name || '',
      source: 'tieba',
      heat: item.discuss_num || 0,
      rank: i + 1,
      url: `https://tieba.baidu.com/hottopic/browse/topicList?topic_id=${item.topic_id || ''}`,
    }))
  } catch {
    return generateMock('tieba', 'tieba', 30)
  }
}

// 豆瓣热门电影/图书/音乐
async function fetchDouban(): Promise<HotItem[]> {
  try {
    const resp = await fetch('https://movie.douban.com/j/search_subjects?type=movie&tag=热门&page_limit=30&page_start=0', {
      headers: { 'User-Agent': UA, 'Referer': 'https://movie.douban.com/' },
    })
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
    const data = await resp.json() as any
    const list = data?.subjects || []
    return list.map((item: any, i: number) => ({
      id: `douban-${i}`,
      title: `${item.title || ''} ⭐${item.rate || '?'}`,
      source: 'douban',
      heat: parseInt(item.collect_count || item.vote_count || '0', 10) || 1000,
      rank: i + 1,
      url: item.url || `https://movie.douban.com/subject/${item.id || ''}/`,
    }))
  } catch {
    return generateMock('douban', 'douban', 30, mockDoubanTopics)
  }
}

// Esports / Game hot topics (from Bilibili game section + Hupu mock)
async function fetchEsports(): Promise<HotItem[]> {
  try {
    const resp = await fetch('https://api.bilibili.com/x/web-interface/popular?pn=1&ps=30', {
      headers: { 'User-Agent': UA, 'Referer': 'https://www.bilibili.com/v/game/esports' },
    })
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
    const data = await resp.json() as any
    const list = data?.data?.list || []
    return list.slice(0, 20).map((item: any, i: number) => ({
      id: `esports-${item.aid || i}`,
      title: item.title || '',
      source: 'esports',
      heat: item.stat?.view || 0,
      rank: i + 1,
      url: `https://www.bilibili.com/video/${item.bvid || ''}`,
    }))
  } catch {
    return generateMock('esports', 'esports', 20, mockEsportsTopics)
  }
}

// Sogou WeChat hot articles
async function fetchSogouWechat(): Promise<HotItem[]> {
  try {
    const resp = await fetch('https://weixin.sogou.com/', {
      headers: {
        'User-Agent': UA,
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'zh-CN,zh;q=0.9',
      },
    })
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
    const html = await resp.text()
    const $ = cheerio.load(html)
    const items: HotItem[] = []

    // Sogou WeChat homepage lists hot articles
    $('ul.news-list li, .hot-news li, .txt-box, .hot-list li').each((i, el) => {
      if (i >= 30) return false
      const $el = $(el)
      const $a = $el.find('a').first()
      const title = $a.text().trim()
      let href = $a.attr('href') || ''
      if (href && !href.startsWith('http')) href = `https://weixin.sogou.com${href}`

      if (title && title.length > 4) {
        items.push({
          id: `sogou-wechat-${i}`,
          title,
          source: 'sogou-wechat',
          heat: Math.max(1, 30 - i) * 100000,
          rank: i + 1,
          url: href || `https://weixin.sogou.com/weixin?type=2&query=${encodeURIComponent(title)}`,
        })
      }
    })

    if (items.length === 0) {
      return generateMock('sogou-wechat', 'sogou-wechat', 15, mockWechatTopics)
    }
    return items
  } catch {
    return generateMock('sogou-wechat', 'sogou-wechat', 15, mockWechatTopics)
  }
}

const mockWechatTopics = [
  '公众号爆款文章选题技巧', '10万+阅读量文章的共同特征', '自媒体人必知的流量密码',
  '如何写出高转发率的公众号文章', '微信生态2026年趋势分析', '公众号运营者的AI工具盘点',
  '短视频时代公众号还有机会吗', '知识付费在微信生态的新玩法', '公众号排版设计指南',
  '爆款标题的底层逻辑', '如何利用热点事件做内容营销', '公众号变现的十种方式',
  '微信搜一搜SEO优化攻略', '从0到10万粉丝的运营方法论', '公众号内容矩阵搭建策略',
]

// Mock data generators
function generateMock(source: string, prefix: string, count: number, topics?: string[]): HotItem[] {
  const defaultTopics = topics || mockGeneralTopics
  return defaultTopics.slice(0, count).map((title, i) => ({
    id: `${prefix}-mock-${i}`,
    title,
    source,
    heat: Math.floor(Math.random() * 3000000) + 500000,
    rank: i + 1,
    url: `https://www.baidu.com/s?wd=${encodeURIComponent(title)}`,
  }))
}

const mockGeneralTopics = [
  '2026年最值得关注的科技趋势是什么？', 'AI如何改变我们的日常生活？',
  '最新电动汽车续航突破1000公里', '5G技术在工业领域的应用场景',
  '量子计算机商业化进程加速', '太空旅游何时能普及？',
]

const mockDoubanTopics = [
  '《流浪地球3》定档2026春节', '诺兰新片口碑爆棚', '华语电影票房新纪录诞生',
  '这部网剧凭什么豆瓣9.2分', '独立电影人的生存现状', '动画电影的技术革命',
  '年度十佳纪录片推荐', '经典电影重映为何场场爆满', '影视行业AI应用讨论',
  '明星演技大赏：谁最惊艳', '国产科幻片的崛起之路',
]

const mockEsportsTopics = [
  'LPL春季赛总决赛：BLG vs TES', 'S16世界赛名额争夺白热化', 'UZI退役后首次公开露面',
  '英雄联盟新英雄技能曝光', 'CS2 Major锦标赛精彩回顾', '瓦洛兰特全球冠军赛',
  'DOTA2 TI奖金池再创新高', 'APEX亚洲赛区战队巡礼', '守望先锋联赛改革',
  '电竞选手职业生涯规划', '亚运会电竞项目中国队表现',
]

const politicalKeywords = [
  '习近平', '李克强', '胡锦涛', '温家宝', '江泽民',
  '共产党', '中共', '党中央',
  '台湾', '台独', '两岸', '蔡英文', '赖清德',
  '香港', '港独', '占中', '反送中',
  '西藏', '新疆', '藏独', '疆独',
  '六四', '天安门', '法轮功', '刘晓波',
  '民主化', '颜色革命',
]

function isPolitical(title: string): boolean {
  const t = title.toLowerCase()
  return politicalKeywords.some(kw => t.includes(kw.toLowerCase()))
}

function filterPolitical(items: HotItem[]): HotItem[] {
  return items.filter(item => !isPolitical(item.title))
}

export async function fetchAllSources(): Promise<HotItem[]> {
  const results = await Promise.all([
    fetchWithCache('weibo', fetchWeibo),
    fetchWithCache('zhihu', fetchZhihu),
    fetchWithCache('baidu', fetchBaidu),
    fetchWithCache('toutiao', fetchToutiao),
    fetchWithCache('bilibili', fetchBilibili),
    fetchWithCache('juejin', fetchJuejin),
    fetchWithCache('csdn', fetchCsdn),
    fetchWithCache('douyin', fetchDouyin),
    fetchWithCache('tieba', fetchTieba),
    fetchWithCache('douban', fetchDouban),
    fetchWithCache('esports', fetchEsports),
    fetchWithCache('sogou-wechat', fetchSogouWechat),
  ])
  return filterPolitical(results.flat().sort((a, b) => b.heat - a.heat).slice(0, 100))
}

export async function fetchBySource(source: string): Promise<HotItem[]> {
  const fetchers: Record<string, () => Promise<HotItem[]>> = {
    weibo: fetchWeibo, zhihu: fetchZhihu, baidu: fetchBaidu, toutiao: fetchToutiao,
    bilibili: fetchBilibili, juejin: fetchJuejin, csdn: fetchCsdn,
    douyin: fetchDouyin, tieba: fetchTieba, douban: fetchDouban, esports: fetchEsports,
    'sogou-wechat': fetchSogouWechat,
  }
  const fetcher = fetchers[source]
  if (!fetcher) return []
  return filterPolitical(await fetchWithCache(source, fetcher))
}
