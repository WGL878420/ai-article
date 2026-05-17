import Router from 'koa-router'
import { CollaborativeDocument } from '../models/CollaborativeDocument'
import { DocumentComment } from '../models/DocumentComment'
import { DocumentVersion } from '../models/DocumentVersion'
import { DocumentOperation } from '../models/DocumentOperation'
import { User } from '../models/User'
import { Op } from 'sequelize'

export const collaborationRoutes = new Router({ prefix: '/collaboration' })

// ─── Users ───

collaborationRoutes.get('/users', async (ctx) => {
  const users = await User.findAll({ order: [['createdAt', 'DESC']] })
  ctx.body = { code: 200, data: users }
})

collaborationRoutes.post('/users', async (ctx) => {
  const body = ctx.request.body as any
  const colors = ['#4F46E5', '#2563EB', '#0D9488', '#E11D48', '#7C3AED', '#EA580C', '#DB2777', '#0891B2']
  const user = await User.create({
    nickname: body.nickname || '匿名用户',
    avatar_color: body.avatar_color || colors[Math.floor(Math.random() * colors.length)],
    license_id: body.license_id || null,
  })
  ctx.body = { code: 200, data: user }
})

collaborationRoutes.get('/users/:id', async (ctx) => {
  const user = await User.findByPk(ctx.params.id)
  if (!user) { ctx.status = 404; ctx.body = { code: 404, message: '用户不存在' }; return }
  ctx.body = { code: 200, data: user }
})

// ─── Documents ───

collaborationRoutes.get('/documents', async (ctx) => {
  const { status, keyword, page = '1', pageSize = '20' } = ctx.query
  const where: any = {}
  if (status) where.status = status
  if (keyword) where.title = { [Op.like]: `%${keyword}%` }
  const offset = (Number(page) - 1) * Number(pageSize)
  const { rows, count } = await CollaborativeDocument.findAndCountAll({
    where,
    include: [{ model: User, as: 'creator', attributes: ['id', 'nickname', 'avatar_color'] }],
    order: [['updatedAt', 'DESC']],
    offset,
    limit: Number(pageSize),
  })
  ctx.body = { code: 200, data: { list: rows, total: count, page: Number(page), pageSize: Number(pageSize) } }
})

collaborationRoutes.get('/documents/:id', async (ctx) => {
  const doc = await CollaborativeDocument.findByPk(ctx.params.id, {
    include: [{ model: User, as: 'creator', attributes: ['id', 'nickname', 'avatar_color'] }],
  })
  if (!doc) { ctx.status = 404; ctx.body = { code: 404, message: '文档不存在' }; return }
  ctx.body = { code: 200, data: doc }
})

collaborationRoutes.post('/documents', async (ctx) => {
  const body = ctx.request.body as any
  const doc = await CollaborativeDocument.create({
    title: body.title || '未命名文档',
    created_by: body.user_id || null,
  })

  await DocumentOperation.create({
    doc_id: doc.id,
    user_id: body.user_id || null,
    op_type: 'create',
    summary: `创建了文档「${doc.title}」`,
  })

  ctx.body = { code: 200, data: doc }
})

collaborationRoutes.put('/documents/:id', async (ctx) => {
  const doc = await CollaborativeDocument.findByPk(ctx.params.id)
  if (!doc) { ctx.status = 404; ctx.body = { code: 404, message: '文档不存在' }; return }
  const body = ctx.request.body as any
  // Convert base64 yjs_state to Buffer if present
  if (body.yjs_state && typeof body.yjs_state === 'string') {
    body.yjs_state = Buffer.from(body.yjs_state, 'base64')
  }
  await doc.update(body)
  ctx.body = { code: 200, data: doc }
})

collaborationRoutes.delete('/documents/:id', async (ctx) => {
  const doc = await CollaborativeDocument.findByPk(ctx.params.id)
  if (!doc) { ctx.status = 404; ctx.body = { code: 404, message: '文档不存在' }; return }
  await DocumentComment.destroy({ where: { doc_id: doc.id } })
  await DocumentVersion.destroy({ where: { doc_id: doc.id } })
  await DocumentOperation.destroy({ where: { doc_id: doc.id } })
  await doc.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})

// Upload HTML → extract content, store as initial yjs_state + html_blocks
collaborationRoutes.post('/documents/:id/upload-html', async (ctx) => {
  const doc = await CollaborativeDocument.findByPk(ctx.params.id)
  if (!doc) { ctx.status = 404; ctx.body = { code: 404, message: '文档不存在' }; return }

  const { html, user_id, filename } = ctx.request.body as any
  if (!html) { ctx.status = 400; ctx.body = { code: 400, message: '缺少 html 内容' }; return }

  // Store the raw HTML as html_blocks for interactive parts
  // The rich text content will be handled by the frontend Tiptap editor
  doc.set('html_blocks', { raw: html, filename: filename || 'uploaded.html' })
  await doc.save()

  await DocumentOperation.create({
    doc_id: doc.id,
    user_id: user_id || null,
    op_type: 'html_block_edit',
    summary: '上传了HTML文件',
    content_diff: html.substring(0, 500),
  })

  ctx.body = { code: 200, data: { html_blocks: doc.html_blocks } }
})

