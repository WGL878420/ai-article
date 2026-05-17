<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useWizardStore } from '../stores/wizard'
import axios from 'axios'
import type { HotItem } from '../types'
import {
  Link, Search, FileText, Copy, PenLine, Loader2,
  ChevronDown, Sparkles, ArrowRight, ExternalLink, Clock, User, Hash,
  ListOrdered, Layout, Check, RefreshCw, ArrowLeft, Wand2, ChevronUp,
  Globe, Eye, X, Settings, BookOpen, Key, ChevronRight, AlertCircle,
  Flame,
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const wizard = useWizardStore()

// ── Workflow phases ──
type Phase = 'search' | 'preview' | 'topics' | 'rewrite'
const currentPhase = ref<Phase>('search')

// ══════════════════════════════════════════
//  Phase 1: Search — 3 tabs: hot / keyword / mptext
// ══════════════════════════════════════════

type SearchTab = 'hot' | 'keyword' | 'mptext'
const searchTab = ref<SearchTab>('hot')

// ── Hot topics state ──
const hotSources = ['全部', '微博', '百度', '头条', 'B站', '掘金', 'CSDN', '抖音', '贴吧', '豆瓣', '电竞', '知乎', '搜狗微信']
const activeHotSource = ref('全部')
const hotItems = ref<HotItem[]>([])
const hotLoading = ref(true)
const autoRefresh = ref(true)
const countdown = ref(1800)
let hotTimer: ReturnType<typeof setInterval> | null = null

const hotSourceMap: Record<string, string> = {
  '全部': 'all', '微博': 'weibo', '知乎': 'zhihu', '百度': 'baidu',
  '头条': 'toutiao', 'B站': 'bilibili', '掘金': 'juejin', 'CSDN': 'csdn',
  '抖音': 'douyin', '贴吧': 'tieba', '豆瓣': 'douban', '电竞': 'esports',
  '搜狗微信': 'sogou-wechat',
}

const hotSourceColors: Record<string, string> = {
  weibo: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400',
  zhihu: 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
  baidu: 'bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400',
  toutiao: 'bg-rose-50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400',
  bilibili: 'bg-pink-50 text-pink-700 dark:bg-pink-900/20 dark:text-pink-400',
  juejin: 'bg-sky-50 text-sky-700 dark:bg-sky-900/20 dark:text-sky-400',
  csdn: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400',
  douyin: 'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-900/20 dark:text-fuchsia-400',
  tieba: 'bg-lime-50 text-lime-700 dark:bg-lime-900/20 dark:text-lime-400',
  douban: 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400',
  esports: 'bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
  'sogou-wechat': 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400',
  wechat: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400',
}
const hotSourceLabels: Record<string, string> = {
  weibo: '微博', zhihu: '知乎', baidu: '百度', toutiao: '头条',
  bilibili: 'B站', juejin: '掘金', csdn: 'CSDN',
  douyin: '抖音', tieba: '贴吧', douban: '豆瓣', esports: '电竞',
  'sogou-wechat': '搜狗微信', wechat: '微信',
}

const hotFilterKeyword = ref('')

const filteredHotItems = computed(() => {
  let list = hotItems.value
  const kw = hotFilterKeyword.value.trim()
  if (kw) list = list.filter(i => i.title.toLowerCase().includes(kw.toLowerCase()))
  return list.slice(0, 30)
})

async function fetchHotData() {
  hotLoading.value = true
  try {
    const source = hotSourceMap[activeHotSource.value] || 'all'
    const res = await axios.get(`/api/hot?source=${source}`)
    const data = res.data.data
    if (data.items) {
      hotItems.value = data.items
    } else if (data.all) {
      const merged: HotItem[] = []
      for (const key of Object.keys(data.all)) merged.push(...data.all[key])
      hotItems.value = merged.sort((a, b) => (b.热度 || 0) - (a.热度 || 0))
    }
  } catch { /* offline */ }
  hotLoading.value = false
}

function mapSourceToPlatform(source: string): string {
  const m: Record<string, string> = {
    weibo: 'baidu', zhihu: 'zhihu', baidu: 'baidu',
    toutiao: 'toutiao', bilibili: 'bilibili', juejin: 'juejin',
    csdn: 'csdn', douyin: 'baidu', tieba: 'baidu', douban: 'baidu',
    esports: 'baidu', 'sogou-wechat': 'wechat',
  }
  return m[source] || 'baidu'
}

function shouldOpenExternal(url: string): boolean {
  return url.includes('sogou.com/link') || url.includes('sogou.com/web') ||
    url.includes('baidu.com/link') || url.includes('baidu.com/baidu') ||
    url.includes('baidu.com/s?') || url.includes('baidu.com/s#') ||
    url.includes('weixin.sogou.com')
}

function openExternal(url: string) {
  window.open(url, '_blank')
}

function openSearchResult(art: SearchResult) {
  if (shouldOpenExternal(art.url)) {
    window.open(art.url, '_blank')
  } else {
    viewHotArticle(art.url, art.title, art.source)
  }
}

function isHotSearchUrl(url: string): boolean {
  return url.includes('s.weibo.com/') || url.includes('toutiao.com/trending/') ||
    url.includes('search.bilibili.com/') || url.includes('tieba.baidu.com/f?') ||
    url.includes('douyin.com/search/') || url.includes('so.csdn.net/') ||
    url.includes('douban.com/search') || shouldOpenExternal(url)
}

function hotItemRewrite(item: HotItem) {
  const platform = mapSourceToPlatform(item.source)
  if (item.url && !isHotSearchUrl(item.url)) {
    fetchArticle(item.url, item.title)
  } else {
    searchKeyword.value = item.title
    searchPlatform.value = platform
    searchTab.value = 'keyword'
    nextTick(() => handleSearch())
  }
}

function hotItemWrite(item: HotItem) {
  router.push({ path: '/write', query: { topic: item.title, source: item.source } })
}

function formatHeat(h: number): string {
  if (!h || isNaN(h)) return '—'
  if (h >= 10000) return (h / 10000).toFixed(1) + '万'
  return String(h)
}

function toggleAutoRefresh() {
  autoRefresh.value = !autoRefresh.value
  if (autoRefresh.value) countdown.value = 1800
}

function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

// ── Hot topics preview modal ──
const showHotPreview = ref(false)
const hotPreviewLoading = ref(false)
interface HotPreviewData {
  title: string; content: string; sourceUrl: string
  author: string; publishTime: string; source: string
  wordCount: number; isFullHtml?: boolean
}
const hotPreviewArticle = ref<HotPreviewData | null>(null)
const hotPreviewIframe = ref<HTMLIFrameElement | null>(null)

async function viewHotArticle(url: string, title?: string, source?: string) {
  if (url && shouldOpenExternal(url)) {
    window.open(url, '_blank')
    return
  }

  showHotPreview.value = true
  hotPreviewLoading.value = true
  hotPreviewArticle.value = null

  try {
    let articleUrl = url && !isHotSearchUrl(url) ? url : ''

    if (!articleUrl && title) {
      const platform = mapSourceToPlatform(source || '')
      const res = await axios.get('/api/crawl/search', {
        params: { keyword: title, platform, page: 1, sort: 'relevance' },
      })
      const results = res.data.data || []
      if (results.length > 0) {
        const first = results[0]
        if (shouldOpenExternal(first.url)) {
          showHotPreview.value = false
          hotPreviewLoading.value = false
          window.open(first.url, '_blank')
          return
        }
        articleUrl = first.url
      }
    }

    if (!articleUrl) {
      hotPreviewArticle.value = null
      hotPreviewLoading.value = false
      return
    }

    if (articleUrl.includes('mp.weixin.qq.com')) {
      const dlRes = await axios.get('/api/crawl/mptext/download', { params: { url: articleUrl, format: 'html' } }).catch(() => null)
      if (dlRes?.data?.data?.content && dlRes.data.data.content.length > 100) {
        hotPreviewArticle.value = {
          title: title || '', content: dlRes.data.data.content, sourceUrl: articleUrl,
          author: '', publishTime: '', source: 'wechat', wordCount: 0, isFullHtml: true,
        }
        hotPreviewLoading.value = false
        return
      }
    }

    const res = await axios.post('/api/crawl/article', { url: articleUrl })
    const data = res.data.data
    hotPreviewArticle.value = {
      title: data.title || title || '',
      content: data.content || data.markdown || '',
      sourceUrl: articleUrl,
      author: data.author || '',
      publishTime: data.publishTime || '',
      source: source || '',
      wordCount: data.wordCount || 0,
      isFullHtml: !!data.content && /<!doctype\s+html|<html[\s>]/i.test(data.content),
    }
  } catch {
    hotPreviewArticle.value = null
  }
  hotPreviewLoading.value = false
}

function hotPreviewRewrite() {
  if (!hotPreviewArticle.value) return
  showHotPreview.value = false
  const url = hotPreviewArticle.value.sourceUrl
  if (url && !shouldOpenExternal(url)) {
    fetchArticle(url, hotPreviewArticle.value.title)
  } else {
    searchKeyword.value = hotPreviewArticle.value.title
    searchTab.value = 'keyword'
    nextTick(() => handleSearch())
  }
}

function onHotPreviewIframeLoad(e: Event) {
  const iframe = e.target as HTMLIFrameElement
  try {
    const h = iframe.contentDocument?.body?.scrollHeight
    if (h && h > 100) iframe.style.height = Math.min(h + 40, 2000) + 'px'
  } catch { /* cross-origin */ }
}

// ── Keyword search state ──
const searchKeyword = ref('')
const searchPlatform = ref('wechat')
const searchSort = ref('relevance')
const searching = ref(false)
const searchError = ref('')
const searchPage = ref(1)
const hasMoreSearchResults = ref(false)

interface SearchResult {
  title: string; url: string; author: string; digest: string
  coverImage: string; publishTime: string; source: string
}
const searchResults = ref<SearchResult[]>([])
const urlInput = ref('')

const platforms = [
  { id: 'wechat', label: '微信公众号', icon: '💬' },
  { id: 'juejin', label: '掘金', icon: '💎' },
  { id: 'csdn', label: 'CSDN', icon: '📝' },
  { id: 'toutiao', label: '头条', icon: '📰' },
  { id: 'zhihu', label: '知乎', icon: '🔵' },
  { id: 'bilibili', label: 'B站', icon: '📺' },
  { id: '36kr', label: '36氪', icon: '🚀' },
  { id: 'baidu', label: '百度', icon: '🔍' },
]

async function handleSearch(page: number = 1) {
  const kw = searchKeyword.value.trim()
  if (!kw) return
  searching.value = true
  searchError.value = ''
  if (page === 1) searchResults.value = []
  searchPage.value = page

  try {
    const res = await axios.get('/api/crawl/search', {
      params: { keyword: kw, platform: searchPlatform.value, page, sort: searchSort.value },
    })
    const newResults = res.data.data || []
    if (page === 1) {
      searchResults.value = newResults
    } else {
      searchResults.value = [...searchResults.value, ...newResults]
    }
    hasMoreSearchResults.value = newResults.length >= 10
    if (!searchResults.value.length) {
      searchError.value = '没有找到相关文章，试试换个平台或关键词'
    }
  } catch (err: any) {
    searchError.value = err.response?.data?.message || err.message || '搜索失败'
  } finally {
    searching.value = false
  }
}

function loadMoreSearchResults() {
  handleSearch(searchPage.value + 1)
}

const showLinkGuide = ref(false)
const linkGuideTitle = ref('')
const linkGuideUrl = ref('')

function closeLinkGuide() {
  showLinkGuide.value = false
  linkGuideTitle.value = ''
  linkGuideUrl.value = ''
}

function linkGuidePaste() {
  const url = urlInput.value.trim()
  if (url) {
    closeLinkGuide()
    fetchArticle(url, linkGuideTitle.value || undefined)
  }
}

async function searchResultRewrite(art: SearchResult) {
  if (!shouldOpenExternal(art.url)) {
    fetchArticle(art.url, art.title)
    return
  }

  // For sogou/baidu redirect links, show a guide dialog
  linkGuideTitle.value = art.title
  linkGuideUrl.value = art.url
  showLinkGuide.value = true
  searchTab.value = 'keyword'
}

// ── 微信公众号直连 state (mptext) ──
const mpKeyword = ref('')
const mpSearching = ref(false)
const mpError = ref('')

interface MptextStatus { configured: boolean; valid?: boolean; message?: string }
const mptextStatus = ref<MptextStatus>({ configured: false })
const showApiKeyDialog = ref(false)
const apiKeyInput = ref('')
const apiKeySaving = ref(false)

interface MpAccount {
  fakeid: string; nickname: string; alias: string
  round_head_img: string; service_type: number
}
const mpAccounts = ref<MpAccount[]>([])
const selectedAccount = ref<MpAccount | null>(null)

interface MpArticle {
  aid: string; title: string; link: string; digest: string
  cover: string; create_time: number; author_name?: string
}
const mpArticles = ref<MpArticle[]>([])
const mpArticlesLoading = ref(false)
const mpArticlesPage = ref(0)
const mpArticlesTotal = ref(0)

async function checkMptextStatus() {
  try {
    const res = await axios.get('/api/crawl/mptext/status')
    mptextStatus.value = res.data.data || { configured: false }
  } catch { mptextStatus.value = { configured: false } }
}

async function saveApiKey() {
  const key = apiKeyInput.value.trim()
  if (!key) return
  apiKeySaving.value = true
  mpError.value = ''
  try {
    await axios.post('/api/crawl/mptext/auth-key', { authKey: key })
    mptextStatus.value = { configured: true, valid: true }
    showApiKeyDialog.value = false
    apiKeyInput.value = ''
  } catch (err: any) {
    mpError.value = err.response?.data?.message || '密钥验证失败'
  } finally {
    apiKeySaving.value = false
  }
}

async function searchMpAccounts() {
  const kw = mpKeyword.value.trim()
  if (!kw) return
  mpSearching.value = true
  mpError.value = ''
  mpAccounts.value = []
  selectedAccount.value = null
  mpArticles.value = []
  try {
    const res = await axios.get('/api/crawl/mptext/accounts', { params: { keyword: kw } })
    const data = res.data.data || {}
    mpAccounts.value = data.list || []
    if (!mpAccounts.value.length) mpError.value = '没有找到相关公众号'
  } catch (err: any) {
    mpError.value = err.response?.data?.message || '搜索失败'
  }
  mpSearching.value = false
}

async function selectMpAccount(account: MpAccount) {
  selectedAccount.value = account
  mpArticlesPage.value = 0
  await loadMpArticles()
}

async function loadMpArticles() {
  if (!selectedAccount.value) return
  mpArticlesLoading.value = true
  mpError.value = ''
  try {
    const res = await axios.get('/api/crawl/mptext/articles', {
      params: { fakeid: selectedAccount.value.fakeid, begin: mpArticlesPage.value, size: 20 },
    })
    const data = res.data.data || {}
    const rawArticles = data.articles || []
    mpArticles.value = rawArticles.map((a: any) => ({
      aid: a.aid || String(a.itemidx || ''),
      title: a.title || '',
      link: a.link || '',
      digest: a.digest || '',
      cover: a.cover || '',
      create_time: a.create_time || 0,
      author_name: a.author_name || '',
    }))
    mpArticlesTotal.value = rawArticles.length
  } catch (err: any) {
    mpError.value = err.response?.data?.message || '获取文章列表失败'
  }
  mpArticlesLoading.value = false
}

// ══════════════════════════════════════════
//  Phase 2-4: Preview / Topics / Rewrite
// ══════════════════════════════════════════

interface CrawledArticle {
  title: string; content: string; markdown: string
  author: string; digest: string; publishTime: string
  coverImage: string; sourceUrl: string; wordCount: number
  isFullHtml?: boolean
}
const crawledArticle = ref<CrawledArticle | null>(null)
const crawling = ref(false)
const crawlError = ref('')

interface TopicSuggestion { title: string; angle: string }
const topicSuggestions = ref<TopicSuggestion[]>([])
const selectedTopicIdx = ref<number | null>(null)
const loadingTopics = ref(false)

const rewriteMode = ref<'restructure' | 'style_mimic' | 'expand' | 'summary'>('restructure')
const customInstruction = ref('')
const rewriting = ref(false)
const rewriteResult = ref('')
const rewriteArticleId = ref<number | null>(null)
const showModeDropdown = ref(false)

const models = ref<any[]>([])
const selectedModelId = ref<number | null>(null)
const templates = ref<any[]>([])
const selectedTemplateId = ref<number | null>(null)
const templateHtml = ref('')
const templateLoading = ref(false)

const showDeAI = ref(false)
const deAILoading = ref(false)
const deAIResult = ref('')

const rewriteModes = [
  { id: 'restructure', label: '结构重组', desc: '相同主题，全新结构和表达' },
  { id: 'style_mimic', label: '风格模仿', desc: '模仿原文风格，写全新内容' },
  { id: 'expand', label: '深度扩展', desc: '在原文基础上深入展开' },
  { id: 'summary', label: '精炼概括', desc: '提炼核心，写精简版' },
] as const

const currentMode = computed(() => rewriteModes.find(m => m.id === rewriteMode.value))
const selectedTopic = computed(() =>
  selectedTopicIdx.value !== null ? topicSuggestions.value[selectedTopicIdx.value] : null
)

// ── Init ──
async function loadModels() {
  try {
    const res = await axios.get('/api/models')
    models.value = (res.data.data || []).filter((m: any) => m.status === 'enabled')
    if (models.value.length && !selectedModelId.value) {
      selectedModelId.value = models.value[0].id
    }
  } catch { /* ignore */ }
}

async function loadTemplates() {
  try {
    const res = await axios.get('/api/html-templates')
    templates.value = res.data.data || []
  } catch { /* ignore */ }
}

loadModels()
loadTemplates()
checkMptextStatus()

onMounted(() => {
  fetchHotData()

  hotTimer = setInterval(() => {
    if (autoRefresh.value) {
      countdown.value--
      if (countdown.value <= 0) {
        fetchHotData()
        countdown.value = 1800
      }
    }
  }, 1000)

  const qUrl = route.query.url as string
  const qTitle = route.query.title as string
  const qKeyword = route.query.keyword as string
  const qPlatform = route.query.platform as string

  if (qPlatform && platforms.some(p => p.id === qPlatform)) {
    searchPlatform.value = qPlatform
  }

  if (qUrl) {
    urlInput.value = qUrl
    fetchArticle(qUrl, qTitle || undefined)
  } else if (qKeyword) {
    searchKeyword.value = qKeyword
    searchTab.value = 'keyword'
    nextTick(() => handleSearch())
  }
})

onUnmounted(() => {
  if (hotTimer) clearInterval(hotTimer)
})

// ── Fetch full article (generic) ──
async function fetchArticle(articleUrl: string, articleTitle?: string) {
  crawling.value = true
  crawlError.value = ''
  crawledArticle.value = null

  try {
    let gotContent = false

    if (articleUrl.includes('mp.weixin.qq.com')) {
      try {
        const dlRes = await axios.get('/api/crawl/mptext/download', { params: { url: articleUrl, format: 'html' } })
        const htmlContent = dlRes.data?.data?.content
        if (htmlContent && htmlContent.length > 100) {
          crawledArticle.value = {
            title: articleTitle || '', content: htmlContent, markdown: '',
            author: '', digest: '', publishTime: '', coverImage: '',
            sourceUrl: articleUrl,
            wordCount: htmlContent.replace(/<[^>]*>/g, '').length,
            isFullHtml: true,
          }
          gotContent = true
        }
      } catch { /* mptext download failed */ }
    }

    if (!gotContent) {
      const res = await axios.post('/api/crawl/article', { url: articleUrl })
      const d = res.data.data
      if (d) {
        d.isFullHtml = !!d.content && /<!doctype\s+html|<html[\s>]/i.test(d.content)
      }
      crawledArticle.value = d
      if (articleTitle && crawledArticle.value && !crawledArticle.value.title) {
        crawledArticle.value.title = articleTitle
      }
    }

    currentPhase.value = 'preview'
    rewriteResult.value = ''
    topicSuggestions.value = []
    selectedTopicIdx.value = null
  } catch (err: any) {
    crawlError.value = err.response?.data?.message || err.message || '获取文章内容失败'
  }
  crawling.value = false
}

function handleUrlCrawl() {
  if (urlInput.value.trim()) fetchArticle(urlInput.value.trim())
}

async function generateTopics() {
  if (!crawledArticle.value) { crawlError.value = '请先获取文章内容'; return }
  if (!selectedModelId.value) { crawlError.value = '请先选择 AI 模型'; return }

  const articleText = crawledArticle.value.markdown
    || crawledArticle.value.content?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
    || ''
  if (!articleText) { crawlError.value = '文章内容为空，无法生成选题'; return }

  loadingTopics.value = true
  crawlError.value = ''
  topicSuggestions.value = []
  selectedTopicIdx.value = null

  try {
    const res = await axios.post('/api/crawl/topics', {
      model_id: selectedModelId.value,
      original_markdown: articleText,
      original_title: crawledArticle.value.title,
    })
    topicSuggestions.value = res.data.data || []
    currentPhase.value = 'topics'
  } catch (err: any) {
    crawlError.value = err.response?.data?.message || err.message || '选题生成失败'
  } finally {
    loadingTopics.value = false
  }
}

async function handleRewrite() {
  if (!crawledArticle.value || !selectedModelId.value) return
  rewriting.value = true
  rewriteResult.value = ''
  rewriteArticleId.value = null
  templateHtml.value = ''
  deAIResult.value = ''
  showDeAI.value = false
  currentPhase.value = 'rewrite'

  const articleText = crawledArticle.value.markdown
    || crawledArticle.value.content?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
    || ''

  try {
    const resp = await fetch('/api/crawl/rewrite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model_id: selectedModelId.value,
        original_markdown: articleText,
        original_title: crawledArticle.value.title,
        rewrite_mode: rewriteMode.value,
        selected_topic: selectedTopic.value?.title || undefined,
        custom_instruction: customInstruction.value || undefined,
      }),
    })

    const reader = resp.body?.getReader()
    if (!reader) throw new Error('无法读取流')
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const data = JSON.parse(line.slice(6))
          if (data.type === 'chunk') rewriteResult.value += data.content
          else if (data.type === 'done') rewriteArticleId.value = data.article_id
          else if (data.type === 'error') crawlError.value = data.error
        } catch { /* skip */ }
      }
    }
  } catch (err: any) {
    crawlError.value = err.message || '仿写失败'
  } finally {
    rewriting.value = false
    if (rewriteResult.value) useInWizard()
  }
}

