import Router from 'koa-router'
import { Project } from '../models/Project'
import { CodeSymbol } from '../models/CodeSymbol'
import fs from 'fs'
import path from 'path'
import os from 'os'
import { PassThrough } from 'stream'
import { indexWithRg } from '../services/indexer'
import { Op } from 'sequelize'
import { encrypt, decrypt } from '../services/encryption'

const PROJECTS_DIR = path.join(os.homedir(), '.aiarticle', 'projects')
const CREDS_FILE = path.join(os.homedir(), '.aiarticle', 'git-credentials')

export const projectRoutes = new Router({ prefix: '/projects' })

// ─── Global Git Credentials ───

function loadCredentials(): { username: string; token: string } {
  try {
    if (fs.existsSync(CREDS_FILE)) {
      const decrypted = decrypt(fs.readFileSync(CREDS_FILE, 'utf8'))
      return JSON.parse(decrypted)
    }
  } catch {}
  return { username: '', token: '' }
}

function saveCredentials(username: string, token: string) {
  const json = JSON.stringify({ username, token })
  fs.writeFileSync(CREDS_FILE, encrypt(json), { mode: 0o600 })
}

projectRoutes.get('/credentials', async (ctx) => {
  const creds = loadCredentials()
  ctx.body = { code: 200, data: { username: creds.username, has_token: !!creds.token } }
})

projectRoutes.put('/credentials', async (ctx) => {
  const body = ctx.request.body as any
  saveCredentials(body.username || '', body.token || '')
  ctx.body = { code: 200, message: '已保存' }
})

projectRoutes.delete('/credentials', async (ctx) => {
  try { fs.unlinkSync(CREDS_FILE) } catch {}
  ctx.body = { code: 200, message: '已清除' }
})

if (!fs.existsSync(PROJECTS_DIR)) {
  fs.mkdirSync(PROJECTS_DIR, { recursive: true })
}

// ─── CRUD ───

projectRoutes.get('/', async (ctx) => {
  const projects = await Project.findAll({ order: [['updatedAt', 'DESC']] })
  const data = projects.map(p => {
    const mapPath = path.join(p.local_path, 'docs', 'REPO_MAP.md')
    const explainPath = path.join(p.local_path, 'docs', 'EXPLAIN.md')
    return { ...p.toJSON(), has_ai_docs: fs.existsSync(mapPath) || fs.existsSync(explainPath) }
  })
  ctx.body = { code: 200, data }
})

projectRoutes.get('/:id', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }
  ctx.body = { code: 200, data: project }
})

projectRoutes.post('/', async (ctx) => {
  const body = ctx.request.body as any
  const name = body.name?.trim() || '未命名项目'
  const localPath = path.join(PROJECTS_DIR, name.replace(/[^a-zA-Z0-9\u4e00-\u9fff\-_]/g, '_'))

  const project = await Project.create({
    name,
    description: body.description || null,
    git_url: body.git_url || null,
    branch: body.branch || 'main',
    local_path: localPath,
    status: body.git_url ? 'cloning' : 'ready',
  })

  ctx.body = { code: 200, data: project }
})

projectRoutes.put('/:id', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }
  await project.update(ctx.request.body as any)
  ctx.body = { code: 200, data: project }
})

projectRoutes.delete('/:id', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }
  await CodeSymbol.destroy({ where: { project_id: project.id } })
  try { fs.rmSync(project.local_path, { recursive: true, force: true }) } catch {}
  await project.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})

// ─── Clone ───

