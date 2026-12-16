import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const root = process.cwd()
const dist = path.join(root, 'dist')
const artifacts = path.join(root, 'verification')
fs.mkdirSync(artifacts, { recursive: true })
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' }
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
  const file = path.join(dist, pathname === '/' ? 'index.html' : pathname.replace(/^\//, ''))
  if (!file.startsWith(dist) || !fs.existsSync(file)) { res.writeHead(404); res.end('Not found'); return }
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] ?? 'application/octet-stream', 'Content-Length': fs.statSync(file).size })
  fs.createReadStream(file).pipe(res)
})

const failures = []
const check = (condition, message) => {
  if (!condition) failures.push(message)
  console.log(`${condition ? 'PASS' : 'FAIL'} ${message}`)
}
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
const now = Date.now()
const user = { id: 'ui-user', username: 'ui_learner', koreanName: '왕서연', nameSource: 'manual', avatar: '🦊', favoriteKpop: '', favoriteDrama: '', favoriteFood: '', createdAt: new Date(now - 100000).toISOString(), lastSeenAt: new Date(now).toISOString(), lastPage: 'vocabulary' }
const progress = { startDate: new Date(now - 100000).toISOString(), studyDate: '2026-12-16', studySeconds: 0, studyHistory: {}, dailyGoal: 20, goal: 'conversation', translationLanguage: 'zh', showTranslations: false, jamoRatings: {}, vocabRatings: {}, grammarDone: [], dialogueDone: [], topikAnswers: {} }
const adminUser = { ...user, online: true, recoveryCode: 'test', studySecondsToday: 0, vocabKnown: 0, grammarDone: 0, topikAnswered: 0 }
const submissions = []
const feedback = []
const errors = []

