import * as fs from 'fs'
import * as path from 'path'

const MPTEXT_BASE = 'https://down.mptext.top'
const KEY_FILE = path.join(__dirname, '..', '..', '.mptext-key')

let storedAuthKey = ''

// Load key from disk on startup
try {
  if (fs.existsSync(KEY_FILE)) {
    storedAuthKey = fs.readFileSync(KEY_FILE, 'utf-8').trim()
    if (storedAuthKey) console.log('[mptext] Loaded saved API key')
  }
} catch { /* ignore */ }

export function setAuthKey(key: string) {
  storedAuthKey = key
  try { fs.writeFileSync(KEY_FILE, key, 'utf-8') } catch { /* ignore */ }
}

export function getAuthKey(): string {
  return storedAuthKey
}

function headers(): Record<string, string> {
  return {
    'X-Auth-Key': storedAuthKey,
    'Accept': 'application/json',
  }
}

export async function validateAuthKey(key?: string): Promise<{ valid: boolean; message?: string }> {
  const authKey = key || storedAuthKey
  if (!authKey) return { valid: false, message: '请先配置 API 密钥' }

  try {
    const resp = await fetch(`${MPTEXT_BASE}/api/public/v1/authkey`, {
      headers: { 'X-Auth-Key': authKey },
    })
    const data = await resp.json() as any
    if (data?.code === 0) {
      if (key) storedAuthKey = key
      return { valid: true }
    }
    return { valid: false, message: data?.msg || '密钥无效或已过期' }
  } catch (err: any) {
    return { valid: false, message: err.message || '验证失败' }
  }
}

export async function searchAccounts(keyword: string): Promise<any> {
  if (!storedAuthKey) throw new Error('请先配置 API 密钥')

  const params = new URLSearchParams({ keyword })
  console.log('[mptext] searchAccounts:', keyword)
  const resp = await fetch(`${MPTEXT_BASE}/api/public/v1/account?${params}`, { headers: headers() })
  const data = await resp.json() as any
  console.log('[mptext] account response:', JSON.stringify(data).slice(0, 500))

  if (data?.base_resp?.ret !== 0) {
    if (data?.base_resp?.ret === 200013) throw new Error('操作太频繁，请稍后再试')
    throw new Error(data?.base_resp?.err_msg || '搜索失败')
  }

  return data
}

export async function getArticleList(fakeid: string, begin = 0, size = 20, keyword = ''): Promise<any> {
  if (!storedAuthKey) throw new Error('请先配置 API 密钥')

  const params = new URLSearchParams({
    fakeid,
    begin: String(begin),
    size: String(Math.min(size, 20)),
  })
  if (keyword) params.set('keyword', keyword)

  console.log('[mptext] getArticleList:', `${MPTEXT_BASE}/api/public/v1/article?${params}`)
  const resp = await fetch(`${MPTEXT_BASE}/api/public/v1/article?${params}`, { headers: headers() })
  const data = await resp.json() as any
  console.log('[mptext] article response keys:', Object.keys(data), 'ret:', data?.base_resp?.ret)
  if (data?.articles) console.log('[mptext] articles sample:', JSON.stringify(data.articles).slice(0, 800))

  if (data?.base_resp?.ret !== 0) {
    throw new Error(data?.base_resp?.err_msg || '获取文章列表失败')
  }

  return data
}

export async function downloadArticle(url: string, format: 'html' | 'markdown' | 'text' | 'json' = 'html'): Promise<string> {
  if (!storedAuthKey) throw new Error('请先配置 API 密钥')

  const params = new URLSearchParams({ url, format })
  console.log('[mptext] downloadArticle:', `${MPTEXT_BASE}/api/public/v1/download?${params}`)
  const resp = await fetch(`${MPTEXT_BASE}/api/public/v1/download?${params}`, { headers: headers() })

  const contentType = resp.headers.get('content-type') || ''
  const raw = await resp.text()
  console.log('[mptext] download contentType:', contentType, 'status:', resp.status, 'body length:', raw.length, 'preview:', raw.slice(0, 300))

  if (contentType.includes('application/json')) {
    try {
      const json = JSON.parse(raw) as any
      if (json?.content) return json.content
      if (json?.data?.content) return json.data.content
      if (json?.html) return json.html
    } catch { /* not JSON, return raw */ }
  }

  return raw
}

export async function getAccountByUrl(url: string): Promise<any> {
  if (!storedAuthKey) throw new Error('请先配置 API 密钥')

  const params = new URLSearchParams({ url })
  const resp = await fetch(`${MPTEXT_BASE}/api/public/v1/accountbyurl?${params}`, { headers: headers() })
  return await resp.json()
}