projectRoutes.post('/:id/clone', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }
  if (!project.git_url) { ctx.status = 400; ctx.body = { code: 400, message: '项目没有 git URL' }; return }

  ctx.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' })
  ctx.status = 200
  const stream = new PassThrough()
  ctx.body = stream
  const send = (d: Record<string, any>) => stream.write(`data: ${JSON.stringify(d)}\n\n`)

  try {
    if (fs.existsSync(project.local_path)) fs.rmSync(project.local_path, { recursive: true, force: true })

    const body = (ctx.request as any).body || {}
    const username = body.username as string || ''
    const token = body.token as string || ''

    // Load global credentials as fallback
    const globalCreds = loadCredentials()
    const effectiveUser = username || globalCreds.username || ''
    const effectiveToken = token || globalCreds.token || ''

    // Build authenticated URL — avoid URL() which encodes special chars
    let cloneUrl = project.git_url
    if (effectiveUser || effectiveToken) {
      cloneUrl = cloneUrl.replace(/^https?:\/\//, `https://${effectiveUser}:${effectiveToken}@`)
    }

    send({ type: 'log', text: `正在克隆 ${project.git_url}...\n分支: ${project.branch}${effectiveUser ? '\n认证: ' + effectiveUser + (token ? '' : ' (全局凭证)') : ''}\n\n` })

    // Use direct git spawn with GIT_TERMINAL_PROMPT=0 to avoid hanging on prompts
    const { spawn } = await import('child_process')
    await new Promise<void>((resolve, reject) => {
      const args = ['clone', '--branch', project.branch, '--single-branch', cloneUrl, project.local_path]
      const child = spawn('git', args, {
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_ASKPASS: 'echo' },
        stdio: ['ignore', 'pipe', 'pipe'],
      })

      let stderr = ''
      child.stdout?.on('data', (d: Buffer) => {
        send({ type: 'log', text: d.toString() })
      })
      child.stderr?.on('data', (d: Buffer) => {
        stderr += d.toString()
        send({ type: 'log', text: d.toString() })
      })

      child.on('close', (code) => {
        if (code === 0) resolve()
        else reject(new Error(stderr.trim() || `git clone 退出码 ${code}`))
      })
      child.on('error', reject)
    })

    await project.update({ status: 'ready' })
    send({ type: 'done', success: true, text: '\n克隆完成！' })
  } catch (err: any) {
    await project.update({ status: 'error', error_message: err.message })
    send({ type: 'done', success: false, text: `\n克隆失败: ${err.message}` })
  }
  stream.end()
  ctx.req.on('close', () => stream.end())
})

// ─── File Tree ───

function buildFileTree(dir: string, basePath: string, depth = 0): any[] {
  if (depth > 8) return []
  const entries: any[] = []
  try {
    const items = fs.readdirSync(dir, { withFileTypes: true })
    for (const item of items) {
      if (item.name.startsWith('.') || item.name === 'node_modules' || item.name === 'dist' || item.name === '.git' || item.name === 'target') continue
      const fp = path.join(dir, item.name)
      const rp = path.relative(basePath, fp)
      if (item.isDirectory()) {
        const children = buildFileTree(fp, basePath, depth + 1)
        entries.push({ name: item.name, path: rp, type: 'directory', children })
      } else {
        entries.push({ name: item.name, path: rp, type: 'file', size: fs.statSync(fp).size })
      }
    }
  } catch {}
  return entries.sort((a, b) => a.type !== b.type ? (a.type === 'directory' ? -1 : 1) : a.name.localeCompare(b.name))
}

projectRoutes.get('/:id/tree', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }
  if (!fs.existsSync(project.local_path)) { ctx.body = { code: 200, data: [] }; return }
  ctx.body = { code: 200, data: buildFileTree(project.local_path, project.local_path) }
})

// ─── File Read/Write ───

projectRoutes.get('/:id/file', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }
  const fp = ctx.query.path as string
  if (!fp) { ctx.status = 400; ctx.body = { code: 400, message: '缺少 path' }; return }
  const full = path.join(project.local_path, fp)
  if (!full.startsWith(project.local_path)) { ctx.status = 403; ctx.body = { code: 403, message: '路径越权' }; return }
  if (!fs.existsSync(full)) { ctx.status = 404; ctx.body = { code: 404, message: '文件不存在' }; return }
  const content = fs.readFileSync(full, 'utf-8')
  ctx.body = { code: 200, data: { content, path: fp, language: path.extname(fp).replace('.', '') } }
})

projectRoutes.put('/:id/file', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }
  const body = ctx.request.body as any
  if (!body.path || !body.content) { ctx.status = 400; ctx.body = { code: 400, message: '缺少参数' }; return }
  const full = path.join(project.local_path, body.path)
  if (!full.startsWith(project.local_path)) { ctx.status = 403; ctx.body = { code: 403, message: '路径越权' }; return }
  const dir = path.dirname(full)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(full, body.content, 'utf-8')
  ctx.body = { code: 200, message: '保存成功' }
})

