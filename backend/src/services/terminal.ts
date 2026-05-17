import { Server as HttpServer, IncomingMessage } from 'http'
import { WebSocketServer, WebSocket } from 'ws'
import { platform } from 'os'

let pty: any = null
try {
  pty = require('node-pty')
} catch {
  console.warn('[Terminal] node-pty not available, terminal feature disabled')
}

export function createTerminalServer(httpServer: HttpServer) {
  if (!pty) {
    console.log('[Terminal] Skipped (node-pty not installed)')
    return
  }

  const wss = new WebSocketServer({ noServer: true })

  httpServer.on('upgrade', (request: IncomingMessage, socket, head) => {
    const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`)
    if (url.pathname !== '/terminal') return

    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request)
    })
  })

  wss.on('connection', (ws: WebSocket, _request: IncomingMessage) => {
    const shell = platform() === 'win32' ? 'powershell.exe' : (process.env.SHELL || '/bin/zsh')
    const shellArgs = platform() === 'win32' ? [] : ['-i']
    const shellEnv: Record<string, string> = { ...process.env as Record<string, string>, TERM: 'xterm-256color' }
    delete shellEnv.npm_config_prefix

    const ptyProcess = pty.spawn(shell, shellArgs, {
      name: 'xterm-256color',
      cols: 120,
      rows: 40,
      cwd: process.cwd(),
      env: shellEnv,
    })

    ptyProcess.onData((data: string) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(data)
      }
    })

    ws.on('message', (data: Buffer) => {
      try {
        const msg = data.toString()
        if (msg.startsWith('\x1b[') || msg.charCodeAt(0) < 32 || msg.includes('\r') || msg.includes('\t')) {
          ptyProcess.write(msg)
        } else {
          const parsed = JSON.parse(msg)
          if (parsed.type === 'resize' && parsed.cols && parsed.rows) {
            ptyProcess.resize(parsed.cols, parsed.rows)
          }
        }
      } catch {
        try { ptyProcess.write(data.toString()) } catch {}
      }
    })

    ws.on('close', () => ptyProcess.kill())
    ws.on('error', () => ptyProcess.kill())
  })

  console.log('[Terminal] WebSocket server ready (path /terminal)')
}
