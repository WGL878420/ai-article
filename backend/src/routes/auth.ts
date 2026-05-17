import Router from 'koa-router'
import bcrypt from 'bcryptjs'
import fs from 'fs'
import path from 'path'
import { Op } from 'sequelize'
import { User } from '../models/User'
import { InviteCode } from '../models/InviteCode'
import { Article } from '../models/Article'
import { PublishLog } from '../models/PublishLog'
import { GeneratedImage } from '../models/GeneratedImage'
import { GeneratedLyrics } from '../models/GeneratedLyrics'
import { GeneratedMusic } from '../models/GeneratedMusic'
import { TextModel } from '../models/Model'
import { PlatformAccount } from '../models/PlatformAccount'
import { WritingStyle } from '../models/WritingStyle'
import { ArticleType } from '../models/ArticleType'
import { Skill } from '../models/Skill'
import { CodeInjection } from '../models/CodeInjection'
import { CodePipeline } from '../models/CodePipeline'
import { WechatAccount } from '../models/WechatAccount'
import { HotSearch } from '../models/HotSearch'
import { TokenLog } from '../models/TokenLog'
import { signToken, verifyToken, authMiddleware, TokenPayload } from '../middleware/auth'

const router = new Router({ prefix: '/auth' })

const INVITE_MODE = process.env.INVITE_MODE === 'true'

// ==================== Register ====================

router.post('/register', async (ctx) => {
  const body = ctx.request.body as any
  const { email, username, nickname, password, invite_code } = body || {}

  if (!email || !username || !password) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请填写邮箱、用户名和密码' }
    return
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    ctx.status = 400
    ctx.body = { code: 400, message: '邮箱格式不正确' }
    return
  }

  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/
  if (!usernameRegex.test(username)) {
    ctx.status = 400
    ctx.body = { code: 400, message: '用户名需为3-20位字母、数字或下划线' }
    return
  }

  if (password.length < 6) {
    ctx.status = 400
    ctx.body = { code: 400, message: '密码至少需要6位' }
    return
  }

  const existingEmail = await User.findOne({ where: { email } })
  if (existingEmail) {
    ctx.status = 400
    ctx.body = { code: 400, message: '该邮箱已注册' }
    return
  }

  const existingUsername = await User.findOne({ where: { username } })
  if (existingUsername) {
    ctx.status = 400
    ctx.body = { code: 400, message: '该用户名已被使用' }
    return
  }

  // Invite code check
  if (INVITE_MODE) {
    if (!invite_code) {
      ctx.status = 400
      ctx.body = { code: 400, message: '需要邀请码才能注册' }
      return
    }
    const invite = await InviteCode.findOne({ where: { code: invite_code } })
    if (!invite) {
      ctx.status = 400
      ctx.body = { code: 400, message: '邀请码无效' }
      return
    }
    if (invite.used_by) {
      ctx.status = 400
      ctx.body = { code: 400, message: '该邀请码已被使用' }
      return
    }
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const user = await User.create({
    email,
    username,
    nickname: nickname || username,
    password_hash: passwordHash,
    avatar_color: '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'),
    status: 'active',
  })

  // Mark invite code as used
  if (INVITE_MODE && invite_code) {
    await InviteCode.update(
      { used_by: user.id, used_at: new Date() },
      { where: { code: invite_code } }
    )
  }

  const token = signToken(user.id)

  ctx.body = {
    code: 200,
    data: {
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        nickname: user.nickname,
        avatar_url: user.avatar_url,
        avatar_color: user.avatar_color,
        bio: user.bio,
        status: user.status,
      },
    },
  }
})

// ==================== Login ====================

router.post('/login', async (ctx) => {
  const body = ctx.request.body as any
  const { account, password } = body || {}

  if (!account || !password) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请输入账号和密码' }
    return
  }

  const user = await User.findOne({
    where: {
      [Op.or]: [{ email: account }, { username: account }],
    },
  })

  if (!user) {
    ctx.status = 400
    ctx.body = { code: 400, message: '账号或密码错误' }
    return
  }

  const valid = await bcrypt.compare(password, user.password_hash)
  if (!valid) {
    ctx.status = 400
    ctx.body = { code: 400, message: '账号或密码错误' }
    return
  }

  if (user.status === 'disabled') {
    ctx.status = 403
    ctx.body = { code: 403, message: '该账号已被禁用' }
    return
  }

  await user.update({ last_login_at: new Date() })

  const token = signToken(user.id)

  ctx.body = {
    code: 200,
    data: {
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        nickname: user.nickname,
        avatar_url: user.avatar_url,
        avatar_color: user.avatar_color,
        bio: user.bio,
        status: user.status,
      },
    },
  }
})

// ==================== Get Profile ====================

