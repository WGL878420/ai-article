import Router from 'koa-router'
import { ArticleType } from '../models/ArticleType'

const DEFAULT_TYPES = [
  { name: '技术教程', description: 'Step-by-step技术教程、操作指南', structure_template: '引言 → 前置准备 → 分步操作 → 常见问题 → 总结', writing_prompt: '这是一篇面向开发者的技术教程，读者希望跟着你一步步完成操作。请以清晰、可操作的分步指南方式写作：每一步说明做什么、为什么这样做、预期结果是什么。在关键步骤附上代码示例或命令。开头简要说明读者能学到什么，结尾给出完整的代码仓库链接或参考资源。避免教学式的啰嗦，直接告诉读者怎么做。', icon: '📚', sort_order: 1 },
  { name: '产品评测', description: '软硬件产品评测、技术方案对比', structure_template: '背景 → 外观/功能 → 优缺点对比 → 综合评分 → 购买建议', writing_prompt: '这是一篇产品评测文章，读者正在做购买决策。请以实际使用者的视角写作：先介绍产品背景和目标用户，然后从多个维度（功能、性能、体验、价格）做客观评测，每个观点用实测数据或具体场景支撑。必须同时指出优点和缺点，不要只夸不贬。结尾给出明确的人群推荐和不推荐理由，不要模棱两可。', icon: '🔍', sort_order: 2 },
  { name: '行业资讯', description: '科技行业资讯、市场动态', structure_template: '导语(5W1H) → 核心事件 → 行业影响 → 未来展望', writing_prompt: '这是一篇科技行业资讯，读者想知道发生了什么以及为什么重要。请以新闻文体写作：开头用5W1H交代事件核心（发生了什么、谁、什么时候、为什么），然后分析事件对行业的影响和连锁反应，最后给出你对未来走势的预判。引用可靠信源，保持客观但有独立判断。避免"随着时代的发展"等空话。', icon: '📰', sort_order: 3 },
  { name: '深度观点', description: '行业观点、深度分析、趋势预判', structure_template: '抛出问题 → 数据论证 → 观点1/2/3 → 反驳视角 → 结论', writing_prompt: '这是一篇深度观点文章，读者期待独立、有洞见的分析。请先抛出一个反常识或未被充分讨论的问题，然后用数据和逻辑层层论证你的观点。不要怕提出争议性观点，但必须有理有据。每个观点之后要考虑反面意见并做出回应。结尾不要简单总结，要给出一个让读者重新思考所讨论问题的视角。', icon: '💡', sort_order: 4 },
  { name: '技术科普', description: '面向大众的技术科普、知识分享', structure_template: '引入问题 → 概念拆解 → 类比解释 → 实践应用 → 总结', writing_prompt: '这是一篇面向非专业读者的技术科普文章。假设读者对技术有兴趣但没有专业背景。请用生活化的类比解释复杂概念（如"区块链就像一个公共账本"），每引入一个新概念就立刻用日常例子解释。使用图片般的语言让抽象概念变得可见。避免术语堆砌——如果必须用术语，紧跟着用括号解释。让读者有"原来如此"的顿悟感。', icon: '🔬', sort_order: 5 },
  { name: '实战项目', description: '完整项目实战，从0到1搭建', structure_template: '项目背景 → 技术选型 → 环境搭建 → 核心实现 → 部署上线 → 复盘总结', writing_prompt: '这是一篇项目实战复盘文章，展示一个从0到1完成的真实项目。请以亲历者口吻（第一人称"我"）写作：先交代为什么要做这个项目、遇到了什么具体问题，然后展示技术选型的权衡过程（为什么选A不选B），接着给出核心实现的代码和架构图，最后诚实复盘——哪些做对了、哪些踩坑了、如果重来会怎么做。读者想获得的是可复制的经验，不是泛泛而谈。', icon: '🛠️', sort_order: 6 },
  { name: '开源推荐', description: '优质开源项目推荐与解读', structure_template: '项目简介 → 核心特性 → 快速上手 → 适用场景 → 同类对比', writing_prompt: '这是一篇开源项目推荐文章，读者在寻找合适的工具。请以"我为什么推荐这个项目"的视角写作：先一句话说清楚这个项目解决什么问题，然后展示它的核心特性和亮点（最好有代码片段或截图），接着给出30秒快速上手指南，最后与同类项目做对比表格，说明什么场景下选它、什么场景下不选它。不要堆砌Star数等表面数据，要讲它真正好在哪里。', icon: '🌟', sort_order: 7 },
  { name: '面试宝典', description: '技术面试题解、求职经验分享', structure_template: '题目描述 → 考点分析 → 解题思路 → 代码实现 → 扩展思考', writing_prompt: '这是一篇面试准备类文章，读者正在准备技术面试。请以面试官的视角写作：先给出题目和它考察的核心能力，然后展示从思考到解答的完整过程（不是直接给答案），分析常见的错误答法和面试官期待看到的亮点。代码要清晰可运行，面试中能写出来。最后给出同类题型的解题模板和相关阅读。', icon: '🎯', sort_order: 8 },
  { name: '读书笔记', description: '技术书籍读书笔记与思维导图', structure_template: '书籍概况 → 核心观点摘录 → 个人感悟 → 实践应用 → 推荐指数', writing_prompt: '这是一篇技术书籍读书笔记，读者想通过你的笔记快速了解书的价值。请先简单介绍书的作者、目标和适合读者，然后提炼3-5个核心观点（不是目录摘抄，是你真正觉得有启发的思想），每个观点结合你自己的经历或见闻展开讨论。给一个诚实的推荐指数并说明适合谁、不适合谁。', icon: '📖', sort_order: 9 },
  { name: '个人成长', description: '程序员职业发展、软技能提升', structure_template: '现状分析 → 目标设定 → 行动计划 → 阶段性成果 → 未来规划', writing_prompt: '这是一篇关于程序员职业发展的个人分享。请以真诚的第一人称写作：分享你在某个具体阶段的困惑、决策和行动（不要泛泛而谈"多学习多总结"），包含真实的数据（收入变化、时间投入、成果），诚实地讲出失败和弯路。读者想看到的是一个真实的人的成长轨迹，不是鸡汤。', icon: '🚀', sort_order: 10 },
  { name: '源码解读', description: '深入源码分析框架/库的实现原理', structure_template: '整体架构 → 核心模块 → 设计模式 → 关键代码解读 → 学习总结', writing_prompt: '这是一篇源码分析文章，读者是有一到两年经验、想深入理解框架原理的开发者。请先画一个整体架构图（用文字描述），然后聚焦1-2个核心模块深入分析，标注关键代码路径和设计模式。不要逐行翻译代码——要解释为什么这样设计、这样设计的代价是什么。结尾总结从源码中学到的设计思想和可应用的场景。', icon: '🔧', sort_order: 11 },
  { name: '架构设计', description: '系统架构设计、技术选型方案', structure_template: '业务背景 → 需求分析 → 方案对比 → 架构设计 → 风险评估 → 演进规划', writing_prompt: '这是一篇系统架构设计文章，读者是团队技术负责人或架构师。请从真实的业务需求出发，给出定量的需求指标（QPS、数据量、延迟要求），然后展示2-3种候选方案的对比（不是所有方案都详述，而是展示你最终选择的方案和为什么否定备选方案），给出架构图和关键模块设计。坦诚说明当前方案的局限和未来演进方向。', icon: '🏗️', sort_order: 12 },
  { name: '踩坑记录', description: '开发中的踩坑记录与解决方案', structure_template: '现象描述 → 排查过程 → 根因分析 → 解决方案 → 经验总结', writing_prompt: '这是一篇踩坑记录，读者可能正在被同样的问题折磨。请以第一人称讲一个完整的技术排查故事：先描述异常现象（报错信息、日志片段），然后一步步展示你的排查思路（包括走错的方向——这很重要，读者能从你的错误中学到排查方法论），最后给出根因和解决方案。结尾提炼一个通用排查框架或检查清单，让读者下次遇到类似问题能自己排查。', icon: '⚠️', sort_order: 13 },
  { name: 'AI前沿', description: '人工智能、大模型最新进展与应用', structure_template: '技术背景 → 核心原理 → 应用场景 → 实战案例 → 趋势展望', writing_prompt: '这是一篇AI领域前沿分析文章，读者是关注AI动态的技术人员。请从"这条新闻为什么重要"切入，简要解释技术原理（不要变成论文翻译，用通俗语言讲核心idea），然后分析它可能对行业产生的影响和连锁反应，最后分享你的独立判断——哪些是真实突破、哪些是炒作。保持批判性思维，不要跟风吹捧。', icon: '🤖', sort_order: 14 },
  { name: '工具效率', description: '开发者效率工具推荐与使用技巧', structure_template: '痛点场景 → 工具介绍 → 安装配置 → 使用技巧 → 效率对比', writing_prompt: '这是一篇效率工具推荐文章，读者想找到解决具体痛点的工具。请从"我每天被XX问题折磨"的真实痛点开场，然后介绍你发现的那个让你"真是太好用了"的工具，展示具体的配置和使用技巧（最好有配图和命令），给出和同类工具的效率对比（具体省了多少时间），最后分享高级用法和隐藏功能。', icon: '⚡', sort_order: 15 },
  { name: '安全攻防', description: '网络安全、渗透测试、安全防护', structure_template: '漏洞背景 → 攻击原理 → 复现步骤 → 防御方案 → 安全建议', writing_prompt: '这是一篇安全技术文章，读者是关注安全的开发者或安全工程师。请在开头说明漏洞的严重程度和影响范围，然后用清晰的语言解释攻击原理（附示意图更好），给出可复现的步骤（仅用于安全研究和修复验证），最后提供生产环境的防御方案和加固建议。必须包含修复代码或配置片段。', icon: '🔒', sort_order: 16 },
  { name: '前端开发', description: '前端框架、CSS技巧、性能优化', structure_template: '需求场景 → 技术方案 → 代码实现 → 效果演示 → 兼容性说明', writing_prompt: '这是一篇前端技术文章，读者是前端开发者。请从具体的使用场景出发（"我需要在XX场景下实现YY效果"），给出1-2种实现方案及其选择理由，附上可直接复制使用的代码，说明浏览器兼容性和性能影响。用CodePen或截图展示效果。不要写"前端三大框架对比"这类大而空的话题，聚焦具体技术点。', icon: '🎨', sort_order: 17 },
  { name: '后端开发', description: '后端架构、数据库、API设计', structure_template: '业务需求 → 接口设计 → 数据模型 → 核心逻辑 → 性能优化', writing_prompt: '这是一篇后端技术文章，读者是后端/全栈开发者。请从真实业务需求出发，展示从接口设计到数据库建模的完整链路，包含有意义的代码片段（不是Hello World级别的demo），给出性能基准测试数据，讨论方案的可扩展性和运维成本。避免停留在"Spring Boot入门"这类初级教程层面。', icon: '⚙️', sort_order: 18 },
  { name: '移动开发', description: 'iOS/Android/Flutter开发经验', structure_template: '功能需求 → UI/UX设计 → 技术实现 → 测试适配 → 发布上线', writing_prompt: '这是一篇移动端开发技术文章，读者是移动端开发者。请聚焦一个具体的功能点或技术问题（如动画实现、性能优化、跨平台适配），给出完整的实现方案和平台差异处理。附上运行效果GIF或截图，说明不同机型的兼容性情况。分享App Store/Google Play审核经验或发布注意事项。', icon: '📱', sort_order: 19 },
  { name: '数据分析', description: '数据分析、可视化、数据挖掘', structure_template: '数据来源 → 清洗处理 → 分析方法 → 可视化展示 → 结论建议', writing_prompt: '这是一篇数据分析文章，读者是数据分析师或对数据敏感的开发者。请先交代数据来源和采集方法，然后展示数据清洗和处理的过程，接着用图表可视化的方式呈现关键发现（每个图表配一句关键结论），最后基于数据给出可落地的业务建议。不要做"拍脑袋"的结论——每个观点都要有数据支撑。', icon: '📊', sort_order: 20 },
  { name: ' DevOps', description: 'CI/CD、容器化、运维自动化', structure_template: '现状痛点 → 工具链选型 → 流程设计 → 配置详解 → 效果评估', writing_prompt: '这是一篇DevOps实践文章，读者是运维/DevOps工程师。请从"我们的部署流程有多烂"的真实痛点出发，展示选型过程、流程设计和完整的配置代码（Dockerfile、GitHub Actions YAML等），给出迁移前后的效率对比数据。诚实讨论实施过程中的阻力和踩坑。让读者拿到你的配置文件就能跑起来。', icon: '🔄', sort_order: 21 },
  { name: '区块链', description: 'Web3、智能合约、加密技术', structure_template: '概念解释 → 技术原理 → 应用场景 → 合约开发 → 行业趋势', writing_prompt: '这是一篇Web3/区块链技术文章，读者是区块链开发者或对Web3感兴趣的技术人员。请用通俗语言解释核心概念和技术原理（不要抛一堆密码学术语），然后通过一个可运行的智能合约示例展示实际应用，讨论该技术的真正价值和局限性。保持理性分析——既不盲目吹捧也不全盘否定。', icon: '⛓️', sort_order: 22 },
  // ── AIWriteX 公众号写作模板 ──
  { name: '科技数码', description: '数码产品体验、科技新品解读、3C选购指南', structure_template: '热点引入 → 产品亮点(2-3个) → 实际体验 → 适用人群 → 购买建议', writing_prompt: '你是一位资深科技博主，为公众号写一篇科技数码类文章。要求：开头用最新的科技热点或产品发布事件引入，快速抓住读者兴趣；正文聚焦2-3个最值得说的亮点，每个亮点用真实使用场景来讲，不要堆参数表；插入与竞品的对比让读者建立认知锚点；结尾明确说"适合谁买、不适合谁"。语气亲切但专业，可以有个人态度。', icon: '📱', sort_order: 23 },
  { name: '财经投资', description: '市场分析、理财科普、投资策略', structure_template: '市场现象 → 数据分析 → 策略建议 → 风险提示', writing_prompt: '你是一位理性的财经分析师，为公众号写一篇财经类文章。要求：开头用一个具体的市场现象或数据变化引入（不要"近年来"这种废话开头）；正文用数据和图表支撑观点，引用可查证的信源；策略建议要具体可操作，不要空泛的"分散投资"；结尾必须有风险提示和免责声明。避免情绪化的用词，保持冷静分析的风格。', icon: '💰', sort_order: 24 },
  { name: '教育学习', description: '学习方法、考试攻略、教育观点', structure_template: '痛点共鸣 → 方法论(3-5条) → 实践案例 → 总结行动清单', writing_prompt: '你是一位教育领域的创作者，为公众号写一篇教育学习类文章。要求：开头描述一个读者普遍遇到的学习困境引发共鸣；方法论部分给出3-5条具体可执行的建议（不要"多读书多练习"这种正确的废话）；每条建议配一个真实案例或研究数据支撑；结尾给一个可立即行动的清单。语气鼓励但不鸡汤，实用为主。', icon: '📚', sort_order: 25 },
  { name: '健康养生', description: '健康科普、养生知识、医学常识', structure_template: '误区揭示 → 科学解释 → 正确做法 → 注意事项', writing_prompt: '你是一位健康领域的科普作者，为公众号写一篇健康养生类文章。要求：开头用一个常见的健康误区或"爸妈转发的假知识"引入；正文用医学研究和权威机构的数据来纠正误区；正确的做法要具体到"每天做什么、做多少"；结尾提醒特殊人群注意事项。所有健康建议必须有据可查，不编造数据，不替代就医建议。', icon: '🩺', sort_order: 26 },
  { name: '美食旅行', description: '美食推荐、旅行攻略、生活探店', structure_template: '场景代入 → 详细体验(感官细节) → 实用信息 → 推荐指数', writing_prompt: '你是一位美食/旅行博主，为公众号写一篇体验类文章。要求：开头用一个画面感强的场景代入（时间、天气、心情、第一眼印象）；正文用五感描写（色、香、味、触、声）让读者身临其境；穿插实用信息（价格、地址、营业时间、交通方式）；给出真实评分和"值不值得专程去"的判断。不要所有东西都夸——有些平庸就说平庸，读者才信任你。', icon: '🍜', sort_order: 27 },
  { name: '时尚生活', description: '穿搭推荐、家居生活、品质消费', structure_template: '趋势引入 → 推荐清单(3-5项) → 搭配/使用建议 → 预算指南', writing_prompt: '你是一位生活方式博主，为公众号写一篇时尚生活类文章。要求：开头抓住当季趋势或一个具体的生活场景（如"换季衣橱整理"）；推荐清单3-5项，每项说清楚好在哪里、适合什么场景；给出不同预算档位的选择；分享个人真实使用体验。避免纯广告口吻，即使是推荐也要说出不足之处。', icon: '👗', sort_order: 28 },
  { name: '职场发展', description: '职场技能、职业规划、面试求职', structure_template: '职场痛点 → 策略分析 → 实操方法 → 案例验证 → 行动计划', writing_prompt: '你是一位职场领域的公众号作者，写一篇职场发展类文章。要求：开头用一个具体的职场场景或困惑引入（不要"在当今竞争激烈的职场"）；策略部分要有具体的方法论和框架（可以自创一个记忆点强的方法名称）；配1-2个真实案例（可以匿名化处理）；结尾给出一个3步行动计划让读者马上能做。语气如同一位前辈在喝咖啡时的分享，不要说教。', icon: '💼', sort_order: 29 },
  { name: '情感心理', description: '情感分析、心理学科普、关系经营', structure_template: '故事引入 → 心理学解释 → 应对策略 → 自我反思', writing_prompt: '你是一位心理学背景的公众号作者，写一篇情感心理类文章。要求：开头用一个细腻的故事或情境引入（不要"你是否有过这样的经历"这种模板开头）；正文用心理学理论或研究来解释情感现象（标注理论出处）；给出具体的应对策略和沟通话术；结尾引导读者自我反思而不是给标准答案。允许承认"没有标准答案"——真诚比正确更重要。', icon: '💕', sort_order: 30 },
  { name: '娱乐热评', description: '影视评论、综艺点评、明星八卦', structure_template: '热点事件 → 独特视角 → 深度分析 → 读者互动', writing_prompt: '你是一位娱乐评论博主，为公众号写一篇娱乐热评。要求：紧跟当前热点事件（注意时效性），开头一句话概括事件核心；正文不要简单复述八卦，而是从独特角度切入分析（如行业生态、粉丝心理、社会现象）；观点要鲜明但不偏激；结尾抛出一个讨论话题引发读者互动。用词活泼但不低俗，有态度但不人身攻击。', icon: '🎬', sort_order: 31 },
  { name: '新闻时事', description: '社会热点分析、时政评论', structure_template: '事件概述(5W1H) → 多方观点 → 深层分析 → 理性结论', writing_prompt: '你是一位理性的时事评论者，为公众号写一篇新闻时事类文章。要求：开头用5W1H简明概述事件（不超过3句话）；正文呈现至少两个对立的观点或解读，不偏不倚；用数据、对比、历史类比来做深层分析；结尾给出你的理性判断，但承认事件的复杂性。绝对不传谣，引用内容标注来源，对不确定的信息明确标注"未经证实"。', icon: '📰', sort_order: 32 },
]