// ─── Indexing (SSE progress) ───

function extractSymbols(filePath: string, content: string): Array<{ name: string; kind: string; line: number; signature: string | null; doc_comment: string | null }> {
  const symbols: Array<{ name: string; kind: string; line: number; signature: string | null; doc_comment: string | null }> = []
  const ext = path.extname(filePath)
  const lines = content.split('\n')

  function getDocComment(lineIdx: number): string | null {
    // Look for JSDoc /** ... */ or // comments before this line
    const comments: string[] = []
    let i = lineIdx - 1
    let inBlock = false
    while (i >= 0 && i > lineIdx - 20) {
      const l = lines[i]?.trim()
      if (l?.endsWith('*/')) { inBlock = true; i--; continue }
      if (l?.startsWith('*') || l?.startsWith('* ')) { if (inBlock) comments.unshift(l.replace(/^\*\s?/, '')); i--; continue }
      if (l?.startsWith('/**')) { comments.unshift(l.replace(/^\/\*\*\s?/, '')); break }
      if (l?.startsWith('//')) { comments.unshift(l.replace(/^\/\/\s?/, '')); i--; continue }
      break
    }
    return comments.length > 0 ? comments.join('\n').trim() : null
  }

  const rules: Array<{ regex: RegExp; kind: string; exts: string[] }> = [
    { regex: /(?:export\s+(?:default\s+)?)?(?:async\s+)?function\s+(\w+)\s*\((.*?)\)(?:\s*:\s*[\w<>\[\],\s|&]+)?/g, kind: 'function', exts: ['.js', '.ts', '.jsx', '.tsx', '.mjs'] },
    { regex: /(?:export\s+(?:default\s+)?)?class\s+(\w+)(?:\s+extends\s+\w+)?/g, kind: 'class', exts: ['.js', '.ts', '.jsx', '.tsx'] },
    { regex: /(?:export\s+)?(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?\(([^)]*)\)\s*(?::\s*[\w<>\[\],\s|&]+)?\s*=>/g, kind: 'function', exts: ['.js', '.ts', '.jsx', '.tsx'] },
    { regex: /(?:export\s+)?interface\s+(\w+)(?:\s+extends\s+[^{]+)?/g, kind: 'interface', exts: ['.ts', '.tsx'] },
    { regex: /(?:export\s+)?type\s+(\w+)\s*=/g, kind: 'type', exts: ['.ts', '.tsx'] },
    { regex: /(?:export\s+)?enum\s+(\w+)/g, kind: 'type', exts: ['.ts', '.tsx'] },
    { regex: /import\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"]/g, kind: 'import', exts: ['.js', '.ts', '.jsx', '.tsx'] },
    { regex: /import\s+(\w+)\s+from\s*['"]([^'"]+)['"]/g, kind: 'import', exts: ['.js', '.ts', '.jsx', '.tsx'] },
    { regex: /def\s+(\w+)\s*\(([^)]*)\)(?:\s*->\s*\w+)?\s*:/g, kind: 'function', exts: ['.py'] },
    { regex: /class\s+(\w+)(?:\(([^)]*)\))?\s*:/g, kind: 'class', exts: ['.py'] },
    { regex: /func\s+(?:\(\w+\s+\*?\w+\)\s+)?(\w+)\s*\(([^)]*)\)/g, kind: 'function', exts: ['.go'] },
    { regex: /type\s+(\w+)\s+struct/g, kind: 'class', exts: ['.go'] },
    { regex: /type\s+(\w+)\s+interface/g, kind: 'interface', exts: ['.go'] },
    { regex: /(?:pub(?:\s*\(\s*crate\s*\))?\s+)?fn\s+(\w+)\s*(?:<[^>]+>)?\s*\(([^)]*)\)(?:\s*->\s*[^{]+)?/g, kind: 'function', exts: ['.rs'] },
    { regex: /(?:pub\s+)?struct\s+(\w+)/g, kind: 'class', exts: ['.rs'] },
    { regex: /(?:pub\s+)?trait\s+(\w+)/g, kind: 'interface', exts: ['.rs'] },
  ]

  const seen = new Set<string>()
  for (const { regex, kind, exts } of rules) {
    if (!exts.includes(ext)) continue
    const rg = new RegExp(regex.source, regex.flags)
    let match: RegExpExecArray | null
    while ((match = rg.exec(content)) !== null) {
      const key = `${kind}:${match[1]}:${match.index}`
      if (seen.has(key)) continue
      seen.add(key)
      const lineNum = content.substring(0, match.index).split('\n').length
      const doc = getDocComment(lineNum - 1)
      symbols.push({ name: match[1], kind, line: lineNum, signature: match[2] || null, doc_comment: doc })
    }
  }

  if (ext === '.vue') {
    const scriptMatch = content.match(/<script[^>]*>([\s\S]*?)<\/script>/)
    if (scriptMatch) symbols.push(...extractSymbols(filePath + '.ts', scriptMatch[1]))
  }

  return symbols
}

