import Router from 'koa-router'
import { WritingStyle } from '../models/WritingStyle'

const DEFAULT_STYLES = [
  { name: '专业严谨', description: '技术深度文章，逻辑清晰，数据详实', prompt_template: '请以专业严谨的风格写作，使用准确的技术术语，结构清晰，论据充分，引用权威来源。' },
  { name: '通俗易懂', description: '面向大众读者，生动有趣，深入浅出', prompt_template: '请以通俗易懂的风格写作，用生动的比喻和生活化案例，让非专业读者也能轻松理解复杂概念。' },
  { name: '幽默风趣', description: '轻松幽默，段子手风格', prompt_template: '请以幽默风趣的风格写作，适当使用俏皮话、反转和轻松的语言，让读者会心一笑。' },
  { name: '学术论文', description: '正式学术风格，引用规范，严谨客观', prompt_template: '请以学术论文的风格写作，结构严谨，引用准确，语言正式客观，遵循学术写作规范。' },
  { name: '故事叙事', description: '娓娓道来，引人入胜的故事叙述', prompt_template: '请以故事叙事的风格写作，有起承转合的情节，塑造鲜活的人物或场景，让读者沉浸其中。' },
  { name: '教程指南', description: 'Step by Step，清晰可操作', prompt_template: '请以教程指南的风格写作，分步骤说明，每个步骤清晰可操作，附上注意事项和常见问题。' },
  { name: '犀利评论', description: '观点鲜明，一针见血', prompt_template: '请以犀利评论的风格写作，观点鲜明直接，不回避争议，用犀利的语言指出问题本质。' },
  { name: '散文随笔', description: '优美文学风格，意境深远', prompt_template: '请以散文随笔的风格写作，语言优美流畅，注重意境营造，有感而发，形散而神不散。' },
  { name: '产品评测', description: '客观详实，多维度对比', prompt_template: '请以产品评测的风格写作，从外观、性能、体验多维度分析，客观列出优缺点，给出购买建议。' },
  { name: '知识科普', description: '通俗化科学传播', prompt_template: '请以知识科普的风格写作，将专业概念用通俗语言解释，配合图表思维和类比，让读者轻松获取新知。' },
  // Platform-specific styles
  { name: '公众号爆文', description: '微信公众号——情绪共鸣+强传播性', prompt_template: '请模仿微信公众号爆款文章的写作风格：开篇用故事或金句制造共鸣，段落短小精悍（每段不超过3行），多使用短句和口语化表达，穿插emoji或分隔符，结尾引导点赞/在看/转发。配图建议用「AI配图」功能插图。' },
  { name: '知乎高赞', description: '知乎——深度专业+有理有据', prompt_template: '请模仿知乎高赞回答的写作风格：开头先抛观点或颠覆认知的结论，然后用数据和案例层层论证，分点论述时用加粗关键词，适当引用权威来源，结尾用金句总结引发思考。避免夸张标题，以内容深度取胜。' },
  { name: 'CSDN技术博客', description: 'CSDN——代码+实战+干货', prompt_template: '请模仿CSDN技术博客的写作风格：先描述遇到的问题或需求场景，再给出解决方案，包含代码示例和运行截图描述，分步骤讲解实现过程，最后附上踩坑记录和参考链接。标题包含技术关键词，便于搜索。' },
  { name: '掘金小册', description: '掘金——前端/全栈+图解+精炼', prompt_template: '请模仿掘金社区热门文章的写作风格：内容聚焦前端/后端/全栈技术，语言精炼不拖沓，多用图表、代码块和对比表格来说明问题，适当穿插面试题或最佳实践，标题点出技术栈和解决什么问题。' },
  { name: 'SegmentFault问答', description: '思否——问题驱动+技术深度', prompt_template: '请模仿SegmentFault技术文章的写作风格：以具体技术问题开篇，先分析问题根源，再提供多种解决方案并对比优劣，附上完整代码示例和性能对比，适合有经验的开发者阅读。' },
  { name: '微博热点', description: '微博——简短有力+话题标签', prompt_template: '请模仿微博热门内容的写作风格：每条控制在200字以内，用#话题标签#组织内容，语言简洁有力、有态度，适当@相关账号，适合碎片化阅读，结尾可引导评论互动。' },
  { name: '头条号推荐', description: '今日头条——吸引点击+信息增量', prompt_template: '请模仿今日头条推荐流的写作风格：标题包含悬念或数字，正文开篇30字内抓住注意力，内容提供明确的信息增量或观点，段落短小便于手机阅读，结尾抛出开放性问题促进评论。' },
  { name: '百家号SEO', description: '百家号——搜索友好+结构化', prompt_template: '请模仿百家号优质文章的写作风格：标题包含核心关键词，正文采用H2/H3多级标题结构，每段有明确的要点，适当使用列表和加粗突出关键信息，内容深度在1500字以上，利于百度收录。' },
  { name: 'B站专栏', description: 'B站——年轻化+二次元+互动感', prompt_template: '请模仿B站专栏的写作风格：语言年轻化、网络化，适当使用二次元和梗文化，穿插颜文字或弹幕体评论，与读者有强互动感，标题可以玩梗但要有内容深度，结尾常用「如果觉得有用就三连支持一下吧」。' },
  { name: '博客园随笔', description: '博客园——朴实技术+经验沉淀', prompt_template: '请模仿博客园技术文章的写作风格：内容朴实无华但技术深度足够，以个人实践经验为主，结构可以是「背景-方案-实现-总结」的经典模式，代码注释清晰，适合中高级开发者交流。' },
  { name: '简书慢读', description: '简书——文艺+个人成长+慢节奏', prompt_template: '请模仿简书优质文章的写作风格：文笔细腻有温度，偏向个人成长、读书笔记、生活感悟类内容，用讲故事的方式传递观点，配图使用文艺风格图片，标题简洁有意境。' },
  { name: '开源中国资讯', description: 'OSChina——开源动态+技术快讯', prompt_template: '请模仿开源中国资讯的写作风格：简洁报道开源项目动态和技术快讯，先给结论再展开细节，包含项目GitHub地址和关键数据，语言客观中立，适合开发者快速了解技术趋势。' },
  { name: '51CTO实战', description: '51CTO——运维/安全+实战干货', prompt_template: '请模仿51CTO技术文章的写作风格：聚焦运维、网络安全、云计算领域，以真实项目案例驱动，强调实战可操作性，包含完整的配置文件、命令行和架构图描述，适合一线工程师。' },
  { name: 'InfoQ深度', description: 'InfoQ——架构+前沿技术+深度思考', prompt_template: '请模仿InfoQ技术文章的写作风格：关注架构设计、技术趋势和工程实践，有深度思考和行业洞察，引用国内外技术大会演讲内容，适合技术管理者和架构师阅读。' },
  { name: 'V2EX吐槽', description: 'V2EX——社区讨论+产品体验+吐槽', prompt_template: '请模仿V2EX社区的写作风格：以个人真实的产品使用体验或技术踩坑为切入点，带有一定的吐槽和调侃语气，引发社区讨论，语言直白不做作，不做标题党。' },
  { name: '小红书种草', description: '小红书——种草文案+亲切分享+emoji', prompt_template: '请模仿小红书博主的写作风格：语气亲切真诚，像在和朋友分享好东西，多用emoji和口语化表达，善用「姐妹们」「我真的会谢」「绝绝子」等流行语，排版上善用分行和表情符号，结尾加话题标签。' },
  { name: '36氪快讯', description: '36氪——商业+科技+快节奏', prompt_template: '请模仿36氪的写作风格：聚焦商业和科技领域，标题简洁有力突出核心信息，正文开门见山，用数据说话，分析行业趋势和商业逻辑，适合创业者和投资人阅读。' },
  { name: '虎嗅深度', description: '虎嗅——商业洞察+独到观点', prompt_template: '请模仿虎嗅的写作风格：从独特视角切入商业事件，敢于提出不同观点，用数据和案例支撑论证，文风犀利有态度，适合关注商业和互联网的深度读者。' },
  { name: 'GitHub README', description: '开源项目——英文+Markdown+结构化', prompt_template: 'Write in GitHub README style: Start with a project logo and badges, then a concise description, quick start guide, API reference, and contributing guidelines. Use Markdown formatting with code blocks, tables, and emojis. Keep it well-structured and developer-friendly.' },
]