// Export document as HTML
collaborationRoutes.get('/documents/:id/export', async (ctx) => {
  const doc = await CollaborativeDocument.findByPk(ctx.params.id)
  if (!doc) { ctx.status = 404; ctx.body = { code: 404, message: '文档不存在' }; return }

  const blocks = doc.html_blocks as any
  const raw = blocks?.raw || '<html><body></body></html>'
  ctx.set('Content-Type', 'text/html; charset=utf-8')
  ctx.set('Content-Disposition', `attachment; filename="${encodeURIComponent(doc.title)}.html"`)
  ctx.body = raw
})

// ─── Comments ───

collaborationRoutes.get('/documents/:id/comments', async (ctx) => {
  const comments = await DocumentComment.findAll({
    where: { doc_id: ctx.params.id, parent_id: null },
    include: [
      { model: User, as: 'user', attributes: ['id', 'nickname', 'avatar_color'] },
      { model: DocumentComment, as: 'replies', include: [{ model: User, as: 'user', attributes: ['id', 'nickname', 'avatar_color'] }] },
    ],
    order: [['createdAt', 'ASC']],
  })
  ctx.body = { code: 200, data: comments }
})

collaborationRoutes.post('/documents/:id/comments', async (ctx) => {
  const doc = await CollaborativeDocument.findByPk(ctx.params.id)
  if (!doc) { ctx.status = 404; ctx.body = { code: 404, message: '文档不存在' }; return }

  const body = ctx.request.body as any
  const comment = await DocumentComment.create({
    doc_id: Number(ctx.params.id),
    user_id: body.user_id || null,
    content: body.content,
    selection: body.selection || null,
    parent_id: body.parent_id || null,
  })

  const opType = body.parent_id ? 'comment_reply' : 'comment_add'
  const user = body.user_id ? await User.findByPk(body.user_id) : null
  const userName = user?.nickname || '用户'
  await DocumentOperation.create({
    doc_id: Number(ctx.params.id),
    user_id: body.user_id || null,
    op_type: opType,
    summary: opType === 'comment_reply' ? `${userName} 回复了评论` : `${userName} 添加了评论`,
    comment_id: comment.id,
    selection: body.selection || null,
  })

  const fullComment = await DocumentComment.findByPk(comment.id, {
    include: [{ model: User, as: 'user', attributes: ['id', 'nickname', 'avatar_color'] }],
  })
  ctx.body = { code: 200, data: fullComment }
})

collaborationRoutes.put('/documents/:docId/comments/:id', async (ctx) => {
  const comment = await DocumentComment.findByPk(ctx.params.id)
  if (!comment) { ctx.status = 404; ctx.body = { code: 404, message: '评论不存在' }; return }
  await comment.update(ctx.request.body as any)
  ctx.body = { code: 200, data: comment }
})

collaborationRoutes.delete('/documents/:docId/comments/:id', async (ctx) => {
  const comment = await DocumentComment.findByPk(ctx.params.id)
  if (!comment) { ctx.status = 404; ctx.body = { code: 404, message: '评论不存在' }; return }
  await DocumentComment.destroy({ where: { parent_id: comment.id } })
  await comment.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})

collaborationRoutes.put('/documents/:docId/comments/:id/resolve', async (ctx) => {
  const comment = await DocumentComment.findByPk(ctx.params.id)
  if (!comment) { ctx.status = 404; ctx.body = { code: 404, message: '评论不存在' }; return }

  const body = ctx.request.body as any
  await comment.update({ resolved: true })

  const user = body.user_id ? await User.findByPk(body.user_id) : null
  const userName = user?.nickname || '用户'
  await DocumentOperation.create({
    doc_id: Number(ctx.params.docId),
    user_id: body.user_id || null,
    op_type: 'comment_resolve',
    summary: `${userName} 解决了评论`,
    comment_id: comment.id,
  })

  ctx.body = { code: 200, data: comment }
})

collaborationRoutes.put('/documents/:docId/comments/:id/unresolve', async (ctx) => {
  const comment = await DocumentComment.findByPk(ctx.params.id)
  if (!comment) { ctx.status = 404; ctx.body = { code: 404, message: '评论不存在' }; return }

  const body = ctx.request.body as any
  await comment.update({ resolved: false })

  const user = body.user_id ? await User.findByPk(body.user_id) : null
  const userName = user?.nickname || '用户'
  await DocumentOperation.create({
    doc_id: Number(ctx.params.docId),
    user_id: body.user_id || null,
    op_type: 'comment_resolve',
    summary: `${userName} 重新打开了评论`,
    comment_id: comment.id,
  })

  ctx.body = { code: 200, data: comment }
})

// ─── Image upload for comments ───