async function runDeAI() {
  if (!rewriteResult.value || !selectedModelId.value) return
  deAILoading.value = true
  deAIResult.value = ''
  showDeAI.value = true

  try {
    const resp = await fetch('/api/write/humanize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model_id: selectedModelId.value,
        text: rewriteResult.value,
        genre: 'blog',
        dry_run: false,
      }),
    })

    const reader = resp.body?.getReader()
    if (!reader) throw new Error('No reader')
    const decoder = new TextDecoder()

    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      const lines = decoder.decode(value).split('\n')
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const data = JSON.parse(line.slice(6))
          if (data.type === 'chunk') deAIResult.value += data.content
        } catch { /* skip */ }
      }
    }
  } catch (err: any) {
    deAIResult.value = `请求失败: ${err.message}`
  }
  deAILoading.value = false
}

const ARTICLE_END_MARKERS = ['<!-- ARTICLE_END -->', '<!-- REPORT_START -->']
const deAIArticlePart = computed(() => {
  const raw = deAIResult.value
  if (!raw) return ''
  for (const marker of ARTICLE_END_MARKERS) {
    const idx = raw.indexOf(marker)
    if (idx > 0) return raw.substring(0, idx).trim()
  }
  const headingMatch = /\n(?:\*{2})?打磨报告(?:\*{2})?/.exec(raw)
  if (headingMatch && headingMatch.index > raw.length * 0.3)
    return raw.substring(0, headingMatch.index).trim()
  return raw.trim()
})