function walkDir(dir: string, basePath: string, files: string[]) {
  const codeExts = ['.js', '.ts', '.jsx', '.tsx', '.vue', '.py', '.go', '.rs', '.java', '.rb', '.php', '.css', '.html', '.json', '.md', '.yaml', '.yml', '.toml', '.sh', '.bash']
  try {
    const items = fs.readdirSync(dir, { withFileTypes: true })
    for (const item of items) {
      if (item.name.startsWith('.') || item.name === 'node_modules' || item.name === 'dist' || item.name === '.git' || item.name === 'target' || item.name === '__pycache__') continue
      const fp = path.join(dir, item.name)
      if (item.isDirectory()) walkDir(fp, basePath, files)
      else if (codeExts.includes(path.extname(item.name))) files.push(fp)
    }
  } catch {}
}

projectRoutes.post('/:id/index', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }
  if (!fs.existsSync(project.local_path)) { ctx.status = 400; ctx.body = { code: 400, message: '项目目录不存在' }; return }

  // SSE streaming progress
  ctx.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' })
  ctx.status = 200
  const stream = new PassThrough()
  ctx.body = stream
  const send = (d: Record<string, any>) => stream.write(`data: ${JSON.stringify(d)}\n\n`)

  try {
    await CodeSymbol.destroy({ where: { project_id: project.id } })
    send({ type: 'progress', phase: 'scanning', text: '正在使用 ripgrep 扫描项目...', percent: 0 })

    // Use rg-based indexer (10x faster, more accurate)
    const result = indexWithRg(project.local_path, (msg, percent) => {
      send({ type: 'progress', phase: 'parsing', text: msg, percent, done: 0, total: 0, symbols_found: 0 })
    })

    // Batch insert symbols (no hard limit)
    const batchSize = 200
    const symbols = result.symbols
    for (let i = 0; i < symbols.length; i += batchSize) {
      const batch = symbols.slice(i, i + batchSize).map(s => ({ project_id: project.id, ...s }))
      await CodeSymbol.bulkCreate(batch, { ignoreDuplicates: true })
      send({
        type: 'progress', phase: 'saving',
        text: `保存符号 ${Math.min(i + batchSize, symbols.length)}/${symbols.length}`,
        percent: 80 + Math.round((i / symbols.length) * 15),
        done: Math.min(i + batchSize, symbols.length), total: symbols.length,
        symbols_found: Math.min(i + batchSize, symbols.length),
      })
    }

    await project.update({ indexed: true, symbol_count: symbols.length, last_indexed_at: new Date() as any })

    // Write context file
    const contextPath = path.join(project.local_path, '.aiarticle-context.md')
    let contextMd = `# ${project.name} — AI 上下文索引\n\n`
    contextMd += `> **索引时间**: ${new Date().toISOString()}\n`
    contextMd += `> **符号总数**: ${symbols.length}\n`
    contextMd += `> **文件总数**: ${result.files.length}\n`
    if (project.git_url) contextMd += `> **仓库**: ${project.git_url}\n`
    contextMd += `\n---\n\n${result.contextMd}`
    fs.writeFileSync(contextPath, contextMd, 'utf-8')

    send({ type: 'done', success: true, text: `索引完成！共 ${symbols.length} 个符号`, total: symbols.length, done: symbols.length, symbols: symbols.length, percent: 100, contextFile: '.aiarticle-context.md' })
  } catch (err: any) {
    send({ type: 'error', text: `索引失败: ${err.message}` })
  }

  stream.end()
  ctx.req.on('close', () => stream.end())
})

