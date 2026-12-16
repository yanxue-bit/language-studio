import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { chromium, expect } from '@playwright/test'

const root = process.cwd()
const dist = path.join(root, 'dist')
const artifacts = path.join(root, 'verification')
fs.mkdirSync(artifacts, { recursive: true })
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' }
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
  const file = path.join(dist, pathname === '/' ? 'index.html' : pathname.replace(/^\//, ''))
  if (!file.startsWith(dist) || !fs.existsSync(file)) {
    res.writeHead(404)
    res.end('Not found')
    return
  }
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] ?? 'application/octet-stream', 'Content-Length': fs.statSync(file).size })
  fs.createReadStream(file).pipe(res)
})

const now = new Date().toISOString()
const today = new Date().toLocaleDateString('en-CA')
const user = { id: 'travel-ui-fixture', username: 'travel_ui_fixture', koreanName: '왕서연', nameSource: 'manual', avatar: '🦊', favoriteKpop: 'BTS', favoriteDrama: '我的有罪之人', favoriteFood: '泡菜汤', createdAt: now, lastSeenAt: now, lastPage: 'travel' }
const progress = { startDate: now, studyDate: today, studySeconds: 0, studyHistory: {}, dailyGoal: 20, goal: 'conversation', translationLanguage: 'zh', showTranslations: false, jamoRatings: {}, vocabRatings: {}, grammarDone: [], dialogueDone: [], topikAnswers: {} }
const checks = []
const check = (condition, message) => {
  checks.push({ condition, message })
  console.log(`${condition ? 'PASS' : 'FAIL'} ${message}`)
}
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const { port } = server.address()
let browser
try {
  browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  const consoleErrors = []
  const missing = []
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()) })
  page.on('pageerror', (error) => consoleErrors.push(error.message))
  page.on('response', (response) => { if (response.status() === 404) missing.push(response.url()) })
  await page.addInitScript(() => {
    localStorage.setItem('hangeul-user-token', 'travel-ui-fixture-token')
    localStorage.setItem('hangeul-cloud-migrated:travel-ui-fixture', 'true')
  })
  await page.route('https://bfszydxfpbu6w.kimi.site/api/**', async (route) => {
    const request = route.request()
    const pathname = new URL(request.url()).pathname
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) })
    if (pathname === '/api/auth/me') return json({ user })
    if (pathname === '/api/me/progress' && request.method() === 'GET') return json({ progress })
    if (pathname === '/api/me/progress' && request.method() === 'PUT') return json({ progress: request.postDataJSON().progress })
    if (pathname === '/api/me/heartbeat') return json({ online: true, lastSeenAt: now })
    if (pathname === '/api/me/activity') return json({ activity: { id: 'fixture-activity', userId: user.id, type: 'fixture', page: 'travel', summary: 'fixture', createdAt: now } })
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Not found' } }) })
  })

  await page.goto(`http://127.0.0.1:${port}/#travel`)
  await page.locator('.travel-page').waitFor()

  const sideProfile = page.locator('.side-profile')
  await expect(sideProfile.locator('strong')).toHaveText(user.koreanName)
  await expect(sideProfile.locator('small')).toHaveCount(1)
  await expect(sideProfile.locator('small')).toContainText('登录时间')
  await expect(sideProfile.locator('svg')).toHaveCount(0)
  const profileCardText = await sideProfile.textContent()
  const profileNameWeight = await sideProfile.locator('strong').evaluate((element) => Number(getComputedStyle(element).fontWeight))
  check(!profileCardText.includes('BTS') && !profileCardText.includes('我的有罪之人') && !profileCardText.includes('泡菜汤') && /\d{2}:\d{2}/.test(profileCardText) && profileNameWeight >= 700, '个人信息卡仅显示头像、加粗名字和小字登录时间')
  await sideProfile.screenshot({ path: path.join(artifacts, 'profile-card-compact.png') })
  await sideProfile.click()
  await expect(page.locator('.profile-dialog')).toBeVisible()
  await expect(page.getByLabel('喜欢的 K-pop 明星')).toHaveValue(user.favoriteKpop)
  await expect(page.getByLabel('喜欢的 K-drama')).toHaveValue(user.favoriteDrama)
  await expect(page.getByLabel('爱吃的东西')).toHaveValue(user.favoriteFood)
  await page.keyboard.press('Escape')
  await expect(page.locator('.profile-dialog')).toHaveCount(0)
  check(true, '收起的小卡仍可打开编辑页，完整个人资料未丢失')

  await page.locator('.main-nav').getByRole('button', { name: '四十音与拼读', exact: true }).click()
  await page.getByRole('tab', { name: /完整拼读大表/ }).click()
  await expect(page.locator('.syllable-table tbody td button')).toHaveCount(399)
  await page.getByRole('button', { name: /朗读 댜，/ }).click()
  await expect(page.locator('.syllable-table tbody tr.row-active')).toHaveCount(1)
  await expect(page.locator('.syllable-table tbody tr.row-active td')).toHaveCount(21)
  await expect(page.locator('.syllable-table .column-active')).toHaveCount(20)
  await expect(page.locator('.syllable-table thead th.column-active strong')).toHaveText('ㅑ')
  await expect(page.locator('.syllable-table tbody tr.row-active > th strong')).toHaveText('ㄷ')
  await expect(page.locator('.syllable-table td button.active')).toHaveCount(1)
  await expect(page.getByRole('button', { name: /朗读 댜，/ })).toHaveAttribute('aria-pressed', 'true')
  check(true, '选中 댜 会标亮 ㄷ 整行、ㅑ 整列及对应行列标题')
  await page.screenshot({ path: path.join(artifacts, 'hangul-table-highlight-light.png'), fullPage: true })
  await page.getByRole('button', { name: /朗读 거，/ }).click()
  await expect(page.getByRole('button', { name: /朗读 댜，/ })).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.syllable-table thead th.column-active strong')).toHaveText('ㅓ')
  await expect(page.locator('.syllable-table tbody tr.row-active > th strong')).toHaveText('ㄱ')
  check(true, '选择其他音节后行列高亮正确跟随，不残留旧选中状态')
  await page.getByRole('button', { name: /朗读 댜，/ }).click()
  await page.getByRole('button', { name: '切换到深色模式', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(artifacts, 'hangul-table-highlight-dark.png'), fullPage: true })
  await page.getByRole('button', { name: '切换到浅色模式', exact: true }).click()
  await page.waitForTimeout(250)
  await page.setViewportSize({ width: 375, height: 812 })
  await page.waitForTimeout(200)
  check(await noOverflow(page), '带行列高亮的拼读表在手机端保持区域内滚动')
  await page.screenshot({ path: path.join(artifacts, 'hangul-table-highlight-mobile.png'), fullPage: true })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.locator('.main-nav').getByRole('button', { name: '旅行推荐', exact: true }).click()

  await expect(page.locator('.travel-guide-tabs [role="tab"]')).toHaveCount(4)
  check(true, '旅行区包含地名、交通、常识和攻略一四个目录')

  const map = page.locator('.korea-map-3d')
  await expect(map).toHaveAttribute('data-map-status', 'ready', { timeout: 30000 })
  await expect(page.locator('.map-3d-city-label')).toHaveCount(7)
  const geometryBudget = await page.locator('.korea-map-webgl').evaluate((element) => ({ triangles: Number(element.dataset.triangles), drawCalls: Number(element.dataset.drawCalls) }))
  check(geometryBudget.triangles < 200000 && geometryBudget.drawCalls < 150, `3D 地图结构预算合理：${JSON.stringify(geometryBudget)}`)
  await page.mouse.move(10, 10)
  await page.waitForTimeout(400)
  const originalMap = await map.screenshot({ path: path.join(artifacts, 'korea-3d-map-desktop.png') })
  const canvasBox = await page.locator('.korea-map-canvas').boundingBox()
  if (!canvasBox) throw new Error('3D map canvas has no bounding box')
  await page.mouse.move(canvasBox.x + canvasBox.width * 0.48, canvasBox.y + canvasBox.height * 0.5)
  await page.mouse.down()
  await page.mouse.move(canvasBox.x + canvasBox.width * 0.72, canvasBox.y + canvasBox.height * 0.58, { steps: 12 })
  await page.mouse.up()
  await page.waitForTimeout(300)
  const rotatedMap = await map.screenshot()
  check(!originalMap.equals(rotatedMap), '拖动地图会真实改变 3D 视角')
  await page.getByRole('button', { name: '重置视角', exact: true }).click()
  await page.mouse.move(10, 10)
  await page.waitForTimeout(300)
  const restoredMap = await map.screenshot()
  check(originalMap.equals(restoredMap), '重置视角会恢复初始构图')
  await page.getByRole('button', { name: '查看釜山旅行提示', exact: true }).click()
  await expect(page.locator('.selected-place')).toContainText('부산')
  await expect(page.getByRole('button', { name: '查看釜山旅行提示', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: '查看大田旅行提示', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.selected-place')).toContainText('대전')
  check(true, '七个 3D 城市标签支持鼠标与键盘选择并更新城市卡片')
  await page.getByRole('button', { name: '查看首尔旅行提示', exact: true }).click()

  await page.locator('.travel-guide-tabs').getByRole('tab', { name: /常识/ }).click()
  await expect(page.locator('.travel-tips-list article')).toHaveCount(10)
  await expect(page.locator('.travel-common-sense')).toContainText('部分餐厅谢绝外带食物或饮料')
  await expect(page.locator('.travel-common-sense')).toContainText('黑色模范出租车通常价格更高')
  await expect(page.locator('.travel-expression-card')).toHaveCount(6)
  await expect(page.locator('.travel-expression-card .translation-text')).toHaveCount(0)
  check(true, '常识展示十条改写提醒，并保留六条韩语表达与默认隐藏译文')
  await page.screenshot({ path: path.join(artifacts, 'travel-common-sense-desktop.png'), fullPage: true })
  check(await noOverflow(page), '常识页桌面端无横向溢出')

  await page.locator('.travel-guide-tabs').getByRole('tab', { name: /攻略一/ }).click()
  await expect(page.locator('.itinerary-hero')).toContainText('上海出发 · 首尔／大田／釜山 7 日')
  await expect(page.locator('.itinerary-info-grid').first().locator('article')).toHaveCount(4)
  await expect(page.locator('.itinerary-stay-grid article')).toHaveCount(2)
  await expect(page.locator('.itinerary-day-picker button')).toHaveCount(7)
  await expect(page.locator('.itinerary-extras .itinerary-info-grid article')).toHaveCount(5)
  check(true, '攻略一完整展示行前准备、住宿、七天选择与五类备选体验')

  for (let day = 1; day <= 7; day += 1) {
    await page.locator('.itinerary-day-picker button').nth(day - 1).click()
    await expect(page.locator('.itinerary-day-panel > header > span')).toHaveText(`DAY ${day}`)
    await expect(page.locator('.itinerary-day-panel h3')).not.toBeEmpty()
    check(await page.locator('.itinerary-day-sections section').count() >= 2, `DAY ${day} 可自由切换且包含具体安排`)
  }
  await expect(page.locator('.itinerary-day-panel')).toContainText('整体至少预留约 4 小时')
  await page.locator('.itinerary-day-picker button').first().click()
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: path.join(artifacts, 'travel-guide-one-desktop.png'), fullPage: true })
  check(await noOverflow(page), '攻略一桌面端无横向溢出')

  await page.getByRole('button', { name: '切换到深色模式', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(artifacts, 'travel-guide-one-dark.png'), fullPage: true })
  check(true, '攻略一深色主题可正常显示')
  await page.getByRole('button', { name: '切换到浅色模式', exact: true }).click()

  await page.setViewportSize({ width: 375, height: 812 })
  await page.locator('.itinerary-day-picker button').nth(1).click()
  await expect(page.locator('.itinerary-day-panel')).toContainText('延南洞、弘大与圣水洞')
  const touchTargets = await page.locator('.itinerary-day-picker button').evaluateAll((buttons) => buttons.every((button) => button.getBoundingClientRect().height >= 44))
  check(touchTargets, '手机端七天按钮均达到 44px 触控高度')
  check(await noOverflow(page), '攻略一 375px 手机宽度无横向溢出')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: path.join(artifacts, 'travel-guide-one-mobile.png'), fullPage: true })
  await page.waitForTimeout(250)
  await map.screenshot({ path: path.join(artifacts, 'korea-3d-map-mobile.png') })
  const mobileLabels = await page.locator('.map-3d-city-label').evaluateAll((labels) => {
    const mapRect = labels[0].closest('.korea-map-3d').getBoundingClientRect()
    const boxes = labels.map((label) => {
      const rect = label.getBoundingClientRect()
      return { city: label.textContent, left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height }
    })
    return {
      touchTargets: boxes.every((box) => box.width + 0.01 >= 44 && box.height + 0.01 >= 44),
      clipped: boxes.some((box) => box.left < mapRect.left - 1 || box.right > mapRect.right + 1 || box.top < mapRect.top - 1 || box.bottom > mapRect.bottom + 1),
      overlapping: boxes.some((a, index) => boxes.slice(index + 1).some((b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)),
      boxes,
    }
  })
  check(mobileLabels.touchTargets && !mobileLabels.clipped && !mobileLabels.overlapping, `手机端城市标签不裁切、不重叠且达到 44px 触控尺寸：${JSON.stringify(mobileLabels)}`)

  await page.locator('.travel-guide-tabs').getByRole('tab', { name: /常识/ }).click()
  check(await noOverflow(page), '十条常识在手机端无横向溢出')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: path.join(artifacts, 'travel-common-sense-mobile.png'), fullPage: true })
  await page.locator('.travel-guide-tabs').getByRole('tab', { name: /攻略一/ }).click()
  for (const width of [768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.waitForTimeout(100)
    check(await noOverflow(page), `攻略一 ${width}px 视口无横向溢出`)
  }

  await page.getByRole('button', { name: '返回学习网络首页', exact: true }).click()
  const home = page.locator('.home-network')
  const greeting = page.locator('.home-network-center')
  await expect(home).toBeVisible()
  await expect(home.locator('button')).toHaveCount(1)
  await expect(home.locator('.home-node, svg')).toHaveCount(0)
  await expect(greeting.locator(':scope > *')).toHaveCount(1)
  await expect(greeting.locator('h1')).toContainText(user.koreanName)
  const homeDecoration = await home.evaluate((element) => ({
    backgroundImage: getComputedStyle(element).backgroundImage,
    before: getComputedStyle(element, '::before').content,
    after: getComputedStyle(element, '::after').content,
  }))
  check(homeDecoration.backgroundImage === 'none' && homeDecoration.before === 'none' && homeDecoration.after === 'none', '首页只保留问候文字，无节点、图标、轨道或背景装饰')
  await page.screenshot({ path: path.join(artifacts, 'home-greeting-light.png'), fullPage: true })
  await page.getByRole('button', { name: '切换到深色模式', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(artifacts, 'home-greeting-dark.png'), fullPage: true })
  await page.getByRole('button', { name: '切换到浅色模式', exact: true }).click()
  await page.waitForTimeout(250)
  await page.setViewportSize({ width: 375, height: 812 })
  await page.waitForTimeout(200)
  const homeOverflow = await page.evaluate(() => ({
    viewport: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    offenders: [...document.querySelectorAll('body *')].map((element) => ({ element, rect: element.getBoundingClientRect() })).filter(({ rect }) => rect.right > window.innerWidth + 1 || rect.left < -1).slice(0, 12).map(({ element, rect }) => ({ tag: element.tagName, className: element.className, left: rect.left, right: rect.right, width: rect.width })),
  }))
  check(homeOverflow.scrollWidth <= homeOverflow.viewport + 1, `简洁首页 375px 手机宽度无横向溢出：${JSON.stringify(homeOverflow)}`)
  await page.screenshot({ path: path.join(artifacts, 'home-greeting-mobile.png'), fullPage: true })
  await greeting.click()
  await expect(page).toHaveURL(/#calendar$/)
  await expect(page.locator('.calendar-page')).toBeVisible()
  check(true, '点击居中问候文字可直接进入学习日历')
  await page.goto(`http://127.0.0.1:${port}/#travel`)
  await expect(map).toHaveAttribute('data-map-status', 'ready', { timeout: 30000 })

  const metrics = await page.evaluate(() => ({
    resources: performance.getEntriesByType('resource').length,
    transferBytes: performance.getEntriesByType('resource').reduce((total, entry) => total + ('transferSize' in entry ? Number(entry.transferSize) : 0), 0),
  }))
  console.log(`PAGE_METRICS resources=${metrics.resources} transferBytes=${metrics.transferBytes}`)
  check(consoleErrors.length === 0, `浏览器控制台无错误${consoleErrors.length ? `：${consoleErrors.join(' | ')}` : ''}`)
  check(missing.length === 0, `页面无 404 请求${missing.length ? `：${missing.join(' | ')}` : ''}`)

  await page.addInitScript(() => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (['webgl', 'webgl2', 'experimental-webgl'].includes(type)) return null
      return originalGetContext.call(this, type, ...args)
    }
  })
  await page.reload()
  await expect(map).toHaveAttribute('data-map-status', 'fallback', { timeout: 30000 })
  await expect(page.locator('.korea-map-fallback')).toBeVisible()
  await expect(page.getByRole('button', { name: '重置视角', exact: true })).toBeDisabled()
  await page.locator('.city-buttons').getByRole('button', { name: '釜山', exact: true }).click()
  await expect(page.locator('.selected-place')).toContainText('부산')
  await map.screenshot({ path: path.join(artifacts, 'korea-map-fallback-desktop.png') })
  check(true, 'WebGL 不可用时显示精细平面图，城市选择仍可使用')
  await context.close()
} finally {
  if (browser) await browser.close()
  await new Promise((resolve) => server.close(resolve))
}

const failures = checks.filter((item) => !item.condition)
if (failures.length) {
  console.error(`\n${failures.length} checks failed:\n${failures.map((item) => item.message).join('\n')}`)
  process.exit(1)
}
console.log('\nTravel guide fixture checks passed. No real account data was used.')
