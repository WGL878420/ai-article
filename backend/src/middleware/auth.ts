import jwt from 'jsonwebtoken'
import fs from 'fs'
import path from 'path'
import os from 'os'
import crypto from 'crypto'
import type { Context, Next } from 'koa'

const SECRET_DIR = path.join(os.homedir(), '.aiarticle')
const SECRET_FILE = path.join(SECRET_DIR, 'jwt-secret')

function getSecret(): string {
  if (!fs.existsSync(SECRET_FILE)) {
    if (!fs.existsSync(SECRET_DIR)) {
      fs.mkdirSync(SECRET_DIR, { recursive: true })
    }
    const secret = crypto.randomBytes(32).toString('hex')
    fs.writeFileSync(SECRET_FILE, secret, { mode: 0o600 })
  }
  return fs.readFileSync(SECRET_FILE, 'utf8').trim()
}

const JWT_SECRET = getSecret()

export interface TokenPayload {
  sub: number
  iat: number
  exp: number
  type: string
}

export function signToken(userId: number): string {
  return jwt.sign({ sub: userId, type: 'access' }, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_SECRET) as unknown as TokenPayload
}

export async function authMiddleware(ctx: Context, next: Next) {
  const header = ctx.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    ctx.status = 401
    ctx.body = { code: 401, message: '请先登录' }
    return
  }

  let payload: TokenPayload
  try {
    payload = verifyToken(header.slice(7))
  } catch {
    ctx.status = 401
    ctx.body = { code: 401, message: '登录已过期，请重新登录' }
    return
  }

  ctx.state.user = payload
  await next()
}