// ─── Search ───

projectRoutes.get('/:id/search', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }

  const q = ctx.query.q as string || ''
  const kind = ctx.query.kind as string || ''
  const where: any = { project_id: project.id }
  if (q) where.name = { [Op.like]: `%${q}%` }
  if (kind) where.kind = kind

  const symbols = await CodeSymbol.findAll({ where, limit: 200, order: [['name', 'ASC']] })
  const fileMatches = await CodeSymbol.findAll({
    where: { project_id: project.id, ...(q ? { file_path: { [Op.like]: `%${q}%` } } : {}) },
    limit: 50, order: [['file_path', 'ASC']], attributes: ['file_path'], group: ['file_path'],
  })

  ctx.body = { code: 200, data: { symbols, fileMatches: fileMatches.map(f => f.file_path), total: symbols.length } }
})

// ─── View Index File ───

projectRoutes.get('/:id/index-file', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }
  const contextPath = path.join(project.local_path, '.aiarticle-context.md')
  if (!fs.existsSync(contextPath)) { ctx.status = 404; ctx.body = { code: 404, message: '索引文件不存在，请先构建索引' }; return }
  const content = fs.readFileSync(contextPath, 'utf-8')
  ctx.body = { code: 200, data: { content, path: contextPath } }
})

// ─── AI Context ───

projectRoutes.get('/:id/context', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }

  const symbols = await CodeSymbol.findAll({ where: { project_id: project.id }, attributes: ['kind'] })
  const counts: Record<string, number> = {}
  symbols.forEach(s => { counts[s.kind] = (counts[s.kind] || 0) + 1 })

  const topDirs = fs.existsSync(project.local_path)
    ? fs.readdirSync(project.local_path, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('.') && d.name !== 'node_modules').map(d => d.name)
    : []

  // Check AI docs
  const aiMapPath = path.join(project.local_path, 'docs', 'REPO_MAP.md')
  const aiExplainPath = path.join(project.local_path, 'docs', 'EXPLAIN.md')
  const hasAiDocs = fs.existsSync(aiMapPath) || fs.existsSync(aiExplainPath)

  ctx.body = { code: 200, data: { name: project.name, path: project.local_path, git_url: project.git_url, symbols: counts, top_dirs: topDirs, indexed: project.indexed, has_ai_docs: hasAiDocs } }
})

// ─── AI 深度索引 (ExplainThisRepo LLM analysis) ───

const AI_INDEX_DIR = path.join(os.homedir(), '.aiarticle', 'ai-index')

interface AiIndexStatus {
  status: 'running' | 'done' | 'error'
  phase: string
  text: string
  percent: number
  success: boolean
  map_generated: boolean
  explain_generated: boolean
}

function writeIndexStatus(projectId: number, data: Partial<AiIndexStatus>) {
  if (!fs.existsSync(AI_INDEX_DIR)) fs.mkdirSync(AI_INDEX_DIR, { recursive: true })
  const file = path.join(AI_INDEX_DIR, `${projectId}.json`)
  fs.writeFileSync(file, JSON.stringify(data), 'utf-8')
}

function readIndexStatus(projectId: number): AiIndexStatus | null {
  const file = path.join(AI_INDEX_DIR, `${projectId}.json`)
  if (!fs.existsSync(file)) return null
  try { return JSON.parse(fs.readFileSync(file, 'utf-8')) } catch { return null }
}