collaborationRoutes.post('/upload-image', async (ctx) => {
  const files = (ctx.request as any).files
  const file = files?.file
  if (!file) { ctx.status = 400; ctx.body = { code: 400, message: '缺少文件' }; return }

  // Save to a simple uploads directory
  const fs = await import('fs')
  const path = await import('path')
  const uploadDir = path.join(process.cwd(), 'uploads', 'collaboration')
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

  const ext = path.extname(file.originalFilename || '.png')
  const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`
  const destPath = path.join(uploadDir, filename)

  // Copy uploaded file
  const reader = fs.createReadStream(file.filepath)
  const writer = fs.createWriteStream(destPath)
  await new Promise<void>((resolve, reject) => {
    reader.pipe(writer)
    writer.on('finish', resolve)
    writer.on('error', reject)
  })

  const url = `/uploads/collaboration/${filename}`
  ctx.body = { code: 200, data: { url } }
})

// ─── Versions ───

collaborationRoutes.get('/documents/:id/versions', async (ctx) => {
  const versions = await DocumentVersion.findAll({
    where: { doc_id: ctx.params.id },
    include: [{ model: User, as: 'creator', attributes: ['id', 'nickname', 'avatar_color'] }],
    order: [['version', 'DESC']],
  })
  ctx.body = { code: 200, data: versions }
})

collaborationRoutes.post('/documents/:id/versions', async (ctx) => {
  const doc = await CollaborativeDocument.findByPk(ctx.params.id)
  if (!doc) { ctx.status = 404; ctx.body = { code: 404, message: '文档不存在' }; return }

  const body = ctx.request.body as any
  const latest = await DocumentVersion.findOne({
    where: { doc_id: doc.id },
    order: [['version', 'DESC']],
  })
  const nextVersion = (latest?.version || 0) + 1

  const version = await DocumentVersion.create({
    doc_id: doc.id,
    version: nextVersion,
    snapshot: {
      ...(body.snapshot || {}),
      title: doc.title,
      html_blocks: doc.html_blocks,
      yjs_state: doc.yjs_state ? Buffer.from(doc.yjs_state).toString('base64') : null,
    },
    created_by: body.user_id || null,
  })

  const user = body.user_id ? await User.findByPk(body.user_id) : null
  const userName = user?.nickname || '用户'
  await DocumentOperation.create({
    doc_id: doc.id,
    user_id: body.user_id || null,
    op_type: 'version_save',
    summary: `${userName} 保存了版本 v${nextVersion}`,
  })

  ctx.body = { code: 200, data: version }
})

collaborationRoutes.put('/documents/:docId/versions/:id/restore', async (ctx) => {
  const version = await DocumentVersion.findByPk(ctx.params.id)
  if (!version) { ctx.status = 404; ctx.body = { code: 404, message: '版本不存在' }; return }

  const body = ctx.request.body as any
  const doc = await CollaborativeDocument.findByPk(ctx.params.docId)
  if (doc && version.snapshot) {
    const snap = version.snapshot as any
    const update: any = { title: snap.title || doc.title, html_blocks: snap.html_blocks || doc.html_blocks }
    if (snap.yjs_state) {
      update.yjs_state = Buffer.from(snap.yjs_state, 'base64')
    }
    await doc.update(update)
  }

  const user = body.user_id ? await User.findByPk(body.user_id) : null
  const userName = user?.nickname || '用户'
  await DocumentOperation.create({
    doc_id: Number(ctx.params.docId),
    user_id: body.user_id || null,
    op_type: 'version_restore',
    summary: `${userName} 恢复到了版本 v${version.version}`,
  })

  ctx.body = { code: 200, data: version }
})

// ─── Operations (操作历史) ───

collaborationRoutes.get('/documents/:id/operations', async (ctx) => {
  const { page = '1', pageSize = '50' } = ctx.query
  const offset = (Number(page) - 1) * Number(pageSize)
  const { rows, count } = await DocumentOperation.findAndCountAll({
    where: { doc_id: ctx.params.id },
    include: [
      { model: User, as: 'user', attributes: ['id', 'nickname', 'avatar_color'] },
    ],
    order: [['createdAt', 'DESC']],
    offset,
    limit: Number(pageSize),
  })
  ctx.body = { code: 200, data: { list: rows, total: count, page: Number(page), pageSize: Number(pageSize) } }
})

// Log an edit operation (called by Hocuspocus on-change hook or frontend)
collaborationRoutes.post('/documents/:id/operations', async (ctx) => {
  const doc = await CollaborativeDocument.findByPk(ctx.params.id)
  if (!doc) { ctx.status = 404; ctx.body = { code: 404, message: '文档不存在' }; return }

  const body = ctx.request.body as any
  const op = await DocumentOperation.create({
    doc_id: Number(ctx.params.id),
    user_id: body.user_id || null,
    op_type: body.op_type || 'edit',
    summary: body.summary || '编辑了文档',
    content_diff: body.content_diff || null,
    yjs_update: body.yjs_update ? Buffer.from(body.yjs_update, 'base64') : null,
    selection: body.selection || null,
    comment_id: body.comment_id || null,
  })
  ctx.body = { code: 200, data: op }
})
