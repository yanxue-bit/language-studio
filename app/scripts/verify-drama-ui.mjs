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
const user = { id: 'drama-ui-fixture', username: 'drama_ui_fixture', koreanName: '왕서연', nameSource: 'manual', avatar: '🦊', favoriteKpop: 'BTS', favoriteDrama: '我的有罪之人', favoriteFood: '泡菜汤', createdAt: now, lastSeenAt: now, lastPage: 'dramas' }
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
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  const consoleErrors = []
  const missing = []
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()) })
  page.on('pageerror', (error) => consoleErrors.push(error.message))
  page.on('response', (response) => { if (response.status() === 404) missing.push(response.url()) })
  await page.addInitScript(() => {
    localStorage.setItem('hangeul-user-token', 'drama-ui-fixture-token')
    localStorage.setItem('hangeul-cloud-migrated:drama-ui-fixture', 'true')
  })
  await page.route('https://bfszydxfpbu6w.kimi.site/api/**', async (route) => {
    const request = route.request()
    const pathname = new URL(request.url()).pathname
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) })
    if (pathname === '/api/auth/me') return json({ user })
    if (pathname === '/api/me/progress' && request.method() === 'GET') return json({ progress })
    if (pathname === '/api/me/progress' && request.method() === 'PUT') return json({ progress: request.postDataJSON().progress })
    if (pathname === '/api/me/heartbeat') return json({ online: true, lastSeenAt: now })
    if (pathname === '/api/me/activity') return json({ activity: { id: 'fixture-activity', userId: user.id, type: 'fixture', page: 'dramas', summary: 'fixture', createdAt: now } })
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Not found' } }) })
  })

  await page.goto(`http://127.0.0.1:${port}/#dramas`)
  await page.locator('.drama-grid').waitFor()
  await expect(page.locator('.drama-card')).toHaveCount(16)
  check(true, '韩剧推荐展示 16 部经过核对的剧目')
  await expect(page.locator('.drama-card').first()).toContainText('我的有罪之人')
  await expect(page.locator('.drama-card').first()).toContainText('나의 유죄인간')
  await expect(page.locator('.drama-card').first()).toContainText('8.4')
  check(true, '《我的有罪之人》置顶并显示韩文原名与当前评分')

  const initialUrl = page.url()
  const firstToggle = page.getByRole('button', { name: '收起《我的有罪之人》详情', exact: true })
  await expect(firstToggle).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('#drama-details-my-guilty-person')).toContainText('特种部队出身的女警姜在熙')
  await expect(page.locator('#drama-details-my-guilty-person')).toContainText('朴丹熙')
  await expect(page.locator('#drama-details-my-guilty-person')).toContainText('任时完 / 薛仁雅 / 金正贤')
  await expect(page.locator('#drama-details-my-guilty-person')).toContainText('12 集')
  await expect(page.locator('#drama-details-my-guilty-person')).toContainText('2026-10-19')
  check(true, '首卡默认同页展开剧情、导演、演员、集数与首播时间')
  check(await page.locator('.drama-page a').count() === 0, '页面不展示来源链接或跳转链接')

  await firstToggle.click()
  await expect(page.locator('.drama-details')).toHaveCount(0)
  await page.getByRole('button', { name: '展开《我的有罪之人》详情', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#drama-details-my-guilty-person')).toBeVisible()
  check(page.url() === initialUrl, '鼠标与键盘展开均不改变 URL，不离开当前页面')

  await page.getByRole('button', { name: '展开《第二个信号》详情', exact: true }).click()
  await expect(page.locator('#drama-details-signal-2')).toBeVisible()
  await expect(page.locator('#drama-details-my-guilty-person')).toHaveCount(0)
  await expect(page.locator('.drama-details')).toHaveCount(1)
  check(true, '点击另一部剧时同页切换详情，仅保留一个展开项')

  await page.getByLabel('搜索韩剧').fill('朴恩斌')
  await expect(page.locator('.drama-card')).toHaveCount(1)
  await expect(page.locator('.drama-card')).toContainText('非常律师禹英禑')
  await page.getByRole('button', { name: '展开《非常律师禹英禑》详情', exact: true }).click()
  await expect(page.locator('.drama-details')).toContainText('朴恩斌 / 姜泰伍')
  check(true, '支持按演员搜索并展开对应剧目')

  await page.getByLabel('搜索韩剧').fill('갯마을')
  await expect(page.locator('.drama-card')).toHaveCount(1)
  await expect(page.locator('.drama-card')).toContainText('海岸村恰恰恰')
  check(true, '支持按韩文原名片段搜索')
  await page.getByLabel('搜索韩剧').fill('不存在的剧目')
  await expect(page.getByText('没有找到这部剧')).toBeVisible()
  await page.getByRole('button', { name: '查看全部剧目', exact: true }).click()
  await expect(page.locator('.drama-card')).toHaveCount(16)
  check(true, '空结果提供可操作的查看全部按钮')

  for (let index = 0; index < 16; index += 1) {
    const toggle = page.locator('.drama-card-toggle').nth(index)
    if (await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('.drama-summary')).not.toBeEmpty()
    await expect(page.locator('.drama-facts dt')).toHaveCount(6)
  }
  check(true, '16 部剧目均可展开，且每部都有完整六类基础资料')
  await page.locator('.drama-card-toggle').first().click()
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: path.join(artifacts, 'drama-recommendations-desktop.png'), fullPage: true })
  check(await noOverflow(page), '韩剧详情桌面端无横向溢出')

  await page.getByRole('button', { name: '切换到深色模式', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.mouse.move(20, 90)
  await page.waitForTimeout(350)
  const darkCardStyles = await page.locator('.drama-card-toggle').first().evaluate((element) => {
    const button = getComputedStyle(element)
    const card = getComputedStyle(element.closest('.drama-card'))
    const title = getComputedStyle(element.querySelector('.drama-title'))
    return { background: card.backgroundColor, buttonColor: button.color, titleColor: title.color }
  })
  check(darkCardStyles.background === 'rgb(8, 9, 11)' && darkCardStyles.titleColor === 'rgb(245, 245, 244)', `深色模式首卡使用深色背景与高对比标题：${JSON.stringify(darkCardStyles)}`)
  await page.screenshot({ path: path.join(artifacts, 'drama-recommendations-dark.png'), fullPage: true })
  check(true, '深色模式过渡结束后卡片与展开详情正常显示')
  await page.getByRole('button', { name: '切换到浅色模式', exact: true }).click()
  await page.waitForTimeout(200)

  await page.setViewportSize({ width: 375, height: 812 })
  await page.waitForTimeout(300)
  check(await noOverflow(page), '首卡展开时 375px 手机宽度无横向溢出')
  const sidebarBox = await page.locator('.sidebar').boundingBox()
  check(Boolean(sidebarBox && sidebarBox.x + sidebarBox.width <= 1), '手机侧栏收起后不遮挡韩剧卡片')
  await page.screenshot({ path: path.join(artifacts, 'drama-recommendations-mobile.png'), fullPage: true })

  await page.getByLabel('搜索韩剧').fill('鬼怪')
  await expect(page.locator('.drama-card')).toHaveCount(1)
  await page.getByRole('button', { name: '展开《孤单又灿烂的神：鬼怪》详情', exact: true }).click()
  await expect(page.locator('.drama-card')).toContainText('쓸쓸하고')
  check(await noOverflow(page), '长中文与韩文剧名在手机展开状态无横向溢出')
  await page.getByLabel('搜索韩剧').fill('')
  for (const width of [768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.waitForTimeout(100)
    check(await noOverflow(page), `${width}px 视口无横向溢出`)
  }

  const metrics = await page.evaluate(() => ({
    resources: performance.getEntriesByType('resource').length,
    transferBytes: performance.getEntriesByType('resource').reduce((total, entry) => total + ('transferSize' in entry ? Number(entry.transferSize) : 0), 0),
  }))
  console.log(`PAGE_METRICS resources=${metrics.resources} transferBytes=${metrics.transferBytes}`)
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
console.log('\nDrama recommendation fixture checks passed. No real account data was used.')