// Start AI index (fire-and-forget, check status via GET /:id/ai-index/status)
projectRoutes.post('/:id/ai-index', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }
  if (!fs.existsSync(project.local_path)) { ctx.status = 400; ctx.body = { code: 400, message: '项目目录不存在，请先克隆' }; return }

  const existing = readIndexStatus(project.id)
  if (existing && existing.status === 'running') {
    ctx.body = { code: 200, data: { started: false, message: '索引正在进行中' }, status: existing }
    return
  }

  // Mark as running
  writeIndexStatus(project.id, { status: 'running', phase: 'check', text: '启动中...', percent: 0, success: false, map_generated: false, explain_generated: false })

  // Fire background job via shell — write script to temp file to avoid escaping hell
  const scriptPath = path.join(AI_INDEX_DIR, `_job_${project.id}.sh`)
  const scriptLines = [
    '#!/usr/bin/env bash',
    'set -e',
    '',
    `STATUS_FILE="${path.join(AI_INDEX_DIR, String(project.id))}.json"`,
    `DOCS_DIR="${path.join(project.local_path, 'docs')}"`,
    `PROJECT_DIR="${project.local_path}"`,
    `MAP_PATH="${path.join(project.local_path, 'docs', 'REPO_MAP.md')}"`,
    `EXPLAIN_PATH="${path.join(project.local_path, 'docs', 'EXPLAIN.md')}"`,
    '',
    'ETR=""',
    'if command -v explainthisrepo >/dev/null 2>&1; then ETR="explainthisrepo"',
    'elif command -v etr >/dev/null 2>&1; then ETR="etr"',
    'else',
    '  echo "{ \\"status\\": \\"error\\", \\"phase\\": \\"check\\", \\"text\\": \\"未安装 explainthisrepo\\", \\"percent\\": 0, \\"success\\": false, \\"map_generated\\": false, \\"explain_generated\\": false }" > "$STATUS_FILE"',
    '  exit 1',
    'fi',
    '',
    'update() { echo "$1" > "$STATUS_FILE"; }',
    '',
    'update "{ \\"status\\": \\"running\\", \\"phase\\": \\"stack\\", \\"text\\": \\"检测技术栈...\\", \\"percent\\": 10, \\"success\\": false, \\"map_generated\\": false, \\"explain_generated\\": false }"',
    '',
    'mkdir -p "$DOCS_DIR"',
    '(cd "$PROJECT_DIR" && $ETR . --stack 2>/dev/null) || true',
    '',
    'update "{ \\"status\\": \\"running\\", \\"phase\\": \\"map\\", \\"text\\": \\"生成项目导航地图...\\", \\"percent\\": 20, \\"success\\": false, \\"map_generated\\": false, \\"explain_generated\\": false }"',
    '',
    '(cd "$PROJECT_DIR" && $ETR . --map --output "$MAP_PATH" 2>/dev/null) || true',
    '',
    'update "{ \\"status\\": \\"running\\", \\"phase\\": \\"explain\\", \\"text\\": \\"生成项目详细说明...\\", \\"percent\\": 50, \\"success\\": false, \\"map_generated\\": false, \\"explain_generated\\": false }"',
    '',
    '(cd "$PROJECT_DIR" && $ETR . --detailed --output "$EXPLAIN_PATH" 2>/dev/null) || true',
    '',
    'HAS_MAP=false; HAS_EXPLAIN=false',
    '[ -f "$MAP_PATH" ] && HAS_MAP=true',
    '[ -f "$EXPLAIN_PATH" ] && HAS_EXPLAIN=true',
    '',
    'if [ "$HAS_MAP" = true ] || [ "$HAS_EXPLAIN" = true ]; then',
    '  update "{ \\"status\\": \\"done\\", \\"phase\\": \\"done\\", \\"text\\": \\"AI 深度索引完成！\\", \\"percent\\": 100, \\"success\\": true, \\"map_generated\\": $HAS_MAP, \\"explain_generated\\": $HAS_EXPLAIN }"',
    'else',
    '  update "{ \\"status\\": \\"error\\", \\"phase\\": \\"done\\", \\"text\\": \\"索引生成失败，请检查 LLM 配置\\", \\"percent\\": 0, \\"success\\": false, \\"map_generated\\": false, \\"explain_generated\\": false }"',
    'fi',
    '',
  ].join('\n')

  fs.writeFileSync(scriptPath, scriptLines, { mode: 0o755 })

  const { spawn } = require('child_process')
  const child = spawn('bash', [scriptPath], {
    detached: true,
    stdio: 'ignore',
    env: { ...process.env, HOME: process.env.HOME },
  })
  child.unref()
  // Clean up script after some time
  setTimeout(() => { try { fs.unlinkSync(scriptPath) } catch {} }, 300000)

  ctx.body = { code: 200, data: { started: true, message: 'AI 索引已在后台启动，切换页面不影响进度' }, status: readIndexStatus(project.id) }
})