export const articleTypeRoutes = new Router({ prefix: '/article-types' })

async function seedTypes() {
  for (const t of DEFAULT_TYPES) {
    const existing = await ArticleType.findOne({ where: { name: t.name } })
    if (!existing) {
      await ArticleType.create(t)
      console.log(`[ArticleTypes] Seeded: ${t.name}`)
    }
  }
}

articleTypeRoutes.get('/', async (ctx) => {
  await seedTypes()
  const types = await ArticleType.findAll({ order: [['sort_order', 'ASC']] })
  ctx.body = { code: 200, data: types }
})

articleTypeRoutes.get('/:id', async (ctx) => {
  const type = await ArticleType.findByPk(ctx.params.id)
  if (!type) { ctx.status = 404; ctx.body = { code: 404, message: '类型不存在' }; return }
  ctx.body = { code: 200, data: type }
})

articleTypeRoutes.post('/', async (ctx) => {
  const body = ctx.request.body as any
  if (!body.name) { ctx.status = 400; ctx.body = { code: 400, message: '缺少类型名称' }; return }
  const type = await ArticleType.create(body)
  ctx.body = { code: 200, data: type }
})

articleTypeRoutes.put('/:id', async (ctx) => {
  const type = await ArticleType.findByPk(ctx.params.id)
  if (!type) { ctx.status = 404; ctx.body = { code: 404, message: '类型不存在' }; return }
  await type.update(ctx.request.body as any)
  ctx.body = { code: 200, data: type }
})

articleTypeRoutes.delete('/:id', async (ctx) => {
  const type = await ArticleType.findByPk(ctx.params.id)
  if (!type) { ctx.status = 404; ctx.body = { code: 404, message: '类型不存在' }; return }
  await type.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})
