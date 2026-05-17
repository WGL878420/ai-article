import fs from 'fs'
import path from 'path'
import { execSync } from 'child_process'

function isRgAvailable(): boolean {
  try { execSync('rg --version', { stdio: 'ignore' }); return true } catch { return false }
}

export interface IndexedSymbol {
  name: string
  kind: string
  line: number
  file_path: string
  signature: string | null
  doc_comment: string | null
}

// Use ripgrep to extract symbols at blazing speed
export function indexWithRg(projectPath: string, onProgress: (msg: string, percent: number) => void): {
  symbols: IndexedSymbol[]
  files: string[]
  contextMd: string
} {
  if (!isRgAvailable()) {
    throw new Error('ripgrep not available')
  }

  onProgress('扫描项目文件...', 0)

  // Get all code files
  let allFiles: string[] = []
  try {
    const output = execSync(
      `rg --files --no-ignore-vcs --type-add 'code:*.{js,ts,jsx,tsx,vue,py,go,rs,java,rb,php,css,html,json,md,yaml,yml,toml,sh}' -t code "${projectPath}"`,
      { maxBuffer: 10 * 1024 * 1024, timeout: 30000, encoding: 'utf-8' }
    )
    allFiles = output.trim().split('\n').filter(f => {
      const rel = path.relative(projectPath, f)
      return rel && !rel.includes('node_modules') && !rel.includes('.git/') && !rel.includes('dist/')
    })
  } catch { return { symbols: [], files: [], contextMd: '索引失败' } }

  onProgress(`找到 ${allFiles.length} 个文件，解析符号...`, 5)
  const total = Math.min(allFiles.length, 3000)

  const patterns: Array<{ pattern: string; kind: string }> = [
    { pattern: '(function|def|func|fn)\\s+\\w+\\s*\\(', kind: 'function' },
    { pattern: '(const|let|var)\\s+\\w+\\s*=\\s*(async\\s*)?\\(', kind: 'function' },
    { pattern: '(class|struct)\\s+\\w+', kind: 'class' },
    { pattern: '(interface|trait)\\s+\\w+', kind: 'interface' },
    { pattern: '(type|enum)\\s+\\w+\\s*[={]', kind: 'type' },
    { pattern: 'import\\s+.*\\s+from\\s+', kind: 'import' },
  ]

  const allSymbols: IndexedSymbol[] = []
  const seen = new Set<string>()

  for (let pi = 0; pi < patterns.length; pi++) {
    const { pattern, kind } = patterns[pi]
    onProgress(`提取 ${kind} 符号...`, 10 + Math.round((pi / patterns.length) * 70))

    try {
      const escaped = pattern.replace(/'/g, "'\\''")
      const typeAdd = `--type-add 'code:*.{js,ts,jsx,tsx,vue,py,go,rs,java,rb,php,css,html,json,md,yaml,yml,toml,sh}'`
      const output = execSync(
        `rg --no-heading --line-number --no-ignore-vcs ${typeAdd} -t code '${escaped}' "${projectPath}"`,
        { maxBuffer: 50 * 1024 * 1024, timeout: 60000, encoding: 'utf-8' }
      )

      for (const line of output.split('\n')) {
        const match = line.match(/^(.+?):(\d+):(.*)$/)
        if (!match) continue
        const [, fp, lineStr, content] = match
        const relPath = path.relative(projectPath, fp)

        // Extract name and signature
        let name = ''
        let signature: string | null = null

        if (kind === 'function') {
          const m = content.match(/(?:function|def|func|fn)\s+(\w+)\s*\(([^)]*)\)/)
          if (m) { name = m[1]; signature = m[2] || null }
          if (!name) {
            const arrow = content.match(/(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?\(([^)]*)\)/)
            if (arrow) { name = arrow[1]; signature = arrow[2] || null }
          }
        } else if (kind === 'class' || kind === 'interface') {
          const m = content.match(/(?:class|struct|interface|trait)\s+(\w+)/)
          if (m) name = m[1]
        } else if (kind === 'type') {
          const m = content.match(/(?:type|enum)\s+(\w+)/)
          if (m) name = m[1]
        } else if (kind === 'import') {
          const m = content.match(/from\s*['"]([^'"]+)['"]/)
          if (m) { name = m[1]; signature = content.trim() }
        }

        if (!name || name.length > 100) continue
        const key = `${kind}:${name}:${relPath}:${lineStr}`
        if (seen.has(key)) continue
        seen.add(key)

        allSymbols.push({
          name, kind,
          line: parseInt(lineStr),
          file_path: relPath,
          signature,
          doc_comment: null,
        })
      }
    } catch (e: any) {
      if (!e.message?.includes('No files')) console.error('[Index] rg error:', e.message)
    }
  }

  // Generate rich context markdown
  const relFiles = allFiles.map(f => path.relative(projectPath, f)).filter(f => f)
  const dirs = new Set(relFiles.map(f => f.split('/')[0]).filter(d => d))

  // Analyze project type
  const hasPackageJson = relFiles.some(f => f === 'package.json')
  const hasTsConfig = relFiles.some(f => f === 'tsconfig.json')
  const hasPyProject = relFiles.some(f => f === 'pyproject.toml' || f === 'setup.py')
  const hasGoMod = relFiles.some(f => f === 'go.mod')
  const hasCargo = relFiles.some(f => f === 'Cargo.toml')

  let contextMd = `# 项目索引\n\n`
  contextMd += `## 📊 概览\n\n`
  contextMd += `| 指标 | 值 |\n|------|------|\n`
  contextMd += `| 文件总数 | ${allFiles.length} |\n`
  contextMd += `| 符号总数 | ${allSymbols.length} |\n`
  contextMd += `| 目录数 | ${dirs.size} |\n`

  // Detect project type
  const types: string[] = []
  if (hasPackageJson) types.push('Node.js/npm')
  if (hasTsConfig) types.push('TypeScript')
  if (hasPyProject) types.push('Python')
  if (hasGoMod) types.push('Go')
  if (hasCargo) types.push('Rust')
  const vueFiles = relFiles.filter(f => f.endsWith('.vue'))
  if (vueFiles.length > 3) types.push('Vue')
  if (types.length > 0) contextMd += `| 项目类型 | ${types.join(', ')} |\n`

  // Symbol stats
  const kindCounts: Record<string, number> = {}
  for (const s of allSymbols) kindCounts[s.kind] = (kindCounts[s.kind] || 0) + 1
  contextMd += `\n## 📈 符号分布\n\n`
  contextMd += `| 类型 | 数量 |\n|------|------|\n`
  for (const [k, v] of Object.entries(kindCounts).sort((a, b) => b[1] - a[1])) {
    contextMd += `| ${k} | ${v} |\n`
  }

  // Directory structure with file counts
  contextMd += `\n## 📁 目录结构\n\n`
  const dirFileCounts: Record<string, number> = {}
  for (const f of relFiles) {
    const d = f.split('/')[0]
    dirFileCounts[d] = (dirFileCounts[d] || 0) + 1
  }
  for (const [d, count] of Object.entries(dirFileCounts).sort((a, b) => b[1] - a[1]).slice(0, 20)) {
    const pct = Math.round((count / relFiles.length) * 100)
    const bar = '█'.repeat(Math.min(pct, 20))
    contextMd += `- \`${d}/\` — ${count} 文件 ${bar}\n`
  }

  // Top files by symbol count
  contextMd += `\n## 📄 关键文件\n\n`
  const fileSymbolCounts: Record<string, number> = {}
  for (const s of allSymbols) {
    fileSymbolCounts[s.file_path] = (fileSymbolCounts[s.file_path] || 0) + 1
  }
  const topFiles = Object.entries(fileSymbolCounts).sort((a, b) => b[1] - a[1]).slice(0, 30)
  for (const [fp, count] of topFiles) {
    const icon = fp.endsWith('.vue') ? '🟢' : fp.endsWith('.ts') ? '🔷' : '📄'
    contextMd += `- ${icon} \`${fp}\` — ${count} 符号\n`
  }

  // Key symbols grouped by kind
  const topFunctions = allSymbols.filter(s => s.kind === 'function').slice(0, 50)
  const topClasses = allSymbols.filter(s => s.kind === 'class').slice(0, 30)
  const topInterfaces = allSymbols.filter(s => s.kind === 'interface').slice(0, 20)

  if (topFunctions.length > 0) {
    contextMd += `\n## ⚡ 核心函数\n\n`
    for (const f of topFunctions) {
      contextMd += `- \`${f.name}(${f.signature || ''})\` — ${f.file_path}:${f.line}\n`
    }
  }
  if (topClasses.length > 0) {
    contextMd += `\n## 🏛️ 核心类/组件\n\n`
    for (const c of topClasses) {
      contextMd += `- \`${c.name}\` — ${c.file_path}:${c.line}\n`
    }
  }
  if (topInterfaces.length > 0) {
    contextMd += `\n## 📋 接口定义\n\n`
    for (const i of topInterfaces) {
      contextMd += `- \`${i.name}\` — ${i.file_path}:${i.line}\n`
    }
  }

  // File listing (comprehensive)
  contextMd += `\n## 📋 完整文件清单\n\n`
  for (const f of relFiles.slice(0, 500)) {
    contextMd += `- ${f}\n`
  }
  if (relFiles.length > 500) contextMd += `\n... 共 ${relFiles.length} 个文件\n`

  return { symbols: allSymbols, files: allFiles, contextMd }
}
