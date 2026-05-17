import fs from 'fs'
import path from 'path'

const UPLOADS_DIR = path.resolve(__dirname, '../../public/uploads')

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true })
}

function generateFilename(): string {
  const date = new Date().toISOString().split('T')[0].replace(/-/g, '')
  const random = Math.random().toString(36).substring(2, 8)
  return `img_${date}_${random}.png`
}

export async function downloadImage(url: string): Promise<string | null> {
  // Already a local URL — skip
  if (url.startsWith('/uploads/') || url.includes('localhost')) {
    return url
  }

  // Handle data URLs (Stability returns base64 PNGs)
  if (url.startsWith('data:image/')) {
    const filename = generateFilename()
    const filepath = path.join(UPLOADS_DIR, filename)
    const base64 = url.replace(/^data:image\/\w+;base64,/, '')
    fs.writeFileSync(filepath, Buffer.from(base64, 'base64'))
    return `/uploads/${filename}`
  }

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)
    const resp = await fetch(url, { signal: controller.signal })
    clearTimeout(timeout)

    if (!resp.ok) return null

    const buffer = Buffer.from(await resp.arrayBuffer())
    const filename = generateFilename()
    const filepath = path.join(UPLOADS_DIR, filename)
    fs.writeFileSync(filepath, buffer)
    return `/uploads/${filename}`
  } catch {
    return null
  }
}

export function getLocalImagePath(url: string): string | null {
  if (!url.startsWith('/uploads/')) return null
  const filename = url.replace('/uploads/', '')
  const filepath = path.join(UPLOADS_DIR, filename)
  return fs.existsSync(filepath) ? filepath : null
}

export function deleteLocalImage(url: string): boolean {
  const filepath = getLocalImagePath(url)
  if (!filepath) return false
  try {
    fs.unlinkSync(filepath)
    return true
  } catch {
    return false
  }
}
