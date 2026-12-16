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
const user = { id: 'idol-ui-fixture', username: 'idol_ui_fixture', koreanName: '왕서연', nameSource: 'manual', avatar: '🦊', favoriteKpop: 'BTS', favoriteDrama: '请回答 1988', favoriteFood: '泡菜汤', createdAt: now, lastSeenAt: now, lastPage: 'vocabulary' }
const progress = { startDate: now, studyDate: today, studySeconds: 0, studyHistory: {}, dailyGoal: 20, goal: 'conversation', translationLanguage: 'zh', showTranslations: false, jamoRatings: {}, vocabRatings: {}, grammarDone: [], dialogueDone: [], topikAnswers: {} }
const generationNames = ['一代', '二代', '三代', '四代', '五代', '六代']
const expectedCounts = [
  { 男团: 4, 女团: 3 }, { 男团: 8, 女团: 8 }, { 男团: 4, 女团: 6 },
  { 男团: 6, 女团: 9 }, { 男团: 5, 女团: 4 }, { 男团: 6, 女团: 7 },
]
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
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  const consoleErrors = []
  const missing = []
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()) })
  page.on('pageerror', (error) => consoleErrors.push(error.message))
  page.on('response', (response) => { if (response.status() === 404) missing.push(response.url()) })
  await page.addInitScript(() => {
    localStorage.setItem('hangeul-user-token', 'idol-ui-fixture-token')
    localStorage.setItem('hangeul-cloud-migrated:idol-ui-fixture', 'true')
  })
  await page.route('https://bfszydxfpbu6w.kimi.site/api/**', async (route) => {
    const request = route.request()
    const pathname = new URL(request.url()).pathname
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) })
    if (pathname === '/api/auth/me') return json({ user })
    if (pathname === '/api/me/progress' && request.method() === 'GET') return json({ progress })
    if (pathname === '/api/me/progress' && request.method() === 'PUT') return json({ progress: request.postDataJSON().progress })
    if (pathname === '/api/me/heartbeat') return json({ online: true, lastSeenAt: now })
    if (pathname === '/api/me/activity') return json({ activity: { id: 'fixture-activity', userId: user.id, type: 'fixture', page: 'vocabulary', summary: 'fixture', createdAt: now } })
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Not found' } }) })
  })

  await page.goto(`http://127.0.0.1:${port}/#vocabulary`)
  await page.locator('.vocab-directories').waitFor()
  await page.locator('.vocab-directories [role="tab"]').filter({ hasText: 'K-pop' }).click()
  await page.getByRole('tab', { name: /^idol/ }).click()
  await page.locator('.idol-directory').waitFor()
  await expect(page.locator('.idol-intro')).toContainText('70 个代表性团体')
  check(await page.locator('.idol-generation-tabs [role="tab"]').count() === 6, 'idol 名录保留一至六代切换')

  for (let generation = 1; generation <= 6; generation += 1) {
    await page.locator('.idol-generation-tabs').getByRole('tab', { name: new RegExp(`^${generationNames[generation - 1]}`) }).click()
    for (const gender of ['男团', '女团']) {
      await page.getByRole('tab', { name: gender, exact: true }).click()
      await expect(page.locator('.idol-group-card')).toHaveCount(expectedCounts[generation - 1][gender])
      check(true, `${generationNames[generation - 1]}${gender}显示 ${expectedCounts[generation - 1][gender]} 个团体`)
    }
  }

  const selectCategory = async (generation, gender) => {
    await page.locator('.idol-generation-tabs').getByRole('tab', { name: new RegExp(`^${generationNames[generation - 1]}`) }).click()
    await page.getByRole('tab', { name: gender, exact: true }).click()
  }
  const searchOne = async (query, expectedText) => {
    await page.getByLabel('搜索偶像团体或成员').fill(query)
    await expect(page.locator('.idol-group-card')).toHaveCount(1)
    await expect(page.locator('.idol-group-card')).toContainText(expectedText)
  }

  await selectCategory(1, '男团')
  await searchOne('文熙俊', 'H.O.T.')
  check(true, '一代可通过中文成员名检索 H.O.T.')
  await searchOne('문희준', '文熙俊')
  check(true, '同团成员韩文名也可检索')

  await selectCategory(2, '男团')
  await searchOne('帝国之子', 'ZE:A')
  await expect(page.locator('.idol-member-table')).toContainText('김지엽')
  await expect(page.locator('.idol-member-table')).toContainText('김동준')
  check(true, '二代补录 ZE:A 九名成员并支持中文团名检索')
  await searchOne('박형식', '朴炯植')
  check(true, 'ZE:A 可按成员韩文名检索')
  await page.screenshot({ path: path.join(artifacts, 'idol-zea-desktop.png'), fullPage: true })

  await selectCategory(2, '女团')
  await searchOne('BESTie', '베스티')
  await expect(page.locator('.idol-member-table')).toContainText('강혜연')
  await expect(page.locator('.idol-member-table')).toContainText('나해령')
  check(true, '二代补录 BESTie 四名成员并支持团名检索')
  await searchOne('郑有智', '정유지')
  check(true, 'BESTie 可按成员中文名检索')
  await page.screenshot({ path: path.join(artifacts, 'idol-bestie-desktop.png'), fullPage: true })

  await selectCategory(3, '男团')
  await searchOne('田柾国', 'BTS')
  await expect(page.locator('.idol-group-card')).toContainText('방탄소년단')
  check(true, '三代可检索 BTS，中文团名与韩文团名同卡展示')

  await selectCategory(4, '女团')
  await searchOne('로제', 'BLACKPINK')
  check(true, '四代可按韩文艺名检索 BLACKPINK 成员')

  await selectCategory(5, '男团')
  await searchOne('최연준', 'TXT')
  await expect(page.locator('.idol-members-note')).toContainText('不是团体名称')
  check(true, '五代 TXT 使用正式名称并说明“BTS 师弟团”非团名')

  await selectCategory(6, '男团')
  await searchOne('章昊', 'ZB1')
  await expect(page.locator('.idol-group-card')).toContainText('五人')
  await expect(page.locator('.idol-member-note').first()).toContainText('前成员')
  await expect(page.locator('.idol-member-note').first()).toContainText('AND2BLE')
  check(true, '六代 ZB1 显示五人重组及四名前成员去向')
  await page.screenshot({ path: path.join(artifacts, 'idol-directory-desktop.png'), fullPage: true })
  check(await noOverflow(page), '名录桌面端无横向溢出')

  await page.getByRole('button', { name: '切换到深色模式', exact: true }).click()
  await page.screenshot({ path: path.join(artifacts, 'idol-directory-dark.png'), fullPage: true })
  check(await page.evaluate(() => document.documentElement.dataset.theme === 'dark'), '名录深色模式正常显示')
  await page.getByRole('button', { name: '切换到浅色模式', exact: true }).click()

  await selectCategory(6, '女团')
  await searchOne('김민지', 'NewJeans')
  await expect(page.locator('.idol-members-note')).toContainText('2027 年回归阵容')
  await expect(page.locator('.idol-member-note').first()).toContainText('未标为退团')
  await expect(page.locator('.idol-group-card')).toContainText('前成员（2025 年离开）')
  check(true, 'NewJeans 区分双人回归、个人方向与前成员身份')
  check(await page.locator('.idol-directory a').count() === 0, '名录页面不展示检索来源链接')

  await page.setViewportSize({ width: 375, height: 812 })
  await expect(page.locator('.idol-directory')).toBeVisible()
  await page.waitForTimeout(300)
  const sidebarBox = await page.locator('.sidebar').boundingBox()
  check(Boolean(sidebarBox && sidebarBox.x + sidebarBox.width <= 1), '手机侧栏收起后完全移出屏幕，不遮挡名录')
  check(await noOverflow(page), '名录 375px 手机宽度无横向溢出')
  await page.screenshot({ path: path.join(artifacts, 'idol-directory-mobile.png'), fullPage: true })
  await page.getByLabel('搜索偶像团体或成员').fill('카르멘')
  await expect(page.locator('.idol-group-card')).toHaveCount(1)
  check(true, '手机端韩文搜索仍可使用')

  check(consoleErrors.length === 0, `浏览器控制台无错误${consoleErrors.length ? `：${consoleErrors.join(' | ')}` : ''}`)
  check(missing.length === 0, `页面无 404 请求${missing.length ? `：${missing.join(' | ')}` : ''}`)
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
console.log('\nIdol directory fixture checks passed. No real account data was used.')
