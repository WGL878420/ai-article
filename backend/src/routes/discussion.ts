import Router from 'koa-router'
import { Op } from 'sequelize'
import { Discussion } from '../models/Discussion'
import { DiscussionParticipant } from '../models/DiscussionParticipant'
import { DiscussionMessage } from '../models/DiscussionMessage'
import { DiscussionTemplate } from '../models/DiscussionTemplate'
import { DiscussionTemplateParticipant } from '../models/DiscussionTemplateParticipant'
import { TextModel } from '../models/Model'
import { authMiddleware, TokenPayload } from '../middleware/auth'
import { predefinedRoles, getRoleLabel, getSystemPrompt, outputTemplates } from '../services/discussion-roles'

const router = new Router({ prefix: '/discussion' })

// ==================== Roles ====================

router.get('/templates/output', authMiddleware, async (ctx) => {
  ctx.body = {
    code: 200,
    data: outputTemplates.map(t => ({ type: t.type, label: t.label, icon: t.icon, description: t.description })),
  }
})

router.get('/roles', authMiddleware, async (ctx) => {
  ctx.body = {
    code: 200,
    data: predefinedRoles.map(r => ({
      type: r.type,
      label: r.label,
      icon: r.icon,
      description: r.description,
      isSynthesizer: r.isSynthesizer,
    })),
  }
})

// ==================== Templates ====================

router.get('/templates', authMiddleware, async (ctx) => {
  const userId = (ctx.state.user as TokenPayload).sub
  const templates = await DiscussionTemplate.findAll({
    where: { user_id: userId },
    include: [{ model: DiscussionTemplateParticipant, as: 'participants' }],
    order: [['createdAt', 'DESC']],
  })
  ctx.body = { code: 200, data: templates }
})

router.post('/templates', authMiddleware, async (ctx) => {
  const userId = (ctx.state.user as TokenPayload).sub
  const body = ctx.request.body as any
  const { name, participants } = body || {}

  if (!name || !participants?.length) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请填写模板名称和参与者' }
    return
  }

  const template = await DiscussionTemplate.create({ user_id: userId, name })
  for (let i = 0; i < participants.length; i++) {
    const p = participants[i]
    await DiscussionTemplateParticipant.create({
      template_id: template.id,
      model_id: p.model_id,
      role_type: p.role_type,
      role_label: p.role_label || getRoleLabel(p.role_type),
      system_prompt: p.system_prompt || null,
      sort_order: i,
      is_synthesizer: p.is_synthesizer || false,
    })
  }

  ctx.body = { code: 200, data: template }
})

router.put('/templates/:id', authMiddleware, async (ctx) => {
  const userId = (ctx.state.user as TokenPayload).sub
  const templateId = parseInt(ctx.params.id)
  const body = ctx.request.body as any
  const { name, participants } = body || {}

  const template = await DiscussionTemplate.findOne({ where: { id: templateId, user_id: userId } })
  if (!template) {
    ctx.status = 404
    ctx.body = { code: 404, message: '模板不存在' }
    return
  }

  if (name) await template.update({ name })

  if (participants) {
    await DiscussionTemplateParticipant.destroy({ where: { template_id: templateId } })
    for (let i = 0; i < participants.length; i++) {
      const p = participants[i]
      await DiscussionTemplateParticipant.create({
        template_id: templateId,
        model_id: p.model_id,
        role_type: p.role_type,
        role_label: p.role_label || getRoleLabel(p.role_type),
        system_prompt: p.system_prompt || null,
        sort_order: i,
        is_synthesizer: p.is_synthesizer || false,
      })
    }
  }

  ctx.body = { code: 200, data: template }
})

router.delete('/templates/:id', authMiddleware, async (ctx) => {
  const userId = (ctx.state.user as TokenPayload).sub
  const templateId = parseInt(ctx.params.id)

  const template = await DiscussionTemplate.findOne({ where: { id: templateId, user_id: userId } })
  if (!template) {
    ctx.status = 404
    ctx.body = { code: 404, message: '模板不存在' }
    return
  }

  await DiscussionTemplateParticipant.destroy({ where: { template_id: templateId } })
  await template.destroy()
  ctx.body = { code: 200, message: '模板已删除' }
})

// ==================== Start / Stop / Message ====================