function applyDeAI() {
  if (deAIArticlePart.value) {
    rewriteResult.value = deAIArticlePart.value
    showDeAI.value = false
    deAIResult.value = ''
    if (selectedTemplateId.value) refreshTemplatePreview()
  }
}

async function refreshTemplatePreview() {
  if (!selectedTemplateId.value || !rewriteResult.value) { templateHtml.value = ''; return }
  templateLoading.value = true
  try {
    const titleMatch = rewriteResult.value.match(/^#\s+(.+)$/m)
    const res = await axios.post('/api/wechat/preview-html', {
      markdown: rewriteResult.value,
      template_id: selectedTemplateId.value,
      title: titleMatch?.[1] || selectedTopic.value?.title || '',
    })
    templateHtml.value = res.data.data?.html || ''
  } catch { templateHtml.value = '' }
  templateLoading.value = false
}

watch(selectedTemplateId, () => {
  if (rewriteResult.value) refreshTemplatePreview()
})

function enterWizardWithTopic() {
  const topic = selectedTopic.value?.title || crawledArticle.value?.title || ''
  if (!topic) return
  wizard.reset()
  wizard.topic = topic
  if (selectedModelId.value) wizard.selectedModelId = selectedModelId.value
  const articleText = crawledArticle.value?.markdown
    || crawledArticle.value?.content?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
    || ''
  if (articleText) wizard.writingIntent = `基于以下原文仿写：\n\n${articleText.slice(0, 2000)}`
  wizard.completedSteps.add('topic' as any)
  wizard.goToStep(1)
  router.push('/write')
}

function useInWizard() {
  if (!rewriteResult.value) return
  wizard.reset()
  const titleMatch = rewriteResult.value.match(/^#\s+(.+)$/m)
  wizard.topic = titleMatch?.[1] || selectedTopic.value?.title || crawledArticle.value?.title || '仿写文章'
  wizard.content = rewriteResult.value
  if (selectedModelId.value) wizard.selectedModelId = selectedModelId.value
  wizard.completedSteps.add('topic' as any)
  wizard.completedSteps.add('write' as any)
  wizard.goToStep(1)
  router.push('/write')
}

function goBack() {
  if (currentPhase.value === 'rewrite') currentPhase.value = 'topics'
  else if (currentPhase.value === 'topics') currentPhase.value = 'preview'
  else if (currentPhase.value === 'preview') currentPhase.value = 'search'
}

function buildPreviewHtml(content: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
line-height:1.9;color:#1a1a1a;padding:24px 28px;margin:0;font-size:15.5px;max-width:720px;margin:0 auto;
-webkit-font-smoothing:antialiased}
img{max-width:100%;height:auto;border-radius:6px;margin:16px 0;display:block;box-shadow:0 1px 4px rgba(0,0,0,.08)}
p{margin:0.9em 0}
h1{font-size:1.6em;margin:1.2em 0 0.5em;font-weight:700;letter-spacing:-0.02em}
h2{font-size:1.35em;margin:1.1em 0 0.4em;font-weight:600;color:#333}
h3{font-size:1.15em;margin:1em 0 0.4em;font-weight:600;color:#444}
a{color:#2563eb;text-decoration:none;border-bottom:1px solid rgba(37,99,235,.2)}
a:hover{border-bottom-color:#2563eb}
blockquote{border-left:3px solid #6366f1;margin:1.2em 0;padding:0.6em 1.2em;color:#555;background:#f8f7ff;border-radius:0 6px 6px 0}
code{background:#f3f4f6;padding:2px 6px;border-radius:4px;font-size:0.9em;color:#d63384}
pre{background:#1e293b;color:#e2e8f0;padding:16px;border-radius:8px;overflow-x:auto;font-size:0.88em;line-height:1.6}
pre code{background:none;color:inherit;padding:0}
ul,ol{padding-left:1.5em}
li{margin:0.3em 0}
table{border-collapse:collapse;width:100%;margin:1em 0}
th,td{border:1px solid #e5e7eb;padding:8px 12px;text-align:left;font-size:0.95em}
th{background:#f9fafb;font-weight:600}
hr{border:none;border-top:1px solid #e5e7eb;margin:1.5em 0}
section{margin:0}
</style>
</head><body>${content}</body></html>`
}

function formatDate(s: string): string {
  if (!s) return ''
  try {
    const d = new Date(s)
    if (isNaN(d.getTime())) return s
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  } catch { return s }
}

function formatTime(iso: string) {
  if (!iso) return ''
  try { return new Date(iso).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }) }
  catch { return iso }
}
</script>

<template>
  <div class="h-full overflow-y-auto">
    <div class="max-w-6xl mx-auto px-6 py-8">
      <!-- Header -->
      <div class="mb-6">
        <div class="flex items-center gap-3 mb-2">
          <button
            v-if="currentPhase !== 'search'"
            class="flex items-center gap-1 text-sm text-hint hover:text-body transition-colors"
            @click="goBack"
          >
            <ArrowLeft class="h-4 w-4" /> 返回
          </button>
          <h1 class="text-2xl font-bold text-title flex items-center gap-2">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600/10">
              <Flame class="h-5 w-5 text-primary-600" />
            </div>
            热点采集与仿写
          </h1>
        </div>

        <!-- Phase indicator -->
        <div class="flex items-center gap-2 text-xs text-hint mt-3">
          <span :class="currentPhase === 'search' ? 'text-primary-600 font-medium' : ''">① 发现文章</span>
          <ChevronDown class="h-3 w-3 -rotate-90" />
          <span :class="currentPhase === 'preview' ? 'text-primary-600 font-medium' : ''">② 查看原文</span>
          <ChevronDown class="h-3 w-3 -rotate-90" />
          <span :class="currentPhase === 'topics' ? 'text-primary-600 font-medium' : ''">③ 选择选题</span>
          <ChevronDown class="h-3 w-3 -rotate-90" />
          <span :class="currentPhase === 'rewrite' ? 'text-primary-600 font-medium' : ''">④ 仿写 & 去AI味</span>
        </div>
      </div>

      <!-- ══════════════════ Phase 1: Search ══════════════════ -->
      <template v-if="currentPhase === 'search'">
        <!-- 3 tabs -->
        <div class="flex gap-2 mb-4">
          <button
            class="px-5 py-2.5 text-sm rounded-lg border-2 transition-all flex items-center gap-2 font-medium"
            :class="searchTab === 'hot'
              ? 'border-amber-500 bg-amber-500/5 text-amber-600'
              : 'border-divider text-hint hover:text-body hover:border-gray-300'"
            @click="searchTab = 'hot'"
          >
            <Flame class="h-4 w-4" /> 热点广场
          </button>
          <button
            class="px-5 py-2.5 text-sm rounded-lg border-2 transition-all flex items-center gap-2 font-medium"
            :class="searchTab === 'keyword'
              ? 'border-primary-600 bg-primary-600/5 text-primary-600'
              : 'border-divider text-hint hover:text-body hover:border-gray-300'"
            @click="searchTab = 'keyword'"
          >
            <Search class="h-4 w-4" /> 关键词搜索
          </button>
          <button
            class="px-5 py-2.5 text-sm rounded-lg border-2 transition-all flex items-center gap-2 font-medium"
            :class="searchTab === 'mptext'
              ? 'border-green-600 bg-green-600/5 text-green-600'
              : 'border-divider text-hint hover:text-body hover:border-gray-300'"
            @click="searchTab = 'mptext'"
          >
            <BookOpen class="h-4 w-4" /> 公众号搜索
            <span class="text-[10px] px-1.5 py-0.5 rounded bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">推荐</span>
          </button>
        </div>

        <!-- ═══ Tab: Hot Topics ═══ -->
        <template v-if="searchTab === 'hot'">
          <!-- Controls -->
          <div class="card p-4 mb-4">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2 flex-wrap">
                <button
                  v-for="s in hotSources"
                  :key="s"
                  class="px-3 py-1.5 text-xs rounded-full border transition-all"
                  :class="activeHotSource === s
                    ? 'border-amber-500 bg-amber-500/10 text-amber-600 font-medium'
                    : 'border-divider text-hint hover:text-body hover:border-gray-300'"
                  @click="activeHotSource = s; fetchHotData()"
                >{{ s }}</button>
              </div>
              <div class="flex items-center gap-1.5 text-xs text-hint flex-shrink-0 ml-4">
                <span class="hidden sm:inline">{{ autoRefresh ? formatCountdown(countdown) : '已暂停' }}</span>
                <button class="rounded-md px-2 py-1 transition-all" :class="autoRefresh ? 'bg-amber-50 text-amber-600' : 'bg-gray-100 dark:bg-gray-800 text-body'" @click="toggleAutoRefresh">{{ autoRefresh ? '暂停' : '继续' }}</button>
                <button class="rounded-md bg-gray-100 dark:bg-gray-800 text-body hover:bg-gray-200 px-2 py-1" @click="fetchHotData">刷新</button>
              </div>
            </div>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" />
              <input
                v-model="hotFilterKeyword"
                type="text"
                placeholder="过滤热搜..."
                class="input pl-10 w-full text-sm"
              />
            </div>
          </div>

          <!-- Hot items list -->
          <div v-if="hotLoading" class="space-y-3">
            <div v-for="i in 5" :key="i" class="skeleton h-16" />
          </div>
          <div v-else class="space-y-2">
            <div v-for="(item, idx) in filteredHotItems" :key="item.id" class="flex items-center gap-4 card p-4 card-hover">
              <span class="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg font-bold" :class="idx < 3 ? 'font-display text-lg text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20' : 'text-sm text-hint bg-gray-50 dark:bg-gray-800'">{{ idx + 1 }}</span>
              <div class="min-w-0 flex-1 cursor-pointer group" @click="viewHotArticle(item.url, item.title, item.source)">
                <p class="truncate text-sm font-medium text-title group-hover:text-primary-600 transition-colors">{{ item.title }}</p>
                <div class="mt-1 flex items-center gap-2">
                  <span class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium" :class="hotSourceColors[item.source] || 'bg-gray-100 dark:bg-gray-800 text-body'">{{ hotSourceLabels[item.source] || item.source }}</span>
                  <span class="text-xs text-hint">{{ formatHeat(item.热度) }} 热度</span>
                </div>
              </div>
              <div class="flex items-center gap-2 flex-shrink-0">
                <button class="rounded-lg bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-100 transition-colors" @click="hotItemRewrite(item)">仿写</button>
                <button class="rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-medium text-primary-600 hover:bg-primary-100 transition-colors" @click="hotItemWrite(item)">写作</button>
              </div>
            </div>
            <div v-if="!filteredHotItems.length" class="flex flex-col items-center py-16 text-hint">
              <Flame class="mb-3 h-10 w-10 text-gray-300" />
              <p class="text-sm">暂无热搜数据</p>
            </div>
          </div>
          <div class="text-center text-xs text-hint mt-4">已加载 {{ filteredHotItems.length }} 条热点</div>
        </template>

        <!-- ═══ Tab: Keyword Search ═══ -->
        <template v-if="searchTab === 'keyword'">
          <div class="card p-5 mb-6">
            <div class="flex gap-2 mb-4 flex-wrap">
              <button
                v-for="p in platforms"
                :key="p.id"
                class="px-4 py-2 text-sm rounded-lg border transition-all"
                :class="searchPlatform === p.id
                  ? 'border-primary-600 bg-primary-600/5 text-primary-600 font-medium'
                  : 'border-divider text-hint hover:text-body hover:border-gray-300'"
                @click="searchPlatform = p.id"
              >
                {{ p.icon }} {{ p.label }}
              </button>
            </div>

            <div class="flex gap-3">
              <div class="relative flex-1">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" />
                <input
                  v-model="searchKeyword"
                  type="text"
                  placeholder="输入关键词搜索文章..."
                  class="input pl-10 w-full"
                  @keydown.enter="handleSearch()"
                />
              </div>
              <div class="flex items-center gap-1 rounded-lg border border-divider p-0.5 flex-shrink-0">
                <button class="px-2.5 py-1 text-xs rounded-md transition-all" :class="searchSort === 'relevance' ? 'bg-primary-600 text-white' : 'text-hint hover:text-body'" @click="searchSort = 'relevance'; if (searchResults.length) handleSearch()">相关</button>
                <button class="px-2.5 py-1 text-xs rounded-md transition-all" :class="searchSort === 'time' ? 'bg-primary-600 text-white' : 'text-hint hover:text-body'" @click="searchSort = 'time'; if (searchResults.length) handleSearch()">最新</button>
              </div>
              <button
                class="btn btn-primary px-6 flex items-center gap-2"
                :disabled="searching || !searchKeyword.trim()"
                @click="handleSearch()"
              >
                <Loader2 v-if="searching" class="h-4 w-4 animate-spin" />
                <Search v-else class="h-4 w-4" />
                {{ searching ? '搜索中...' : '搜索' }}
              </button>
            </div>

            <div class="mt-4 pt-4 border-t border-divider">
              <p class="text-xs text-hint mb-2">或者直接粘贴文章链接：</p>
              <div class="flex gap-3">
                <div class="relative flex-1">
                  <Link class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" />
                  <input
                    v-model="urlInput"
                    type="url"
                    placeholder="https://mp.weixin.qq.com/s/..."
                    class="input pl-10 w-full text-sm"
                    @keydown.enter="handleUrlCrawl"
                  />
                </div>
                <button
                  class="btn btn-secondary px-4 flex items-center gap-2 text-sm"
                  :disabled="crawling || !urlInput.trim()"
                  @click="handleUrlCrawl"
                >
                  <Loader2 v-if="crawling" class="h-4 w-4 animate-spin" />
                  <Globe v-else class="h-4 w-4" />
                  解析
                </button>
              </div>
            </div>

            <p v-if="searchError || crawlError" class="mt-2 text-sm text-red-500">{{ searchError || crawlError }}</p>
          </div>

          <!-- Search results -->
          <div v-if="searchResults.length" class="space-y-2 mb-6">
            <div class="flex items-center justify-between mb-2">
              <p class="text-sm font-medium text-title">搜索结果 ({{ searchResults.length }} 篇)</p>
              <button class="text-xs text-hint hover:text-body" @click="searchResults = []">
                <X class="h-3.5 w-3.5 inline" /> 关闭
              </button>
            </div>
            <div
              v-for="(art, idx) in searchResults"
              :key="idx"
              class="card p-4 hover:border-primary-300 hover:shadow-md transition-all"
            >
              <div class="flex items-start gap-4">
                <img
                  v-if="art.coverImage"
                  :src="art.coverImage"
                  class="w-20 h-14 object-cover rounded-lg flex-shrink-0 bg-gray-100"
                  alt=""
                />
                <div class="flex-1 min-w-0 cursor-pointer group" @click="openSearchResult(art)">
                  <h3 class="text-sm font-bold text-title leading-snug line-clamp-2 group-hover:text-primary-600 transition-colors">{{ art.title }}</h3>
                  <p v-if="art.digest" class="mt-1 text-xs text-hint line-clamp-1">{{ art.digest }}</p>
                  <div class="flex items-center gap-2 mt-1 text-xs text-hint">
                    <span v-if="art.author">{{ art.author }}</span>
                    <span v-if="art.publishTime" class="text-hint/70">{{ formatDate(art.publishTime) }}</span>
                  </div>
                </div>
                <div class="flex flex-col gap-1.5 flex-shrink-0">
                  <button v-if="shouldOpenExternal(art.url)" class="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-600 hover:bg-amber-100 flex items-center gap-1" @click.stop="openExternal(art.url)">
                    <ExternalLink class="h-3.5 w-3.5" /> 打开原文
                  </button>
                  <button class="rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-medium text-primary-600 hover:bg-primary-100 flex items-center gap-1" @click.stop="searchResultRewrite(art)">
                    <PenLine class="h-3.5 w-3.5" /> 去仿写
                  </button>
                </div>
              </div>
            </div>
            <div v-if="hasMoreSearchResults" class="text-center mt-3">
              <button
                class="text-sm text-primary-600 hover:text-primary-700 font-medium px-6 py-2 rounded-lg border border-primary-200 hover:border-primary-300 transition-all"
                :disabled="searching"
                @click="loadMoreSearchResults"
              >
                <Loader2 v-if="searching" class="h-4 w-4 animate-spin inline mr-1" />
                加载更多
              </button>
            </div>
          </div>

          <div v-else-if="!searching && !searchResults.length && !searchKeyword" class="card p-12 text-center">
            <Search class="h-12 w-12 mx-auto text-hint/30" />
            <p class="mt-4 text-hint">搜索关键词或粘贴文章链接开始采集</p>
            <p class="mt-1 text-xs text-hint/60">支持微信公众号、知乎、掘金、百度搜索等平台</p>
          </div>
        </template>

        <!-- ═══ Tab: 公众号搜索 (mptext) ═══ -->
        <template v-if="searchTab === 'mptext'">
          <template v-if="!mptextStatus.configured || !mptextStatus.valid">
            <div class="card p-6 mb-6">
              <div class="text-center max-w-md mx-auto">
                <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-600/10 mx-auto mb-4">
                  <Key class="h-8 w-8 text-green-600" />
                </div>
                <h3 class="text-lg font-bold text-title mb-2">配置 API 密钥</h3>
                <p class="text-sm text-hint mb-4">
                  需要先到
                  <a href="https://down.mptext.top" target="_blank" class="text-primary hover:underline">down.mptext.top</a>
                  登录并获取 API 密钥
                </p>
                <div class="flex gap-3 max-w-sm mx-auto">
                  <input v-model="apiKeyInput" type="text" placeholder="粘贴 API 密钥..." class="input flex-1 text-sm" @keydown.enter="saveApiKey" />
                  <button class="btn px-6 py-2 bg-green-600 text-white hover:bg-green-500 text-sm" :disabled="apiKeySaving || !apiKeyInput.trim()" @click="saveApiKey">
                    <Loader2 v-if="apiKeySaving" class="h-4 w-4 animate-spin" />
                    <template v-else>验证</template>
                  </button>
                </div>
                <p v-if="mpError" class="mt-3 text-sm text-red-500">{{ mpError }}</p>
                <div class="mt-6 text-left text-xs text-hint space-y-1">
                  <p>获取步骤：</p>
                  <ol class="list-decimal ml-4 space-y-1">
                    <li>打开 <a href="https://down.mptext.top" target="_blank" class="text-primary hover:underline">down.mptext.top</a></li>
                    <li>使用微信扫码登录</li>
                    <li>点击左上角菜单 → API 页面</li>
                    <li>复制 Auth Key 粘贴到上方</li>
                  </ol>
                </div>
              </div>
            </div>
          </template>

          <template v-else>
            <div class="card p-3 mb-4 border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/10">
              <div class="flex items-center gap-3">
                <div class="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                <span class="text-sm text-green-700 dark:text-green-400 font-medium">API 密钥已配置</span>
                <button class="text-xs text-primary hover:text-primary/80 ml-auto" @click="showApiKeyDialog = true">更换密钥</button>
              </div>
            </div>

            <Teleport to="body">
              <div v-if="showApiKeyDialog" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div class="card p-6 w-full max-w-md">
                  <h3 class="text-lg font-bold text-title mb-4">更换 API 密钥</h3>
                  <input v-model="apiKeyInput" type="text" placeholder="粘贴新的 API 密钥..." class="input w-full text-sm mb-4" @keydown.enter="saveApiKey" />
                  <div class="flex gap-3 justify-end">
                    <button class="btn px-4 py-2 text-sm" @click="showApiKeyDialog = false; apiKeyInput = ''">取消</button>
                    <button class="btn px-4 py-2 bg-primary text-white text-sm" :disabled="apiKeySaving || !apiKeyInput.trim()" @click="saveApiKey">
                      <Loader2 v-if="apiKeySaving" class="h-4 w-4 animate-spin mr-1" />
                      验证并保存
                    </button>
                  </div>
                  <p v-if="mpError" class="mt-3 text-sm text-red-500">{{ mpError }}</p>
                </div>
              </div>
            </Teleport>

            <div class="card p-5 mb-6">
              <div class="flex items-center mb-3">
                <h3 class="text-sm font-medium text-body flex items-center gap-2">
                  <BookOpen class="h-4 w-4 text-green-600" /> 搜索微信公众号
                </h3>
              </div>
              <div class="flex gap-3">
                <div class="relative flex-1">
                  <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" />
                  <input v-model="mpKeyword" type="text" placeholder="输入公众号名称搜索..." class="input pl-10 w-full" @keydown.enter="searchMpAccounts" />
                </div>
                <button class="btn px-6 flex items-center gap-2 bg-green-600 text-white hover:bg-green-500 disabled:opacity-50" :disabled="mpSearching || !mpKeyword.trim()" @click="searchMpAccounts">
                  <Loader2 v-if="mpSearching" class="h-4 w-4 animate-spin" />
                  <Search v-else class="h-4 w-4" />
                  {{ mpSearching ? '搜索中...' : '搜索' }}
                </button>
              </div>
              <p v-if="mpError" class="mt-2 text-sm text-red-500">{{ mpError }}</p>

              <div class="mt-4 pt-4 border-t border-divider">
                <p class="text-xs text-hint mb-2">或者直接粘贴文章链接：</p>
                <div class="flex gap-3">
                  <div class="relative flex-1">
                    <Link class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" />
                    <input v-model="urlInput" type="url" placeholder="https://mp.weixin.qq.com/s/..." class="input pl-10 w-full text-sm" @keydown.enter="fetchArticle(urlInput.trim())" />
                  </div>
                  <button class="btn btn-secondary px-4 flex items-center gap-2 text-sm" :disabled="crawling || !urlInput.trim()" @click="fetchArticle(urlInput.trim())">
                    <Loader2 v-if="crawling" class="h-4 w-4 animate-spin" />
                    <Globe v-else class="h-4 w-4" />
                    解析
                  </button>
                </div>
              </div>
            </div>

            <div v-if="mpAccounts.length && !selectedAccount" class="space-y-3 mb-6">
              <p class="text-sm text-hint">找到 {{ mpAccounts.length }} 个公众号：</p>
              <div v-for="acc in mpAccounts" :key="acc.fakeid" class="card p-4 cursor-pointer hover:border-green-300 hover:shadow-md transition-all" @click="selectMpAccount(acc)">
                <div class="flex items-center gap-4">
                  <img v-if="acc.round_head_img" :src="acc.round_head_img" class="w-12 h-12 rounded-full flex-shrink-0 bg-gray-100" alt="" />
                  <div v-else class="w-12 h-12 rounded-full flex-shrink-0 bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <BookOpen class="h-5 w-5 text-green-600" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <h3 class="text-sm font-bold text-title">{{ acc.nickname }}</h3>
                    <p v-if="acc.alias" class="text-xs text-hint mt-0.5">微信号：{{ acc.alias }}</p>
                  </div>
                  <ChevronRight class="h-5 w-5 text-hint" />
                </div>
              </div>
            </div>

            <div v-if="selectedAccount" class="mb-6">
              <div class="card p-4 mb-4 border-green-200 dark:border-green-800">
                <div class="flex items-center gap-4">
                  <img v-if="selectedAccount.round_head_img" :src="selectedAccount.round_head_img" class="w-10 h-10 rounded-full flex-shrink-0" alt="" />
                  <div class="flex-1">
                    <h3 class="text-sm font-bold text-title">{{ selectedAccount.nickname }}</h3>
                    <p class="text-xs text-hint">共 {{ mpArticlesTotal }} 篇文章</p>
                  </div>
                  <button class="text-xs text-hint hover:text-body" @click="selectedAccount = null; mpArticles = []">切换公众号</button>
                </div>
              </div>

              <div v-if="mpArticlesLoading" class="text-center py-8">
                <Loader2 class="h-6 w-6 animate-spin text-green-600 mx-auto" />
                <p class="mt-2 text-sm text-hint">加载文章列表...</p>
              </div>

              <div v-else class="space-y-3">
                <div v-for="art in mpArticles" :key="art.aid" class="card p-4 cursor-pointer hover:border-green-300 hover:shadow-md transition-all" @click="fetchArticle(art.link, art.title)">
                  <div class="flex items-start gap-4">
                    <img v-if="art.cover" :src="art.cover" class="w-24 h-16 object-cover rounded-lg flex-shrink-0 bg-gray-100" alt="" />
                    <div class="flex-1 min-w-0">
                      <h3 class="text-sm font-bold text-title leading-snug line-clamp-2">{{ art.title }}</h3>
                      <p v-if="art.digest" class="mt-1 text-xs text-hint line-clamp-2">{{ art.digest }}</p>
                      <div class="flex items-center gap-3 mt-2 text-xs text-hint">
                        <span v-if="art.create_time" class="flex items-center gap-1">
                          <Clock class="h-3 w-3" /> {{ formatTime(new Date(art.create_time * 1000).toISOString()) }}
                        </span>
                        <span v-if="art.author_name" class="flex items-center gap-1">
                          <User class="h-3 w-3" /> {{ art.author_name }}
                        </span>
                      </div>
                    </div>
                    <ArrowRight class="h-5 w-5 text-hint flex-shrink-0 mt-1" />
                  </div>
                </div>
                <div v-if="mpArticlesTotal > 5" class="flex items-center justify-center gap-3 pt-4">
                  <button class="btn btn-secondary text-sm px-4" :disabled="mpArticlesPage === 0" @click="mpArticlesPage = Math.max(0, mpArticlesPage - 5); loadMpArticles()">上一页</button>
                  <span class="text-xs text-hint">第 {{ Math.floor(mpArticlesPage / 5) + 1 }} 页</span>
                  <button class="btn btn-secondary text-sm px-4" :disabled="mpArticlesPage + 5 >= mpArticlesTotal" @click="mpArticlesPage += 5; loadMpArticles()">下一页</button>
                </div>
              </div>
            </div>

            <div v-if="!mpAccounts.length && !selectedAccount && !mpSearching" class="card p-12 text-center">
              <BookOpen class="h-12 w-12 mx-auto text-hint/30" />
              <p class="mt-4 text-hint">搜索公众号名称，查看历史文章</p>
              <p class="mt-1 text-xs text-hint/60">直连微信公众号后台，无需第三方服务</p>
            </div>
          </template>
        </template>

        <!-- Loading overlay -->
        <div v-if="crawling" class="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
          <div class="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-2xl text-center">
            <Loader2 class="h-8 w-8 animate-spin text-primary-600 mx-auto" />
            <p class="mt-3 text-sm text-body">正在解析文章内容...</p>
          </div>
        </div>
      </template>

      <!-- ══════════════════ Phase 2: Article Preview ══════════════════ -->
      <template v-if="currentPhase === 'preview' && crawledArticle">
        <div class="card p-5 mb-6">
          <div class="flex items-start gap-4">
            <img v-if="crawledArticle.coverImage" :src="crawledArticle.coverImage" class="w-32 h-20 object-cover rounded-lg flex-shrink-0" alt="cover" />
            <div class="flex-1 min-w-0">
              <h2 class="text-lg font-bold text-title leading-snug">{{ crawledArticle.title }}</h2>
              <div class="flex flex-wrap items-center gap-4 mt-2 text-xs text-hint">
                <span v-if="crawledArticle.author" class="flex items-center gap-1"><User class="h-3.5 w-3.5" /> {{ crawledArticle.author }}</span>
                <span v-if="crawledArticle.publishTime" class="flex items-center gap-1"><Clock class="h-3.5 w-3.5" /> {{ formatTime(crawledArticle.publishTime) }}</span>
                <span class="flex items-center gap-1"><Hash class="h-3.5 w-3.5" /> {{ crawledArticle.wordCount }} 字</span>
                <a :href="crawledArticle.sourceUrl" target="_blank" class="flex items-center gap-1 text-primary-600 hover:underline"><ExternalLink class="h-3.5 w-3.5" /> 查看原文</a>
              </div>
            </div>
          </div>
          <div class="flex gap-3 mt-4 pt-4 border-t border-divider">
            <div class="flex-1">
              <label class="block text-xs font-medium text-hint mb-1.5">选择模型</label>
              <select v-model="selectedModelId" class="input w-full text-sm">
                <option v-for="m in models" :key="m.id" :value="m.id">{{ m.name }}</option>
              </select>
            </div>
            <div class="flex items-end gap-2">
              <button class="btn btn-primary flex items-center gap-2" :disabled="loadingTopics || !selectedModelId" @click="generateTopics">
                <Loader2 v-if="loadingTopics" class="h-4 w-4 animate-spin" />
                <ListOrdered v-else class="h-4 w-4" />
                {{ loadingTopics ? '生成中...' : '下一步：生成选题' }}
              </button>
            </div>
          </div>
        </div>
        <div class="card overflow-hidden">
          <div class="flex items-center gap-2 px-5 py-3 border-b border-divider">
            <Eye class="h-4 w-4 text-hint" />
            <span class="text-sm font-medium text-body">原文预览（含图片和样式）</span>
          </div>
          <iframe
            :srcdoc="crawledArticle.isFullHtml ? crawledArticle.content : buildPreviewHtml(crawledArticle.content)"
            class="w-full border-0"
            style="min-height: 500px"
            sandbox="allow-same-origin allow-scripts"
            @load="($event.target as HTMLIFrameElement).style.height = (($event.target as HTMLIFrameElement).contentDocument?.body?.scrollHeight || 500) + 'px'"
          />
        </div>
      </template>

      <!-- ══════════════════ Phase 3: Topic Selection ══════════════════ -->
      <template v-if="currentPhase === 'topics'">
        <div class="card p-5 mb-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-title flex items-center gap-2">
              <ListOrdered class="h-4 w-4 text-primary-600" />
              选择仿写方向
              <span class="text-xs text-hint font-normal">(基于「{{ crawledArticle?.title }}」)</span>
            </h3>
            <button class="text-xs text-primary-600 hover:underline flex items-center gap-1" :disabled="loadingTopics" @click="generateTopics">
              <RefreshCw class="h-3 w-3" :class="loadingTopics ? 'animate-spin' : ''" /> 重新生成
            </button>
          </div>
          <div v-if="loadingTopics" class="text-center py-8">
            <Loader2 class="h-6 w-6 animate-spin text-primary-600 mx-auto" />
            <p class="mt-2 text-sm text-hint">AI 正在生成选题...</p>
          </div>
          <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-2">
            <button
              v-for="(t, idx) in topicSuggestions"
              :key="idx"
              class="text-left p-3 rounded-lg border transition-all"
              :class="selectedTopicIdx === idx
                ? 'border-primary-600 bg-primary-600/5 ring-1 ring-primary-600/20'
                : 'border-divider hover:border-primary-300 hover:bg-surface'"
              @click="selectedTopicIdx = idx"
            >
              <div class="flex items-start gap-2">
                <div class="flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 transition-colors" :class="selectedTopicIdx === idx ? 'border-primary-600 bg-primary-600' : 'border-gray-300'">
                  <Check v-if="selectedTopicIdx === idx" class="h-3 w-3 text-white" />
                </div>
                <div class="min-w-0">
                  <div class="text-sm font-medium text-title leading-snug">{{ t.title }}</div>
                  <div class="text-xs text-hint mt-0.5">{{ t.angle }}</div>
                </div>
              </div>
            </button>
          </div>
          <div v-if="selectedTopicIdx !== null" class="mt-4 pt-4 border-t border-divider">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="relative">
                <label class="block text-xs font-medium text-hint mb-1.5">仿写模式</label>
                <button class="input w-full text-sm text-left flex items-center justify-between" @click="showModeDropdown = !showModeDropdown">
                  <span>{{ currentMode?.label }}</span>
                  <ChevronDown class="h-4 w-4 text-hint" />
                </button>
                <div v-if="showModeDropdown" class="absolute top-full left-0 right-0 mt-1 bg-card border border-divider rounded-lg shadow-lg z-20 overflow-hidden">
                  <button v-for="mode in rewriteModes" :key="mode.id" class="w-full px-3 py-2.5 text-left hover:bg-surface transition-colors" :class="rewriteMode === mode.id ? 'bg-primary-600/5 text-primary-600' : ''" @click="rewriteMode = mode.id; showModeDropdown = false">
                    <div class="text-sm font-medium">{{ mode.label }}</div>
                    <div class="text-xs text-hint mt-0.5">{{ mode.desc }}</div>
                  </button>
                </div>
              </div>
              <div>
                <label class="block text-xs font-medium text-hint mb-1.5">额外要求 (可选)</label>
                <input v-model="customInstruction" class="input w-full text-sm" placeholder="如：偏口语化、加入案例..." />
              </div>
              <div class="flex items-end">
                <button class="btn btn-primary flex items-center gap-2 w-full justify-center" :disabled="rewriting || !selectedModelId" @click="handleRewrite">
                  <PenLine class="h-4 w-4" /> 开始仿写
                </button>
              </div>
            </div>
          </div>
        </div>
        <p v-if="crawlError" class="text-sm text-red-500 mb-4">{{ crawlError }}</p>
      </template>

      <!-- ══════════════════ Phase 4: Rewrite Result ══════════════════ -->
      <template v-if="currentPhase === 'rewrite'">
        <div class="card overflow-hidden mb-6">
          <div class="flex items-center justify-between px-5 py-3 border-b border-divider">
            <div class="flex items-center gap-2">
              <Sparkles class="h-4 w-4 text-primary-600" />
              <span class="text-sm font-medium text-body">
                仿写结果
                <span v-if="selectedTopic" class="text-xs text-hint font-normal ml-2">— {{ selectedTopic.title }}</span>
              </span>
            </div>
            <div class="flex items-center gap-2">
              <div v-if="templates.length && rewriteResult && !rewriting" class="flex items-center gap-2">
                <Layout class="h-3.5 w-3.5 text-hint" />
                <select v-model="selectedTemplateId" class="input text-xs py-1 max-w-[180px]">
                  <option :value="null">无模板</option>
                  <option v-for="t in templates" :key="t.id" :value="t.id">{{ t.name }}</option>
                </select>
              </div>
            </div>
          </div>
          <div class="max-h-[500px] overflow-y-auto">
            <div v-if="rewriting" class="text-center py-16">
              <Loader2 class="h-8 w-8 animate-spin text-primary-600 mx-auto" />
              <p class="mt-3 text-sm text-hint">AI 正在仿写中...</p>
              <div v-if="rewriteResult" class="mt-4 mx-auto max-w-xl text-left p-4">
                <div class="text-sm text-body whitespace-pre-wrap opacity-70">{{ rewriteResult.slice(-300) }}</div>
              </div>
            </div>
            <template v-else-if="rewriteResult">
              <div v-if="selectedTemplateId && templateHtml">
                <iframe :srcdoc="templateHtml" class="w-full border-0" style="min-height: 400px" sandbox="allow-same-origin" @load="($event.target as HTMLIFrameElement).style.height = (($event.target as HTMLIFrameElement).contentDocument?.body?.scrollHeight || 400) + 'px'" />
              </div>
              <div v-else class="p-5 prose prose-sm max-w-none text-body whitespace-pre-wrap">{{ rewriteResult }}</div>
            </template>
          </div>
          <div v-if="rewriteResult && !rewriting" class="px-5 py-4 border-t border-divider flex items-center gap-3">
            <button class="btn flex items-center gap-2 border border-teal-300 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20" :disabled="deAILoading" @click="runDeAI">
              <Loader2 v-if="deAILoading" class="h-4 w-4 animate-spin" />
              <Wand2 v-else class="h-4 w-4" />
              一键去 AI 味
            </button>
            <button class="btn btn-primary flex items-center gap-2" @click="useInWizard">
              <ArrowRight class="h-4 w-4" /> 进入写作向导编辑
            </button>
            <button v-if="rewriteArticleId" class="btn btn-secondary flex items-center gap-2" @click="router.push(`/articles/${rewriteArticleId}`)">
              <FileText class="h-4 w-4" /> 查看已保存
            </button>
          </div>
        </div>

        <div v-if="showDeAI" class="card overflow-hidden mb-6">
          <div class="flex items-center justify-between px-5 py-3 border-b border-divider bg-teal-50/50 dark:bg-teal-900/10">
            <div class="flex items-center gap-2">
              <Wand2 class="h-4 w-4 text-teal-600" />
              <span class="text-sm font-medium text-teal-700 dark:text-teal-400">去 AI 味结果</span>
            </div>
            <div class="flex items-center gap-2">
              <button v-if="deAIArticlePart && !deAILoading" class="btn text-xs px-3 py-1 bg-teal-600 text-white hover:bg-teal-500" @click="applyDeAI">
                <Check class="h-3 w-3 mr-1" /> 应用到仿写结果
              </button>
              <button class="p-1 text-hint hover:text-body" @click="showDeAI = false"><X class="h-4 w-4" /></button>
            </div>
          </div>
          <div class="max-h-[400px] overflow-y-auto p-5">
            <div v-if="deAILoading" class="text-center py-8">
              <Loader2 class="h-6 w-6 animate-spin text-teal-600 mx-auto" />
              <p class="mt-2 text-sm text-hint">正在去除 AI 痕迹...</p>
            </div>
            <div v-else class="prose prose-sm max-w-none text-body whitespace-pre-wrap">{{ deAIArticlePart }}</div>
          </div>
        </div>
        <p v-if="crawlError" class="text-sm text-red-500 mb-4">{{ crawlError }}</p>
      </template>
    </div>

    <!-- Link guide dialog for external URLs -->
    <Teleport to="body">
      <Transition enter-active-class="transition ease-out duration-200" enter-from-class="opacity-0" enter-to-class="opacity-100"
        leave-active-class="transition ease-in duration-150" leave-from-class="opacity-100" leave-to-class="opacity-0">
        <div v-if="showLinkGuide" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" @click.self="closeLinkGuide">
          <div class="bg-card rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
            <div class="px-6 py-4 border-b border-divider bg-amber-50/50 dark:bg-amber-900/10">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-2">
                  <AlertCircle class="h-5 w-5 text-amber-600 flex-shrink-0" />
                  <h3 class="text-base font-bold text-title">需要手动获取文章链接</h3>
                </div>
                <button class="p-1 hover:bg-surface rounded-lg" @click="closeLinkGuide">
                  <X class="h-5 w-5 text-hint" />
                </button>
              </div>
            </div>
            <div class="px-6 py-5 space-y-4">
              <p class="text-sm text-body leading-relaxed">
                该文章来自搜狗微信搜索，由于平台反爬限制，无法直接解析。请按以下步骤操作：
              </p>
              <div class="space-y-3">
                <div class="flex items-start gap-3">
                  <span class="flex-shrink-0 w-6 h-6 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center font-bold">1</span>
                  <div>
                    <p class="text-sm font-medium text-body">点击下方按钮在浏览器中打开原文</p>
                    <button class="mt-1.5 btn text-xs px-4 py-1.5 bg-amber-500 text-white hover:bg-amber-400 flex items-center gap-1.5" @click="openExternal(linkGuideUrl)">
                      <ExternalLink class="h-3.5 w-3.5" /> 打开原文
                    </button>
                  </div>
                </div>
                <div class="flex items-start gap-3">
                  <span class="flex-shrink-0 w-6 h-6 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center font-bold">2</span>
                  <p class="text-sm font-medium text-body">复制浏览器地址栏中的文章链接<br/><span class="text-hint font-normal">（格式类似 mp.weixin.qq.com/s/xxx）</span></p>
                </div>
                <div class="flex items-start gap-3">
                  <span class="flex-shrink-0 w-6 h-6 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center font-bold">3</span>
                  <div class="flex-1">
                    <p class="text-sm font-medium text-body mb-1.5">粘贴链接到下方输入框</p>
                    <div class="flex gap-2">
                      <div class="relative flex-1">
                        <Link class="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-hint" />
                        <input
                          v-model="urlInput"
                          type="url"
                          placeholder="粘贴真实文章链接..."
                          class="input pl-8 w-full text-sm py-1.5"
                          @keydown.enter="linkGuidePaste"
                        />
                      </div>
                      <button class="btn btn-primary text-xs px-4 py-1.5" :disabled="!urlInput.trim()" @click="linkGuidePaste">
                        解析仿写
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div class="pt-2 border-t border-divider">
                <p class="text-xs text-hint">
                  文章标题：<span class="text-body font-medium">{{ linkGuideTitle }}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Hot topics preview modal -->
    <Teleport to="body">
      <Transition enter-active-class="transition ease-out duration-200" enter-from-class="opacity-0" enter-to-class="opacity-100"
        leave-active-class="transition ease-in duration-150" leave-from-class="opacity-100" leave-to-class="opacity-0">
        <div v-if="showHotPreview" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" @click.self="showHotPreview = false">
          <div class="bg-card rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col mx-4 overflow-hidden">
            <div class="px-6 py-4 border-b border-divider bg-surface/50">
              <div class="flex items-start justify-between gap-4">
                <div class="min-w-0 flex-1">
                  <h3 class="text-base font-bold text-title leading-snug line-clamp-2">{{ hotPreviewArticle?.title || '文章预览' }}</h3>
                  <div v-if="hotPreviewArticle" class="flex items-center flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-hint">
                    <span v-if="hotPreviewArticle.author" class="flex items-center gap-1">
                      <User class="h-3.5 w-3.5" /> {{ hotPreviewArticle.author }}
                    </span>
                    <span v-if="hotPreviewArticle.publishTime">{{ formatDate(hotPreviewArticle.publishTime) }}</span>
                    <span v-if="hotPreviewArticle.wordCount" class="text-hint/70">{{ hotPreviewArticle.wordCount }} 字</span>
                    <span v-if="hotSourceLabels[hotPreviewArticle.source]" class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium" :class="hotSourceColors[hotPreviewArticle.source] || 'bg-gray-100 text-body'">
                      {{ hotSourceLabels[hotPreviewArticle.source] }}
                    </span>
                  </div>
                </div>
                <div class="flex items-center gap-2 flex-shrink-0">
                  <button v-if="hotPreviewArticle" class="btn btn-primary text-xs px-4 py-2 flex items-center gap-1.5 rounded-lg font-medium shadow-sm" @click="hotPreviewRewrite">
                    <PenLine class="h-3.5 w-3.5" /> 去仿写
                  </button>
                  <a v-if="hotPreviewArticle?.sourceUrl" :href="hotPreviewArticle.sourceUrl" target="_blank" class="inline-flex items-center gap-1 text-xs px-3 py-2 rounded-lg border border-divider text-body hover:bg-surface transition-colors">
                    <ExternalLink class="h-3.5 w-3.5" /> 原文
                  </a>
                  <button class="p-1.5 hover:bg-surface rounded-lg transition-colors" @click="showHotPreview = false">
                    <X class="h-5 w-5 text-hint" />
                  </button>
                </div>
              </div>
            </div>
            <div class="flex-1 overflow-auto">
              <div v-if="hotPreviewLoading" class="flex flex-col items-center justify-center py-24 gap-3">
                <Loader2 class="h-8 w-8 animate-spin text-primary-600" />
                <span class="text-sm text-hint">正在解析文章内容...</span>
              </div>
              <div v-else-if="hotPreviewArticle && hotPreviewArticle.content">
                <iframe
                  ref="hotPreviewIframe"
                  :srcdoc="hotPreviewArticle.isFullHtml ? hotPreviewArticle.content : buildPreviewHtml(hotPreviewArticle.content)"
                  class="w-full border-0"
                  style="min-height: 600px"
                  sandbox="allow-same-origin allow-scripts"
                  @load="onHotPreviewIframeLoad"
                />
              </div>
              <div v-else class="flex flex-col items-center justify-center py-24 gap-3 text-hint">
                <svg class="h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                <p class="text-sm">无法解析文章内容，请尝试打开原文查看</p>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
