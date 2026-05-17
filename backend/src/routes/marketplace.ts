import Router from 'koa-router'
import { exec, spawn } from 'child_process'
import { PassThrough } from 'stream'

export const marketplaceRoutes = new Router({ prefix: '/marketplace' })

interface Tool {
  name: string
  label: string
  description: string
  installCmd: string
  npxCmd: string
  checkCmd: string[]
  icon: string
  category: string
}

const tools: Tool[] = [
  {
    name: 'opencode',
    label: 'OpenCode',
    description: 'AI 编程助手 CLI，交互式代码生成与项目管理',
    installCmd: 'npm install -g opencode',
    npxCmd: 'npx opencode',
    checkCmd: ['opencode', '--version'],
    icon: 'opencode',
    category: 'AI 编程',
  },
  {
    name: 'claude',
    label: 'Claude Code',
    description: 'Anthropic 官方 CLI 编程助手，直接在终端中使用 Claude',
    installCmd: 'npm install -g @anthropic-ai/claude-code',
    npxCmd: 'npx @anthropic-ai/claude-code',
    checkCmd: ['claude', '--version'],
    icon: 'claude',
    category: 'AI 编程',
  },
]

function checkInstalled(tool: Tool): Promise<boolean> {
  return new Promise((resolve) => {
    const proc = spawn(tool.checkCmd[0], tool.checkCmd.slice(1), {
      stdio: 'ignore',
      timeout: 5000,
    })
    proc.on('close', (code) => resolve(code === 0))
    proc.on('error', () => resolve(false))
    setTimeout(() => { proc.kill(); resolve(false) }, 5000)
  })
}

marketplaceRoutes.get('/tools', async (ctx) => {
  const results = await Promise.all(tools.map(async (t) => ({
    name: t.name,
    label: t.label,
    description: t.description,
    installCmd: t.installCmd,
    npxCmd: t.npxCmd,
    icon: t.icon,
    category: t.category,
    installed: await checkInstalled(t),
    installing: false, // frontend tracks this
  })))
  ctx.body = { code: 200, data: results }
})

marketplaceRoutes.get('/tools/:name/status', async (ctx) => {
  const tool = tools.find(t => t.name === ctx.params.name)
  if (!tool) { ctx.status = 404; ctx.body = { code: 404, message: '工具不存在' }; return }
  ctx.body = { code: 200, data: { installed: await checkInstalled(tool) } }
})

marketplaceRoutes.post('/tools/:name/install', async (ctx) => {
  const tool = tools.find(t => t.name === ctx.params.name)
  if (!tool) { ctx.status = 404; ctx.body = { code: 404, message: '工具不存在' }; return }

  // SSE stream
  ctx.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  })
  ctx.status = 200

  const stream = new PassThrough()
  ctx.body = stream

  const send = (data: Record<string, any>) => {
    stream.write(`data: ${JSON.stringify(data)}\n\n`)
  }

  // Try npm install -g first, fall back to npx info
  send({ type: 'log', text: `正在安装 ${tool.label}...\n` })
  send({ type: 'log', text: `$ ${tool.installCmd}\n\n` })

  const proc = spawn('npm', ['install', '-g', ...tool.installCmd.split(' ').slice(2)], {
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  proc.stdout?.on('data', (data: Buffer) => {
    send({ type: 'log', text: data.toString() })
  })
  proc.stderr?.on('data', (data: Buffer) => {
    send({ type: 'log', text: data.toString() })
  })

  proc.on('close', async (code) => {
    if (code === 0) {
      send({ type: 'done', success: true, text: `\n${tool.label} 安装完成！在终端中输入 \`${tool.name}\` 即可使用。` })
      stream.end()
    } else {
      send({ type: 'log', text: '\nnpm install -g 失败，尝试 npx 方式...\n' })
      send({ type: 'log', text: `你可以直接在终端中使用: \`${tool.npxCmd}\`\n` })
      send({ type: 'done', success: false, text: `安装失败，但你可以使用 \`${tool.npxCmd}\` 直接在终端中运行（无需安装）。` })
      stream.end()
    }
  })

  proc.on('error', () => {
    send({ type: 'log', text: `\n安装进程启动失败。使用: \`${tool.npxCmd}\`` })
    send({ type: 'done', success: false, text: `安装进程失败，请使用 \`${tool.npxCmd}\`` })
    stream.end()
  })

  ctx.req.on('close', () => {
    proc.kill()
    stream.end()
  })
})