router.post('/start', authMiddleware, async (ctx) => {
  const userId = (ctx.state.user as TokenPayload).sub
  const body = ctx.request.body as any
  const { title, topic, constraints, participants, template_id, max_rounds, stop_by_consensus, token_budget, output_template } = body || {}

  if (!title || !topic || !participants?.length) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请填写标题、话题和参与者' }
    return
  }

  // SSE setup
  ctx.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  })
  ctx.status = 200

  const { runDiscussion } = await import('../services/discussion-engine')

  try {
    for await (const event of runDiscussion(userId, participants, {
      title,
      topic,
      constraints,
      maxRounds: max_rounds || 3,
      stopByConsensus: stop_by_consensus || false,
      consensusThreshold: 0.8,
      tokenBudget: token_budget,
      outputTemplate: output_template || '',
    })) {
      ctx.res.write(`data: ${JSON.stringify(event)}\n\n`)
    }
  } catch (e: any) {
    ctx.res.write(`data: ${JSON.stringify({ type: 'error', error: e.message || '讨论异常' })}\n\n`)
  }

  ctx.res.end()
})

router.post('/:id/stop', authMiddleware, async (ctx) => {
  const discussionId = parseInt(ctx.params.id)
  await Discussion.update({ status: 'stopped' }, { where: { id: discussionId } })
  ctx.body = { code: 200, message: '讨论已停止' }
})

router.post('/:id/message', authMiddleware, async (ctx) => {
  const discussionId = parseInt(ctx.params.id)
  const body = ctx.request.body as any
  const { content } = body || {}

  if (!content) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请输入消息内容' }
    return
  }

  const discussion = await Discussion.findByPk(discussionId)
  if (!discussion) {
    ctx.status = 404
    ctx.body = { code: 404, message: '讨论不存在' }
    return
  }

  const msg = await DiscussionMessage.create({
    discussion_id: discussionId,
    participant_id: null,
    round: discussion.total_rounds,
    role_type: 'user',
    role_label: '用户',
    model_name: null,
    content,
    is_user_message: true,
    tokens: 0,
  })

  ctx.body = { code: 200, data: msg }
})

// ==================== Discussion List ====================

router.get('/', authMiddleware, async (ctx) => {
  const userId = (ctx.state.user as TokenPayload).sub
  const { status } = ctx.query

  const where: any = { user_id: userId, parent_discussion_id: null }
  if (status) where.status = status

  const discussions = await Discussion.findAll({
    where,
    include: [
      { model: DiscussionParticipant, as: 'participants' },
      { model: DiscussionMessage, as: 'messages', attributes: ['id'], separate: true },
      { model: Discussion, as: 'forks', attributes: ['id'] },
    ],
    order: [['createdAt', 'DESC']],
  })

  ctx.body = { code: 200, data: discussions }
})

router.get('/:id', authMiddleware, async (ctx) => {
  const discussionId = parseInt(ctx.params.id)
  const discussion = await Discussion.findByPk(discussionId, {
    include: [
      { model: DiscussionParticipant, as: 'participants', order: [['sort_order', 'ASC']] },
      { model: DiscussionMessage, as: 'messages', order: [['createdAt', 'ASC']] },
      { model: Discussion, as: 'forks', attributes: ['id', 'title', 'status', 'createdAt'] },
    ],
  })

  if (!discussion) {
    ctx.status = 404
    ctx.body = { code: 404, message: '讨论不存在' }
    return
  }

  ctx.body = { code: 200, data: discussion }
})

router.get('/:id/tree', authMiddleware, async (ctx) => {
  const discussionId = parseInt(ctx.params.id)

  async function buildTree(discId: number): Promise<any> {
    const disc = await Discussion.findByPk(discId, {
      include: [
        { model: DiscussionMessage, as: 'messages', order: [['createdAt', 'ASC']] },
        { model: Discussion, as: 'forks', attributes: ['id', 'title', 'status', 'fork_label', 'createdAt'] },
      ],
    })
    if (!disc) return null

    const children = []
    const forks = (disc as any).forks || []
    for (const fork of forks) {
      const childTree = await buildTree(fork.id)
      if (childTree) children.push(childTree)
    }

    return {
      id: disc.id,
      title: disc.title,
      status: disc.status,
      forkLabel: disc.fork_label,
      totalRounds: disc.total_rounds,
      messages: (disc as any).messages || [],
      forks: children,
    }
  }

  const tree = await buildTree(discussionId)
  if (!tree) {
    ctx.status = 404
    ctx.body = { code: 404, message: '讨论不存在' }
    return
  }

  ctx.body = { code: 200, data: tree }
})

