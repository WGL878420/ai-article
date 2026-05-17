#!/usr/bin/env npx tsx
/**
 * deep-index.ts — AI 深度源码分析
 *
 * 把真实源代码发给 LLM 逐模块深入分析，不是表面信号扫描。
 *
 * 用法:
 *   npx tsx scripts/deep-index.ts [项目目录]
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, statSync, mkdirSync } from 'fs'
import { join, relative, extname, basename, dirname } from 'path'
import { execSync } from 'child_process'
import * as os from 'os'

const TARGET = process.argv[2] || process.cwd()
const OUTPUT = join(TARGET, 'docs', 'AI_DEEP_ANALYSIS.md')
const MAX_FILE_SIZE = 25_000
const FILES_PER_MODULE = 3  // how many files to read per module
const READ_PER_FILE = 4000   // max bytes per file

// ── LLM config ──
interface LLMConfig { key: string; url: string; model: string }

function getLLMConfig(): LLMConfig {
  // 1. Try explainthisrepo config
  const cfgPath = join(os.homedir(), '.config', 'explainthisrepo', 'config.toml')
  try {
    const content = readFileSync(cfgPath, 'utf-8')
    const keyMatch = content.match(/api_key\s*=\s*"([^"]+)"/)
    const urlMatch = content.match(/base_url\s*=\s*"([^"]+)"/)
    const modelMatch = content.match(/model\s*=\s*"([^"]+)"/)
    if (keyMatch) return {
      key: keyMatch[1],
      url: urlMatch ? urlMatch[1] : 'https://api.deepseek.com',
      model: modelMatch ? modelMatch[1] : 'deepseek-v4-pro',
    }
  } catch {}

  // 2. Try env
  const key = process.env.OPENAI_API_KEY || process.env.DEEPSEEK_API_KEY || ''
  if (key) return {
    key,
    url: process.env.OPENAI_BASE_URL || 'https://api.deepseek.com',
    model: process.env.OPENAI_MODEL || 'deepseek-v4-pro',
  }

  throw new Error('未找到 LLM 配置。请先运行: explainthisrepo init')
}

// ── File discovery ──
const CODE_EXTS = ['.ts', '.tsx', '.vue', '.js', '.py', '.go', '.rs', '.java', '.rb']
const SKIP_DIRS = new Set([
  'node_modules', 'dist', '.git', 'out', 'release', '__pycache__', 'target',
  '.playwright-mcp', '.superpowers', 'public/assets', 'icons', '.planning',
  'backend/public', 'chrome-extension',
])

const SKIP_MODULE_PREFIXES = ['backend/public', 'backend/dist', 'out/', 'release/']

function isCodeFile(p: string) {
  const ext = extname(p)
  const name = basename(p)
  if (name.endsWith('.d.ts')) return false
  if (name.includes('.test.') || name.includes('.spec.')) return false
  return CODE_EXTS.includes(ext)
}

function collectFiles(dir: string, base: string, files: string[]) {
  try {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || SKIP_DIRS.has(entry.name)) continue
      const fp = join(dir, entry.name)
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules') continue
        collectFiles(fp, base, files)
      } else if (entry.isFile() && isCodeFile(fp)) {
        try {
          const size = statSync(fp).size
          if (size > 0 && size < MAX_FILE_SIZE) files.push(fp)
        } catch {}
      }
    }
  } catch {}
}

function groupByModule(files: string[], base: string): [string, string[]][] {
  const groups: Record<string, string[]> = {}
  for (const f of files) {
    const rel = relative(base, f)
    const parts = rel.split('/')
    let key = parts.slice(0, Math.min(3, parts.length - 1)).join('/')
    if (!key) key = 'root'
    if (!groups[key]) groups[key] = []
    groups[key].push(f)
  }
  // Sort: most files first, take top 12
  return Object.entries(groups)
    .filter(([k]) => !SKIP_MODULE_PREFIXES.some(p => k.startsWith(p)))
    .sort(([, a], [, b]) => b.length - a.length)
    .slice(0, 5)  // Top 5 modules
}

function pickKeyFiles(files: string[], base: string): string[] {
  // Prefer: index.ts, router, store, model, route, service, main
  const priority = ['index.ts', 'main.ts', 'router', 'store', 'model', 'route', 'service', 'adapter']
  const sorted = [...files].sort((a, b) => {
    const nameA = basename(a).toLowerCase()
    const nameB = basename(b).toLowerCase()
    const pa = priority.findIndex(p => nameA.includes(p))
    const pb = priority.findIndex(p => nameB.includes(p))
    if (pa !== -1 && pb !== -1) return pa - pb
    if (pa !== -1) return -1
    if (pb !== -1) return 1
    return statSync(a).size - statSync(b).size // smaller files preferred
  })
  return sorted.slice(0, FILES_PER_MODULE)
}

// ── LLM call ──
async function callLLM(systemPrompt: string, userPrompt: string, maxTokens = 2048): Promise<string> {
  const cfg = getLLMConfig()
  const url = cfg.url.endsWith('/v1') ? cfg.url : cfg.url + '/v1'

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 180000) // 3min timeout

  try {
    const res = await fetch(url + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${cfg.key}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: maxTokens,
      }),
      signal: controller.signal,
    })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`LLM API 错误 ${res.status}: ${text.slice(0, 200)}`)
  }

  const json = await res.json() as any
    return json.choices?.[0]?.message?.content || '(空)'
  } finally {
    clearTimeout(timeout)
  }
}

// ── Prompts ──
const MODULE_PROMPT = `你是资深软件架构师。请深入分析以下模块的源代码。

要求用中文，Markdown 格式，包含：

## 模块职责
- 这个模块在系统中扮演什么角色？核心功能是什么？

## 关键组件
列出每个重要文件及其核心导出（函数/类/接口），格式：
- \`文件名:行号\` — **函数名/类名** — 一句话职责

## 数据流
- 数据从哪里来、到哪里去？经过哪些处理步骤？

## 依赖关系
- 依赖哪些内部模块和外部库？

## 配置 & 环境变量
- 用到了哪些配置？

## 注意事项
- 边界情况、并发风险、隐藏的坑

精炼但不要遗漏重要信息。每个模块分析控制在 2000 字以内。`

const OVERVIEW_PROMPT = `你是资深软件架构师。基于所有模块分析，写出项目架构总览。

要求用中文，Markdown：

## 系统架构层次
用文字描述各层关系（前端 → API → 业务层 → 数据层 → 外部服务）

## 核心业务流程（3-5个）
每个流程列出完整的数据流向，标注关键文件和函数

## 技术栈与决策
列出关键技术选型，说明为什么这样选

## 安全 & 许可证
认证、授权、加密、许可证机制

## 扩展点
添加新功能的最佳切入点

## 风险 & 技术债务
可能出问题的区域和改进建议`

// ── Main ──
async function main() {
  console.log(`\n🔬 AI 深度源码分析`)
  console.log(`📂 目标: ${TARGET}\n`)

  // Phase 1: Collect & group
  console.log('📂 第1步: 扫描源代码...')
  const allFiles: string[] = []
  collectFiles(TARGET, TARGET, allFiles)
  console.log(`   找到 ${allFiles.length} 个源文件`)

  const modules = groupByModule(allFiles, TARGET)
  console.log(`   分为 ${modules.length} 个模块\n`)

  // Phase 2: Analyze each module
  const results: string[] = []
  let idx = 0

  for (const [moduleName, moduleFiles] of modules) {
    idx++
    const keyFiles = pickKeyFiles(moduleFiles, TARGET)
    if (keyFiles.length === 0) continue

    console.log(`🔍 [${idx}/${modules.length}] 分析 ${moduleName} (${moduleFiles.length} 文件, 采样${keyFiles.length})...`)

    // Build code context
    let codeBlock = ''
    for (const f of keyFiles) {
      try {
        const rel = relative(TARGET, f)
        const content = readFileSync(f, 'utf-8').slice(0, READ_PER_FILE)
        codeBlock += `\n### ${rel}\n\`\`\`\n${content}\n\`\`\`\n`
      } catch {}
    }

    try {
      const analysis = await callLLM(
        MODULE_PROMPT,
        `模块路径: ${moduleName}\n文件数: ${moduleFiles.length}\n\n源代码:\n${codeBlock}`,
        2048  // shorter per-module output
      )
      results.push(`## ${moduleName}\n\n${analysis}\n\n---\n`)
      console.log(`   ✅`)
    } catch (e: any) {
      console.log(`   ⚠️ 跳过: ${e.message.slice(0, 80)}`)
    }
  }

  if (results.length === 0) {
    console.error('❌ 没有成功分析任何模块')
    process.exit(1)
  }

  // Phase 3: Generate overview
  console.log(`\n🎯 生成项目架构总览...`)
  const overview = await callLLM(
    OVERVIEW_PROMPT,
    `以下是对 ${results.length} 个模块的详细分析:\n\n${results.join('\n').slice(0, 25000)}`,
    8192
  )

  // Phase 4: Compile
  console.log(`📝 编译最终文档...\n`)
  const doc = [
    `# 🔬 AI 深度源码分析 — ${basename(TARGET)}`,
    '',
    `> **生成时间**: ${new Date().toLocaleString('zh-CN')}`,
    `> **源文件数**: ${allFiles.length}`,
    `> **分析模块数**: ${results.length}`,
    `> **分析模型**: ${getLLMConfig().model}`,
    '',
    '---',
    '',
    '## 📐 架构总览',
    '',
    overview,
    '',
    '---',
    '',
    '## 📦 模块详细分析',
    '',
    ...results,
  ].join('\n')

  const dir = dirname(OUTPUT)
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  writeFileSync(OUTPUT, doc, 'utf-8')

  console.log(`✅ 完成!`)
  console.log(`   📄 ${OUTPUT} (${(statSync(OUTPUT).size / 1024).toFixed(1)} KB)`)
  console.log(`   📏 ${allFiles.length} 文件, ${results.length} 模块已分析\n`)
}

main().catch(e => { console.error(e); process.exit(1) })