export const styleRoutes = new Router({ prefix: '/styles' })

async function seedStyles() {
  for (const s of DEFAULT_STYLES) {
    const existing = await WritingStyle.findOne({ where: { name: s.name } })
    if (!existing) {
      await WritingStyle.create(s)
      console.log(`[Styles] Seeded: ${s.name}`)
    }
  }
}

styleRoutes.get('/', async (ctx) => {
  await seedStyles()
  const styles = await WritingStyle.findAll({ order: [['createdAt', 'ASC']] })
  ctx.body = { code: 200, data: styles }
})

styleRoutes.get('/:id', async (ctx) => {
  const style = await WritingStyle.findByPk(ctx.params.id)
  if (!style) { ctx.status = 404; ctx.body = { code: 404, message: '风格不存在' }; return }
  ctx.body = { code: 200, data: style }
})

styleRoutes.post('/', async (ctx) => {
  const body = ctx.request.body as any
  if (!body.name) { ctx.status = 400; ctx.body = { code: 400, message: '缺少风格名称' }; return }
  const style = await WritingStyle.create(body)
  ctx.body = { code: 200, data: style }
})

styleRoutes.put('/:id', async (ctx) => {
  const style = await WritingStyle.findByPk(ctx.params.id)
  if (!style) { ctx.status = 404; ctx.body = { code: 404, message: '风格不存在' }; return }
  await style.update(ctx.request.body as any)
  ctx.body = { code: 200, data: style }
})

styleRoutes.put('/:id/default', async (ctx) => {
  const style = await WritingStyle.findByPk(ctx.params.id)
  if (!style) { ctx.status = 404; ctx.body = { code: 404, message: '风格不存在' }; return }
  await WritingStyle.update({ is_default: false }, { where: {} })
  await style.update({ is_default: true })
  ctx.body = { code: 200, data: style }
})

styleRoutes.delete('/:id', async (ctx) => {
  const style = await WritingStyle.findByPk(ctx.params.id)
  if (!style) { ctx.status = 404; ctx.body = { code: 404, message: '风格不存在' }; return }
  await style.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})