router.delete('/:id', authMiddleware, async (ctx) => {
  const discussionId = parseInt(ctx.params.id)

  // Also delete child forks
  const childForks = await Discussion.findAll({ where: { parent_discussion_id: discussionId } })
  for (const fork of childForks) {
    await DiscussionParticipant.destroy({ where: { discussion_id: fork.id } })
    await DiscussionMessage.destroy({ where: { discussion_id: fork.id } })
    await fork.destroy()
  }

  await DiscussionParticipant.destroy({ where: { discussion_id: discussionId } })
  await DiscussionMessage.destroy({ where: { discussion_id: discussionId } })
  await Discussion.destroy({ where: { id: discussionId } })

  ctx.body = { code: 200, message: '讨论已删除' }
})

// ==================== Export ====================

router.post('/:id/export', authMiddleware, async (ctx) => {
  const discussionId = parseInt(ctx.params.id)
  const discussion = await Discussion.findByPk(discussionId, {
    include: [
      { model: DiscussionParticipant, as: 'participants', order: [['sort_order', 'ASC']] },
      { model: DiscussionMessage, as: 'messages', order: [['createdAt', 'ASC']] },
    ],
  })

  if (!discussion) {
    ctx.status = 404
    ctx.body = { code: 404, message: '讨论不存在' }
    return
  }

  const messages = (discussion as any).messages || []
  let markdown = `# ${discussion.title}\n\n`
  markdown += `**话题**：${discussion.topic}\n\n`
  if (discussion.constraints) markdown += `**约束**：${discussion.constraints}\n\n`
  markdown += `---\n\n`

  let currentRound = 0
  for (const msg of messages) {
    if (msg.round !== currentRound) {
      currentRound = msg.round
      markdown += `## 第 ${currentRound} 轮\n\n`
    }
    if (msg.is_user_message) {
      markdown += `> 👤 **用户**：${msg.content}\n\n`
    } else {
      markdown += `### ${msg.role_label || msg.role_type} (${msg.model_name})\n\n`
      markdown += `${msg.content}\n\n`
    }
  }

  if (discussion.summary) {
    markdown += `---\n\n## 讨论总结\n\n${discussion.summary}\n`
  }

  ctx.body = { code: 200, data: { markdown, title: discussion.title } }
})

export { router as discussionRoutes }

// ==================== Fork ====================

router.post('/:id/fork', authMiddleware, async (ctx) => {
  const userId = (ctx.state.user as TokenPayload).sub
  const discussionId = parseInt(ctx.params.id)
  const body = ctx.request.body as any
  const { message_id, label, user_input } = body || {}

  if (!message_id || !label) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请指定分叉消息和分叉说明' }
    return
  }

  const parent = await Discussion.findByPk(discussionId, {
    include: [{ model: DiscussionParticipant, as: 'participants' }],
  })
  if (!parent) {
    ctx.status = 404
    ctx.body = { code: 404, message: '讨论不存在' }
    return
  }

  // Create fork discussion
  const fork = await Discussion.create({
    user_id: userId,
    parent_discussion_id: discussionId,
    fork_at_message_id: message_id,
    fork_label: label,
    template_id: parent.template_id,
    title: `${parent.title} (分叉)`,
    topic: parent.topic,
    constraints: parent.constraints,
    status: 'running',
    max_rounds: parent.max_rounds,
    stop_condition: parent.stop_condition,
    stop_by_consensus: parent.stop_by_consensus,
  })

  // Copy participants
  const participants = (parent as any).participants || []
  let maxSort = 0
  for (const p of participants) {
    await DiscussionParticipant.create({
      discussion_id: fork.id,
      model_id: p.model_id,
      role_type: p.role_type,
      role_label: p.role_label,
      system_prompt: p.system_prompt,
      sort_order: p.sort_order,
      is_synthesizer: p.is_synthesizer,
    })
    maxSort = Math.max(maxSort, p.sort_order)
  }

  // Add user message as first message in new discussion
  await DiscussionMessage.create({
    discussion_id: fork.id,
    participant_id: null,
    round: 0,
    role_type: 'user',
    role_label: '用户',
    content: user_input || label,
    is_user_message: true,
    tokens: 0,
  })

  ctx.body = { code: 200, data: { id: fork.id, title: fork.title } }
})
