import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { chromium, expect } from '@playwright/test'

const root = process.cwd()
const dist = path.join(root, 'dist')
const artifacts = path.join(root, 'verification')
fs.mkdirSync(artifacts, { recursive: true })
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' }
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
  const file = path.join(dist, pathname === '/' ? 'index.html' : pathname.replace(/^\//, ''))
  if (!file.startsWith(dist) || !fs.existsSync(file)) {
    res.writeHead(404)
    res.end('Not found')
    return
  }
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] ?? 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})

const now = new Date().toISOString()
const today = new Date().toLocaleDateString('en-CA')
const user = { id: 'logout-fixture-user', username: 'logout_fixture', koreanName: '왕서연', nameSource: 'manual', avatar: '🦊', favoriteKpop: 'BTS', favoriteDrama: '我的有罪之人', favoriteFood: '泡菜汤', createdAt: now, lastSeenAt: now, lastPage: 'dramas' }
const progress = { startDate: now, studyDate: today, studySeconds: 0, studyHistory: {}, dailyGoal: 20, goal: 'conversation', translationLanguage: 'zh', showTranslations: false, jamoRatings: {}, vocabRatings: {}, grammarDone: [], dialogueDone: [], topikAnswers: {} }
const admin = { id: 'logout-fixture-admin', username: 'owner_fixture' }
const checks = []
const check = (condition, message) => {
  checks.push({ condition, message })
  console.log(`${condition ? 'PASS' : 'FAIL'} ${message}`)
}
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
let userLogoutRequests = 0
let adminLogoutRequests = 0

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
    localStorage.setItem('hangeul-user-token', 'logout-user-fixture-token')
    localStorage.setItem('hangeul-cloud-migrated:logout-fixture-user', 'true')
    sessionStorage.setItem('hangeul-admin-token', 'logout-admin-fixture-token')
  })
  await page.route('https://bfszydxfpbu6w.kimi.site/api/**', async (route) => {
    const request = route.request()
    const pathname = new URL(request.url()).pathname
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) })
    if (pathname === '/api/auth/me') return json({ user })
    if (pathname === '/api/auth/logout' && request.method() === 'POST') {
      if (request.headers().authorization === 'Bearer logout-user-fixture-token') userLogoutRequests += 1
      return route.fulfill({ status: 204, body: '' })
    }
    if (pathname === '/api/me/progress' && request.method() === 'GET') return json({ progress })
    if (pathname === '/api/me/progress' && request.method() === 'PUT') return json({ progress: request.postDataJSON().progress })
    if (pathname === '/api/me/heartbeat') return json({ online: true, lastSeenAt: now })
    if (pathname === '/api/me/activity') return json({ activity: { id: 'fixture-activity', userId: user.id, type: 'fixture', page: 'dramas', summary: 'fixture', createdAt: now } })
    if (pathname === '/api/admin/me') return json({ admin })
    if (pathname === '/api/admin/overview') return json({ totalUsers: 1, onlineUsers: 1, activeToday: 1, lastUpdatedAt: now })
    if (pathname === '/api/admin/users') return json({ users: [], pagination: { page: 1, pageSize: 50, total: 0 } })
    if (pathname === '/api/admin/logout' && request.method() === 'POST') {
      if (request.headers().authorization === 'Bearer logout-admin-fixture-token') adminLogoutRequests += 1
      return route.fulfill({ status: 204, body: '' })
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Not found' } }) })
  })

  await page.goto(`http://127.0.0.1:${port}/#dramas`)
  await page.getByRole('heading', { name: '韩剧推荐', exact: true }).waitFor()
  const logoutButton = page.getByRole('button', { name: '退出登录', exact: true })
  await expect(logoutButton).toBeVisible()
  await logoutButton.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('heading', { name: '确定退出登录吗？' })).toBeVisible()
  await expect(page.getByText('云端学习记录和个人资料都会保留，下次登录可继续使用。')).toBeVisible()
  await page.screenshot({ path: path.join(artifacts, 'logout-confirmation-desktop.png'), fullPage: true })
  await page.getByRole('button', { name: '取消', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  check(await page.evaluate(() => localStorage.getItem('hangeul-user-token')) === 'logout-user-fixture-token', '取消退出会留在学习页并保留用户会话')
  check(userLogoutRequests === 0, '取消退出不会调用服务端撤销会话')

  await page.setViewportSize({ width: 375, height: 812 })
  await page.waitForTimeout(200)
  check(await noOverflow(page), '375px 学习页顶部常驻退出入口无横向溢出')
  await expect(logoutButton).toBeVisible()
  await logoutButton.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  check(await noOverflow(page), '375px 退出确认弹窗无横向溢出')
  await page.screenshot({ path: path.join(artifacts, 'logout-confirmation-mobile.png'), fullPage: true })
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  check(await page.getByRole('heading', { name: '韩剧推荐', exact: true }).isVisible(), 'Escape 可取消退出并返回原学习页面')

  await logoutButton.click()
  await page.getByRole('button', { name: '确认退出', exact: true }).click()
  await page.getByRole('heading', { name: '登录韩语自习室', exact: true }).waitFor()
  check(await page.evaluate(() => localStorage.getItem('hangeul-user-token')) === null, '确认退出后清除用户会话并返回原登录界面')
  check(userLogoutRequests === 1, '确认退出只调用一次用户会话撤销接口')
  check(new URL(page.url()).hash === '#dashboard', '退出后的登录页保留正常首页入口')

  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.evaluate(() => { window.location.hash = 'admin' })
  await page.getByRole('heading', { name: '独立管理员后台', exact: true }).waitFor()
  await page.getByRole('button', { name: '退出登录', exact: true }).click()
  await expect(page.getByText('普通学习者账户不会受到影响。')).toBeVisible()
  await page.getByRole('button', { name: '取消', exact: true }).click()
  check(await page.evaluate(() => sessionStorage.getItem('hangeul-admin-token')) === 'logout-admin-fixture-token', '管理员取消退出会保留独立管理员会话')
  check(adminLogoutRequests === 0, '管理员取消退出不会撤销会话')
  await page.getByRole('button', { name: '退出登录', exact: true }).click()
  await page.getByRole('button', { name: '确认退出', exact: true }).click()
  await page.getByRole('heading', { name: '管理员登录', exact: true }).waitFor()
  check(await page.evaluate(() => sessionStorage.getItem('hangeul-admin-token')) === null, '管理员确认退出后清除会话并返回管理员登录页')
  check(adminLogoutRequests === 1, '管理员确认退出只调用一次管理员会话撤销接口')
  check(consoleErrors.length === 0, `退出流程控制台无错误${consoleErrors.length ? `：${consoleErrors.join(' | ')}` : ''}`)
  check(missing.length === 0, `退出流程无 404 请求${missing.length ? `：${missing.join(' | ')}` : ''}`)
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
console.log('\nLogout fixture checks passed. No real account data was used.')