// Check AI index status (polling)
projectRoutes.get('/:id/ai-index/status', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }

  const status = readIndexStatus(project.id)
  if (!status) {
    ctx.body = { code: 200, data: { status: 'idle', text: '未启动过索引' } }
    return
  }

  ctx.body = { code: 200, data: status }
})

// ─── Git Pull（拉取最新代码）───

projectRoutes.post('/:id/pull', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }
  if (!project.git_url) { ctx.status = 400; ctx.body = { code: 400, message: '非 Git 项目' }; return }
  if (!fs.existsSync(project.local_path)) { ctx.status = 400; ctx.body = { code: 400, message: '项目目录不存在' }; return }

  // SSE streaming
  ctx.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' })
  ctx.status = 200
  const stream = new PassThrough()
  ctx.body = stream
  const send = (d: Record<string, any>) => stream.write(`data: ${JSON.stringify(d)}\n\n`)

  try {
    send({ type: 'log', text: `正在拉取 ${project.git_url} ...\n分支: ${project.branch}\n\n` })

    const { spawn } = require('child_process')

    // git fetch + checkout + pull
    await new Promise<void>((resolve, reject) => {
      const child = spawn('git', ['pull', 'origin', project.branch], {
        cwd: project.local_path,
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_ASKPASS: 'echo' },
        stdio: ['ignore', 'pipe', 'pipe'],
      })

      let stderr = ''
      child.stdout?.on('data', (d: Buffer) => {
        send({ type: 'log', text: d.toString() })
      })
      child.stderr?.on('data', (d: Buffer) => {
        stderr += d.toString()
        send({ type: 'log', text: d.toString() })
      })

      child.on('close', (code: number) => {
        if (code === 0) resolve()
        else reject(new Error(stderr.trim() || `git pull 退出码 ${code}`))
      })
      child.on('error', reject)
    })

    send({ type: 'done', success: true, text: '\n拉取完成！已更新到最新代码。点击 "AI 索引" 即可重新生成项目文档。' })
  } catch (err: any) {
    send({ type: 'done', success: false, text: `\n拉取失败: ${err.message}` })
  }

  stream.end()
  ctx.req.on('close', () => stream.end())
})

// ─── Preview AI index docs ───

projectRoutes.get('/:id/ai-index/preview', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }

  const mapPath = path.join(project.local_path, 'docs', 'REPO_MAP.md')
  const explainPath = path.join(project.local_path, 'docs', 'EXPLAIN.md')

  const result: { repo_map?: string; explain?: string; has_map: boolean; has_explain: boolean } = {
    has_map: fs.existsSync(mapPath),
    has_explain: fs.existsSync(explainPath),
  }

  if (result.has_map) result.repo_map = fs.readFileSync(mapPath, 'utf-8')
  if (result.has_explain) result.explain = fs.readFileSync(explainPath, 'utf-8')

  ctx.body = { code: 200, data: result }
})

// ─── AI 深度源码分析 (deep-index.ts) ───

const DEEP_INDEX_DIR = path.join(os.homedir(), '.aiarticle', 'deep-index')