router.get('/profile', authMiddleware, async (ctx) => {
  const payload = ctx.state.user as TokenPayload
  const user = await User.findByPk(payload.sub)

  if (!user) {
    ctx.status = 404
    ctx.body = { code: 404, message: '用户不存在' }
    return
  }

  ctx.body = {
    code: 200,
    data: {
      id: user.id,
      email: user.email,
      username: user.username,
      nickname: user.nickname,
      avatar_url: user.avatar_url,
      avatar_color: user.avatar_color,
      bio: user.bio,
      status: user.status,
      last_login_at: user.last_login_at,
      created_at: (user as any).createdAt,
    },
  }
})

// ==================== Update Profile ====================

router.put('/profile', authMiddleware, async (ctx) => {
  const payload = ctx.state.user as TokenPayload
  const body = ctx.request.body as any
  const { nickname, bio } = body || {}

  const user = await User.findByPk(payload.sub)
  if (!user) {
    ctx.status = 404
    ctx.body = { code: 404, message: '用户不存在' }
    return
  }

  const updates: any = {}
  if (nickname !== undefined) updates.nickname = nickname
  if (bio !== undefined) updates.bio = bio

  await user.update(updates)

  ctx.body = {
    code: 200,
    data: {
      id: user.id,
      email: user.email,
      username: user.username,
      nickname: user.nickname,
      avatar_url: user.avatar_url,
      avatar_color: user.avatar_color,
      bio: user.bio,
    },
  }
})

// ==================== Change Password ====================

router.put('/password', authMiddleware, async (ctx) => {
  const payload = ctx.state.user as TokenPayload
  const body = ctx.request.body as any
  const { old_password, new_password } = body || {}

  if (!old_password || !new_password) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请填写旧密码和新密码' }
    return
  }

  if (new_password.length < 6) {
    ctx.status = 400
    ctx.body = { code: 400, message: '新密码至少需要6位' }
    return
  }

  const user = await User.findByPk(payload.sub)
  if (!user) {
    ctx.status = 404
    ctx.body = { code: 404, message: '用户不存在' }
    return
  }

  const valid = await bcrypt.compare(old_password, user.password_hash)
  if (!valid) {
    ctx.status = 400
    ctx.body = { code: 400, message: '旧密码错误' }
    return
  }

  const newHash = await bcrypt.hash(new_password, 10)
  await user.update({ password_hash: newHash })

  ctx.body = { code: 200, message: '密码修改成功' }
})

// ==================== Upload Avatar ====================

router.post('/avatar', authMiddleware, async (ctx) => {
  const payload = ctx.state.user as TokenPayload
  const files = (ctx.request as any).files

  if (!files || !files.avatar) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请选择头像文件' }
    return
  }

  const file = Array.isArray(files.avatar) ? files.avatar[0] : files.avatar
  const ext = path.extname(file.originalFilename || file.originalname || '.png')
  const filename = `avatar_${payload.sub}_${Date.now()}${ext}`
  const uploadDir = path.join(process.cwd(), 'uploads', 'avatars')

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true })
  }

  const destPath = path.join(uploadDir, filename)
  fs.copyFileSync(file.filepath, destPath)

  const avatarUrl = `/uploads/avatars/${filename}`
  await User.update({ avatar_url: avatarUrl }, { where: { id: payload.sub } })

  ctx.body = { code: 200, data: { avatar_url: avatarUrl } }
})

// ==================== Stats ====================

router.get('/stats', authMiddleware, async (ctx) => {
  const payload = ctx.state.user as TokenPayload
  const userId = payload.sub

  // Phase 1: global stats (user_id columns not yet migrated)
  const [
    articleCount,
    draftCount,
    publishCount,
    modelCount,
    imageCount,
    platformAccountCount,
    styleCount,
    typeCount,
    lyricCount,
    musicCount,
    skillCount,
    injectionCount,
    pipelineCount,
    wechatCount,
    hotCount,
    tokenTotal,
  ] = await Promise.all([
    Article.count(),
    Article.count({ where: { status: 'draft' } }),
    PublishLog.count(),
    TextModel.count(),
    GeneratedImage.count(),
    PlatformAccount.count(),
    WritingStyle.count(),
    ArticleType.count(),
    GeneratedLyrics.count(),
    GeneratedMusic.count(),
    Skill.count(),
    CodeInjection.count(),
    CodePipeline.count(),
    WechatAccount.count(),
    HotSearch.count(),
    TokenLog.sum('total_tokens'),
  ])

  const recentArticles = await Article.findAll({
    order: [['createdAt', 'DESC']],
    limit: 5,
    attributes: ['id', 'title', 'status', 'createdAt'],
  })

  ctx.body = {
    code: 200,
    data: {
      article_count: articleCount,
      draft_count: draftCount,
      publish_count: publishCount,
      model_count: modelCount,
      image_count: imageCount,
      platform_account_count: platformAccountCount,
      style_count: styleCount,
      article_type_count: typeCount,
      lyric_count: lyricCount,
      music_count: musicCount,
      skill_count: skillCount,
      injection_count: injectionCount,
      pipeline_count: pipelineCount,
      wechat_count: wechatCount,
      hot_count: hotCount,
      token_total: tokenTotal || 0,
      recent_articles: recentArticles,
    },
  }
})

export { router as authRoutes }
