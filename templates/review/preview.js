const reviewSystems = [
  { id: 'admin', label: '后台系统', file: 'admin.html', route: 'adminPage', views: [
    {label:'仪表盘',file:'modules/dashboard.html',pages:['home']},
    {label:'增删改查',file:'modules/customers.html',pages:['customers','customer-detail','customer-edit','tasks','task-detail','history']},
    {label:'数据表格',file:'modules/grid.html',pages:['grid']},
    {label:'登录',file:'modules/login.html',pages:['login']},
    {label:'状态与恢复',file:'modules/states.html',pages:['states']},
    {label:'客户档案',file:'modules/customer-record.html',pages:['customer-record']},
    {label:'账户设置',file:'modules/account.html',pages:['profile']},
    {label:'页面逻辑',file:'app.js'}, {label:'导入与导出',file:'workflows.js'}, {label:'演示数据',file:'data/fixtures.js'}, {label:'翻译',file:'translations.js'}
  ] },
  { id: 'shop', label: '移动电商', file: 'shop.html' },
  { id: 'components', label: '组件示范', file: 'components.html', route: 'componentScene', views: [
    {label:'资料录入',file:'modules/component-form.html',pages:['form']},
    {label:'素材管理',file:'modules/component-library.html',pages:['library']},
    {label:'日程',file:'modules/component-schedule.html',pages:['schedule']},
    {label:'策划编辑',file:'modules/component-editor.html',pages:['editor']},
    {label:'翻译',file:'translations.js'}
  ] }
]
const reviewFrames = [...document.querySelectorAll('#preview iframe')]
let activeReviewFrame = reviewFrames[0]
for (const frame of reviewFrames) {
  frame.addEventListener('load', () => {
    for (const event of ['pointerdown', 'focusin']) {
      frame.contentDocument.addEventListener(event, () => { activeReviewFrame = frame }, true)
    }
  })
}
const reviewSystem = () => reviewSystems.find(system => system.id === Hash.reviewSystem) ?? reviewSystems[0]

const reviewSources = () => [{label:'入口',file:reviewSystem().file}, ...(reviewSystem().views ?? [])]
const reviewSource = () => reviewSources().find(item=>item.file===State.reviewFile) ?? reviewSources()[0]

function toggleReviewSource() {
  if (!State.reviewSource) {
    const system = reviewSystem()
    const frame = activeReviewFrame?.getClientRects().length ? activeReviewFrame : reviewFrames[0]
    const page = frame?.contentWindow.Hash?.[system.route]
    State.reviewFile = system.views?.find(item => item.pages?.includes(page))?.file ?? system.file
    State.reviewCode = ''
    State.reviewSourceFailed = false
  }
  State.reviewSource = !State.reviewSource
  revealReviewSource()
}

function revealReviewSource() {
  if (State.reviewSource) requestAnimationFrame(() => {
    document.querySelector('#reviewSourceTabs [aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  })
}

function showReviewSystem() {
  activeReviewFrame = reviewFrames[0]
  State.reviewFile = null
  State.reviewCode = ''
  State.reviewSourceFailed = false
  const url = new URL(reviewSystem().file, document.baseURI)
  if (reviewSystem().id === 'admin' && Hash.reviewPage) {
    const route = new URLSearchParams({ adminPage: JSON.stringify(Hash.reviewPage) })
    if (Hash.reviewId) route.set('adminId', JSON.stringify(Hash.reviewId))
    url.hash = route.toString()
  }
  for (const frame of reviewFrames) frame.contentWindow.location.replace(url.href)
  revealReviewSource()
}

function toggleReviewTheme() {
  const darkMode = !LocalStorage.darkMode
  LocalStorage.darkMode = darkMode
  // Each iframe hosts a separate State instance. Update only the live previews.
  for (const frame of reviewFrames) frame.contentWindow.Bootstrap?.config({ darkMode })
}

Hash.__watch('reviewSystem', showReviewSystem)
showReviewSystem()
