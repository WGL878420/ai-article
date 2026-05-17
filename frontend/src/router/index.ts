import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  // Auth pages (blank layout — no sidebar)
  { path: '/welcome', name: 'welcome', component: () => import('../views/WelcomePage.vue'), meta: { title: '欢迎', layout: 'blank' } },
  { path: '/login', name: 'login', component: () => import('../views/LoginPage.vue'), meta: { title: '登录', layout: 'blank' } },
  { path: '/register', name: 'register', component: () => import('../views/RegisterPage.vue'), meta: { title: '注册', layout: 'blank' } },

  // Profile pages
  { path: '/profile', name: 'profile', component: () => import('../views/ProfilePage.vue'), meta: { title: '个人主页', requiresAuth: true } },
  { path: '/profile/edit', name: 'profile-edit', component: () => import('../views/ProfileEdit.vue'), meta: { title: '编辑资料', requiresAuth: true } },

  // Discussion pages
  { path: '/discussion', name: 'discussion-list', component: () => import('../views/DiscussionList.vue'), meta: { title: 'AI 讨论', requiresAuth: true } },
  { path: '/discussion/new', name: 'discussion-new', component: () => import('../views/DiscussionNew.vue'), meta: { title: '新建讨论', requiresAuth: true } },
  { path: '/discussion/start/:id?', name: 'discussion-start', component: () => import('../views/DiscussionDetail.vue'), meta: { title: '讨论详情', requiresAuth: true } },
  { path: '/discussion/:id', name: 'discussion-detail', component: () => import('../views/DiscussionDetail.vue'), meta: { title: '讨论详情', requiresAuth: true } },
  { path: '/discussion/:id/tree', name: 'discussion-tree', component: () => import('../views/DiscussionTree.vue'), meta: { title: '讨论树', requiresAuth: true } },

  // Main app routes
  { path: '/', name: 'dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: '首页', requiresAuth: true } },
  { path: '/hot', redirect: '/crawl' },
  { path: '/write', name: 'write', component: () => import('../views/WriteWizard.vue'), meta: { title: '写作向导', requiresAuth: true } },
  { path: '/crawl', name: 'crawl', component: () => import('../views/ArticleCrawl.vue'), meta: { title: '热点采集与仿写', requiresAuth: true } },
  { path: '/articles', name: 'articles', component: () => import('../views/ArticleList.vue'), meta: { title: '文章管理', requiresAuth: true } },
  { path: '/articles/:id', name: 'article-detail', component: () => import('../views/ArticleDetail.vue'), meta: { title: '文章详情', requiresAuth: true } },
  { path: '/editor', name: 'editor', component: () => import('../views/EditorPage.vue'), meta: { title: '文章编辑器', requiresAuth: true } },
  { path: '/articles/:id/edit', name: 'article-edit', component: () => import('../views/EditorPage.vue'), meta: { title: '编辑文章', requiresAuth: true } },
  { path: '/models', name: 'models', component: () => import('../views/ModelManage.vue'), meta: { title: '模型管理', requiresAuth: true } },
  { path: '/article-types', name: 'article-types', component: () => import('../views/ArticleTypes.vue'), meta: { title: '文章类型', requiresAuth: true } },
  { path: '/platforms', name: 'platforms', component: () => import('../views/PlatformManage.vue'), meta: { title: '平台管理', requiresAuth: true } },
  { path: '/platforms/:id', name: 'platform-detail', component: () => import('../views/PlatformDetail.vue'), meta: { title: '平台详情', requiresAuth: true } },
  { path: '/styles', name: 'styles', component: () => import('../views/StyleManage.vue'), meta: { title: '风格管理', requiresAuth: true } },
  { path: '/prompts', name: 'prompts', component: () => import('../views/PromptManage.vue'), meta: { title: 'Prompt 管理', requiresAuth: true } },
  { path: '/stats', name: 'stats', component: () => import('../views/StatsDashboard.vue'), meta: { title: '统计看板', requiresAuth: true } },
  { path: '/gallery', name: 'gallery', component: () => import('../views/ImageGallery.vue'), meta: { title: '图片管理', requiresAuth: true } },
  { path: '/lyrics', name: 'lyrics', component: () => import('../views/LyricsList.vue'), meta: { title: '歌词管理', requiresAuth: true } },
  { path: '/music', name: 'music', component: () => import('../views/MusicList.vue'), meta: { title: '音乐管理', requiresAuth: true } },
  { path: '/wechat-accounts', name: 'wechat-accounts', component: () => import('../views/WechatAccountManage.vue'), meta: { title: '微信账号', requiresAuth: true } },
  { path: '/platforms/:id/accounts', name: 'platform-accounts', component: () => import('../views/PlatformAccountManage.vue'), meta: { title: '平台账号管理', requiresAuth: true } },
  { path: '/license', name: 'license', component: () => import('../views/LicenseDev.vue'), meta: { title: '授权管理', requiresAuth: true } },
  { path: '/skills', name: 'skills', component: () => import('../views/SkillsManage.vue'), meta: { title: '写作技能', requiresAuth: true } },
  { path: '/html-templates', name: 'html-templates', component: () => import('../views/HtmlTemplateManage.vue'), meta: { title: 'HTML 排版模板', requiresAuth: true } },
  { path: '/injections', name: 'injections', component: () => import('../views/InjectionsManage.vue'), meta: { title: '代码注入', requiresAuth: true } },
  { path: '/code-manage', name: 'code-manage', component: () => import('../views/CodeManage.vue'), meta: { title: '代码管理', requiresAuth: true } },
  { path: '/pipelines', name: 'pipelines', component: () => import('../views/PipelineBuilder.vue'), meta: { title: '流水线编排', requiresAuth: true } },
  { path: '/collaboration', name: 'collaboration', component: () => import('../views/CollaborationList.vue'), meta: { title: '文档协同', requiresAuth: true } },
  { path: '/collaboration/:id', name: 'collaboration-edit', component: () => import('../views/CollaborationEdit.vue'), meta: { title: '编辑文档', requiresAuth: true } },
  { path: '/collaboration/:id/diff', name: 'collaboration-diff', component: () => import('../views/CollaborationDiff.vue'), meta: { title: '版本对比', requiresAuth: true } },
  { path: '/marketplace', name: 'marketplace', component: () => import('../views/MarketplaceList.vue'), meta: { title: '工具市场', requiresAuth: true } },
  { path: '/terminal', name: 'terminal', component: () => import('../views/TerminalView.vue'), meta: { title: '终端', requiresAuth: true } },
  { path: '/projects', name: 'projects', component: () => import('../views/ProjectList.vue'), meta: { title: '项目管理', requiresAuth: true } },
  { path: '/projects/:id', name: 'project-detail', component: () => import('../views/ProjectDetail.vue'), meta: { title: '项目详情', requiresAuth: true } },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

let authReady = false

router.beforeEach(async (to, from, next) => {
  const auth = useAuthStore()

  if (!authReady) {
    await auth.init()
    authReady = true
  }

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return next({ name: 'login', query: { redirect: to.fullPath } })
  }

  if (auth.isLoggedIn && ['welcome', 'login', 'register'].includes(to.name as string)) {
    return next('/')
  }

  next()
})

export default router