const mockApi = async (route) => {
  const request = route.request()
  const url = new URL(request.url())
  const pathname = url.pathname
  const method = request.method()
  const json = (status, body) => route.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) })
  if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, OPTIONS' } })
  if (pathname === '/api/auth/me') return json(200, { user })
  if (pathname === '/api/me/progress' && method === 'GET') return json(200, { progress })
  if (pathname === '/api/me/progress' && method === 'PUT') return json(200, { progress: request.postDataJSON().progress })
  if (pathname === '/api/me/heartbeat') return json(200, { online: true, lastSeenAt: new Date().toISOString() })
  if (pathname === '/api/me/activity') return json(201, { activity: { id: 'a1', userId: user.id, ...request.postDataJSON(), createdAt: new Date().toISOString() } })
  if (pathname === '/api/me/feedback' && method === 'POST') {
    const body = request.postDataJSON()
    submissions.push(body)
    const item = { id: `feedback-${feedback.length + 1}`, userId: user.id, category: body.category, message: body.message, status: 'pending', createdAt: new Date(now + feedback.length * 1000).toISOString(), user }
    feedback.unshift(item)
    return json(201, { feedback: item })
  }
  if (pathname === '/api/admin/me') return json(200, { admin: { id: 'admin', username: 'owner' } })
  if (pathname === '/api/admin/overview') return json(200, { totalUsers: 1, onlineUsers: 1, activeToday: 1, lastUpdatedAt: new Date(now).toISOString() })
  if (pathname === '/api/admin/users' && method === 'GET') return json(200, { users: [adminUser], pagination: { page: 1, pageSize: 50, total: 1 } })
  if (pathname === `/api/admin/users/${user.id}`) return json(200, { user: adminUser, progress, activities: [] })
  if (pathname === '/api/admin/feedback') return json(200, { feedback, pagination: { page: 1, pageSize: 100, total: feedback.length } })
  return json(404, { error: { code: 'NOT_FOUND', message: `Unhandled mock route: ${method} ${pathname}` } })
}

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const { port } = server.address()
const base = `http://127.0.0.1:${port}`
let browser
try {
  browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  await context.route('https://bfszydxfpbu6w.kimi.site/api/**', mockApi)
  await context.addInitScript(() => localStorage.setItem('hangeul-user-token', 'isolated-ui-test-session'))
  const page = await context.newPage()
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })

  await page.goto(`${base}/#dashboard`)
  await page.locator('.home-network').waitFor()
  check(await page.locator('.support-widget').count() === 0, '极简首页不显示悬浮帮助入口')
  await page.goto(`${base}/#vocabulary`)
  await page.locator('.support-widget-toggle').waitFor()
  check(await page.locator('.support-widget-toggle').isVisible(), '学习页面显示帮助与反馈悬浮入口')
  await page.locator('.support-widget-toggle').click()
  check(await page.getByRole('button', { name: /我要反馈/ }).isVisible() && await page.getByRole('button', { name: /使用说明/ }).isVisible() && await page.getByRole('button', { name: /开发者说/ }).isVisible(), '悬浮窗包含三个一级文件夹')
  await page.getByRole('button', { name: /使用说明/ }).click()
  check(await page.locator('.support-placeholder').filter({ hasText: '暂未添加内容' }).isVisible(), '使用说明仅保留空内容入口')
  await page.getByRole('button', { name: /开发者说/ }).click()
  check(await page.locator('.support-placeholder').filter({ hasText: '暂未添加内容' }).isVisible(), '开发者说仅保留空内容入口')
  await page.getByRole('button', { name: /我要反馈/ }).click()
  check(await page.locator('.support-category-button').count() === 3, '我要反馈展开三个分类子目录')

  const categoryCases = [
    { button: '信息错误', category: 'info_error', text: '  这是一条信息错误测试反馈。  ' },
    { button: '使用不便', category: 'usability', text: '这是一条使用不便测试反馈。' },
    { button: '这有 BUG', category: 'bug', text: '这是一条 BUG 测试反馈。' },
  ]
  for (const item of categoryCases) {
    await page.locator('.support-category-button').filter({ hasText: item.button }).click()
    const textarea = page.locator('.support-feedback-form textarea')
    const submit = page.locator('.support-feedback-form button[type="submit"]')
    check(await submit.isDisabled(), `${item.button}空白内容禁止提交`)
    await textarea.fill('     ')
    check(await submit.isDisabled(), `${item.button}纯空格内容禁止提交`)
    await textarea.fill(item.text)
    await submit.click()
    await page.locator('.support-form-message.success').waitFor()
    check(submissions.at(-1).category === item.category && submissions.at(-1).message === item.text.trim(), `${item.button}按正确分类提交并清理首尾空格`)
  }
  check(feedback.length === 3, '三次提交分别生成待处理反馈')
  await page.screenshot({ path: path.join(artifacts, 'feedback-user-desktop.png'), fullPage: true })
  await page.getByRole('button', { name: '切换到深色模式', exact: true }).click()
  check(await page.evaluate(() => document.documentElement.dataset.theme === 'dark'), '帮助与反馈支持深色主题')
  await page.waitForTimeout(350)
  await page.screenshot({ path: path.join(artifacts, 'feedback-user-dark.png'), fullPage: true })
  await page.getByRole('button', { name: '切换到浅色模式', exact: true }).click()
  await page.keyboard.press('Escape')
  check(await page.locator('.support-panel').count() === 0, 'Escape 可关闭悬浮窗')

  await page.setViewportSize({ width: 375, height: 812 })
  await page.locator('.support-widget-toggle').click()
  check(await noOverflow(page), '反馈悬浮窗在 375px 屏幕无横向溢出')
  const bounds = await page.locator('.support-panel').boundingBox()
  check(bounds && bounds.x >= 0 && bounds.x + bounds.width <= 376 && bounds.y >= 0 && bounds.y + bounds.height <= 813, '反馈悬浮窗完整位于手机视口内')
  await page.screenshot({ path: path.join(artifacts, 'feedback-user-mobile.png'), fullPage: true })

  const adminContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  await adminContext.route('https://bfszydxfpbu6w.kimi.site/api/**', mockApi)
  await adminContext.addInitScript(() => sessionStorage.setItem('hangeul-admin-token', 'isolated-admin-ui-test-session'))
  const admin = await adminContext.newPage()
  admin.on('pageerror', (error) => errors.push(error.message))
  admin.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  await admin.goto(`${base}/#admin`)
  await admin.getByRole('heading', { name: '独立管理员后台' }).waitFor()
  check(await admin.getByRole('button', { name: /与用户/ }).isVisible() && await admin.getByRole('button', { name: /反馈待处理/ }).isVisible(), '管理员后台包含与用户和反馈待处理入口')
  await admin.getByRole('button', { name: /反馈待处理/ }).click()
  await admin.locator('.admin-feedback-item').first().waitFor()
  check(await admin.locator('.admin-feedback-item').count() === 3, '管理员可看到全部三条待处理反馈')
  check(await admin.locator('.feedback-category-badge').allTextContents().then((items) => items.sort().join('|')) === ['信息错误', '使用不便', '这有 BUG'].sort().join('|'), '管理员反馈分类完整')
  check(await admin.locator('.admin-feedback-item time').count() === 3 && (await admin.locator('.admin-feedback-item').first().textContent()).includes('提交于'), '每条反馈显示提交时间')
  check((await admin.locator('.admin-feedback-item').first().textContent()).includes('BUG 测试反馈'), '反馈列表按最新提交倒序显示')
  await admin.screenshot({ path: path.join(artifacts, 'feedback-admin-desktop.png'), fullPage: true })
  await admin.locator('.feedback-user-link').first().click()
  await admin.locator('.admin-detail-grid').waitFor()
  check(await admin.getByRole('button', { name: /与用户/ }).getAttribute('aria-current') === 'page' && (await admin.locator('.admin-detail-grid').textContent()).includes(user.koreanName), '反馈用户可跳转到与用户中的既有详情')
  await admin.getByRole('button', { name: /反馈待处理/ }).click()
  await admin.setViewportSize({ width: 375, height: 812 })
  check(await noOverflow(admin), '管理员反馈列表在 375px 屏幕无横向溢出')
  await admin.screenshot({ path: path.join(artifacts, 'feedback-admin-mobile.png'), fullPage: true })
  check(errors.length === 0, `隔离浏览器测试无控制台错误${errors.length ? `：${errors.join(' | ')}` : ''}`)
  await adminContext.close()
  await context.close()
} finally {
  if (browser) await browser.close()
  await new Promise((resolve) => server.close(resolve))
}

if (failures.length) {
  console.error(`\n${failures.length} checks failed:\n${failures.join('\n')}`)
  process.exit(1)
}
console.log('\nAll isolated feedback UI checks passed.')
