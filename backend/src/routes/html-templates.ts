import Router from 'koa-router'
import { HtmlTemplate } from '../models/HtmlTemplate'

const DEFAULT_PREVIEW = {
  title: '示例标题：占位内容将在此处展示',
  author: 'AiArticle',
  date: '2026-05-15',
  digest: '这是摘要预览占位，用于公众号多图文摘要或列表展示。',
  content: '<p style="margin:0 0 14px;line-height:1.75;color:#333;">正文段落示例：请将 Markdown 转为 HTML 后传入 <code style="background:#f0f0f0;padding:2px 6px;border-radius:4px;font-size:0.9em;">content</code>。支持多段与<strong>强调</strong>。</p><p style="margin:0;line-height:1.75;color:#444;">第二段用于预览行距与段落间距。</p>',
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function applyPlaceholders(html: string, vars: Record<string, string>): string {
  let out = html
  for (const [key, val] of Object.entries(vars)) {
    const re = new RegExp(`\\{\\{${key}\\}\\}`, 'g')
    out = out.replace(re, val)
  }
  return out
}

function qstr(v: string | string[] | undefined): string | undefined {
  if (v == null) return undefined
  return Array.isArray(v) ? v[0] : v
}

function previewVars(query: Record<string, string | string[] | undefined>): Record<string, string> {
  const titleRaw = qstr(query.title)
  const authorRaw = qstr(query.author)
  const dateRaw = qstr(query.date)
  const digestRaw = qstr(query.digest)
  const contentRaw = qstr(query.content)
  const title = titleRaw != null && titleRaw !== '' ? titleRaw : DEFAULT_PREVIEW.title
  const author = authorRaw != null && authorRaw !== '' ? authorRaw : DEFAULT_PREVIEW.author
  const date = dateRaw != null && dateRaw !== '' ? dateRaw : DEFAULT_PREVIEW.date
  const digest = digestRaw != null && digestRaw !== '' ? digestRaw : DEFAULT_PREVIEW.digest
  let content = contentRaw != null && contentRaw !== '' ? contentRaw : DEFAULT_PREVIEW.content
  if (!/[<>]/.test(content)) {
    content = `<p style="margin:0;line-height:1.75;color:#333;">${escapeHtml(content).replace(/\n/g, '</p><p style="margin:14px 0 0;line-height:1.75;color:#333;">')}</p>`
  }
  return { title, author, date, digest, content }
}

export const htmlTemplateRoutes = new Router({ prefix: '/html-templates' })

htmlTemplateRoutes.get('/', async (ctx) => {
  const { category } = ctx.query
  const where = category && String(category).trim() !== ''
    ? { category: String(category).trim() }
    : undefined
  const list = await HtmlTemplate.findAll({
    where,
    order: [['sort_order', 'ASC'], ['id', 'ASC']],
  })
  ctx.body = { code: 200, data: list }
})

htmlTemplateRoutes.get('/:id/preview', async (ctx) => {
  const id = Number(ctx.params.id)
  if (Number.isNaN(id)) {
    ctx.status = 400
    ctx.body = { code: 400, message: '无效的模板 ID' }
    return
  }
  const row = await HtmlTemplate.findByPk(id)
  if (!row) {
    ctx.status = 404
    ctx.body = { code: 404, message: '模板不存在' }
    return
  }
  const vars = previewVars(ctx.query)
  const inner = applyPlaceholders(row.html_content, vars)
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(vars.title)}</title>
</head>
<body style="margin:0;padding:16px;background:#f2f2f2;">
  ${inner}
</body>
</html>`
  ctx.set('Content-Type', 'text/html; charset=utf-8')
  ctx.body = html
})

htmlTemplateRoutes.get('/:id', async (ctx) => {
  const row = await HtmlTemplate.findByPk(ctx.params.id)
  if (!row) {
    ctx.status = 404
    ctx.body = { code: 404, message: '模板不存在' }
    return
  }
  ctx.body = { code: 200, data: row }
})

htmlTemplateRoutes.post('/', async (ctx) => {
  const body = ctx.request.body as Record<string, unknown>
  if (!body?.name || !body?.category || !body?.html_content) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少 name、category 或 html_content' }
    return
  }
  const row = await HtmlTemplate.create({
    name: String(body.name),
    category: String(body.category),
    description: body.description != null ? String(body.description) : null,
    html_content: String(body.html_content),
    thumbnail: body.thumbnail != null ? String(body.thumbnail) : null,
    is_default: Boolean(body.is_default),
    sort_order: typeof body.sort_order === 'number' ? body.sort_order : Number(body.sort_order) || 0,
  })
  ctx.body = { code: 200, data: row }
})

htmlTemplateRoutes.put('/:id', async (ctx) => {
  const row = await HtmlTemplate.findByPk(ctx.params.id)
  if (!row) {
    ctx.status = 404
    ctx.body = { code: 404, message: '模板不存在' }
    return
  }
  const body = ctx.request.body as Record<string, unknown>
  const patch: Partial<{
    name: string
    category: string
    description: string | null
    html_content: string
    thumbnail: string | null
    is_default: boolean
    sort_order: number
  }> = {}
  if (body.name != null) patch.name = String(body.name)
  if (body.category != null) patch.category = String(body.category)
  if (body.description !== undefined) patch.description = body.description == null ? null : String(body.description)
  if (body.html_content != null) patch.html_content = String(body.html_content)
  if (body.thumbnail !== undefined) patch.thumbnail = body.thumbnail == null ? null : String(body.thumbnail)
  if (body.is_default != null) patch.is_default = Boolean(body.is_default)
  if (body.sort_order !== undefined) {
    patch.sort_order = typeof body.sort_order === 'number' ? body.sort_order : Number(body.sort_order) || 0
  }
  await row.update(patch)
  ctx.body = { code: 200, data: row }
})

htmlTemplateRoutes.delete('/:id', async (ctx) => {
  const row = await HtmlTemplate.findByPk(ctx.params.id)
  if (!row) {
    ctx.status = 404
    ctx.body = { code: 404, message: '模板不存在' }
    return
  }
  await row.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})