projectRoutes.post('/:id/deep-index', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }
  if (!fs.existsSync(project.local_path)) { ctx.status = 400; ctx.body = { code: 400, message: '项目目录不存在' }; return }

  const statusFile = path.join(DEEP_INDEX_DIR, `${project.id}.json`)
  const existing = fs.existsSync(statusFile) ? JSON.parse(fs.readFileSync(statusFile, 'utf-8')) : null
  if (existing && existing.status === 'running') {
    ctx.body = { code: 200, data: { started: false, message: '深度分析正在进行中' }, status: existing }
    return
  }

  if (!fs.existsSync(DEEP_INDEX_DIR)) fs.mkdirSync(DEEP_INDEX_DIR, { recursive: true })
  fs.writeFileSync(statusFile, JSON.stringify({ status: 'running', step: 0, total: 5, text: '启动深度分析...' }), 'utf-8')

  const scriptPath = path.join(DEEP_INDEX_DIR, `_deep_${project.id}.sh`)
  const deepScript = path.join(process.cwd().replace('/backend/dist', ''), 'scripts', 'deep-index.ts')
  const targetDocs = path.join(project.local_path, 'docs')
  const deepOutput = path.join(targetDocs, 'AI_DEEP_ANALYSIS.md')
  const scriptLines = [
    '#!/usr/bin/env bash',
    `STATUS_FILE="${statusFile}"`,
    `TARGET="${project.local_path}"`,
    `DEEP_SCRIPT="${deepScript}"`,
    `DEEP_OUTPUT="${deepOutput}"`,
    '',
    'cd "$(dirname "$DEEP_SCRIPT")/.."',
    `npx tsx "$DEEP_SCRIPT" "$TARGET" 2>&1 | while IFS= read -r line; do`,
    '  if [[ "$line" == *"["*"/"*"]"* ]]; then',
    '    step=$(echo "$line" | grep -o "\\\\[[0-9]*/" | tr -d "[/")',
    '    echo "{\\"status\\":\\"running\\",\\"step\\":$step,\\"total\\":5,\\"text\\":\\"$line\\"}" > "$STATUS_FILE"',
    '  fi',
    '  echo "$line"',
    'done',
    '',
    '# Check output',
    'if [ -f "$DEEP_OUTPUT" ]; then',
    '  SIZE=$(wc -c < "$DEEP_OUTPUT")',
    '  echo "{\\"status\\":\\"done\\",\\"step\\":5,\\"total\\":5,\\"text\\":\\"深度分析完成！(${SIZE} bytes)\\"}" > "$STATUS_FILE"',
    'else',
    '  echo "{\\"status\\":\\"error\\",\\"text\\":\\"深度分析失败\\"}" > "$STATUS_FILE"',
    'fi',
  ].join('\n')

  fs.writeFileSync(scriptPath, scriptLines, { mode: 0o755 })

  const { spawn } = require('child_process')
  const child = spawn('bash', [scriptPath], {
    detached: true, stdio: 'ignore',
    env: { ...process.env, HOME: process.env.HOME },
  })
  child.unref()
  setTimeout(() => { try { fs.unlinkSync(scriptPath) } catch {} }, 600000)

  ctx.body = { code: 200, data: { started: true, message: '深度分析已在后台启动' }, status: { status: 'running', step: 0, total: 5 } }
})

projectRoutes.get('/:id/deep-index/status', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }

  const statusFile = path.join(DEEP_INDEX_DIR, `${project.id}.json`)
  const deepFile = path.join(project.local_path, 'docs', 'AI_DEEP_ANALYSIS.md')

  if (fs.existsSync(deepFile)) {
    ctx.body = { code: 200, data: { status: 'done', deep_file: deepFile, size: fs.statSync(deepFile).size } }
    return
  }

  if (fs.existsSync(statusFile)) {
    ctx.body = { code: 200, data: JSON.parse(fs.readFileSync(statusFile, 'utf-8')) }
    return
  }

  ctx.body = { code: 200, data: { status: 'idle' } }
})

// 预览深度分析
projectRoutes.get('/:id/deep-index/preview', async (ctx) => {
  const project = await Project.findByPk(ctx.params.id)
  if (!project) { ctx.status = 404; ctx.body = { code: 404, message: '项目不存在' }; return }

  const deepFile = path.join(project.local_path, 'docs', 'AI_DEEP_ANALYSIS.md')
  if (!fs.existsSync(deepFile)) { ctx.status = 404; ctx.body = { code: 404, message: '深度分析不存在' }; return }

  ctx.body = { code: 200, data: { content: fs.readFileSync(deepFile, 'utf-8') } }
})
