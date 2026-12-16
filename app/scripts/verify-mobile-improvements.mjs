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
const user = { id: 'mobile-fixture-user', username: 'mobile_fixture', koreanName: '왕서연', nameSource: 'manual', avatar: '🦊', favoriteKpop: 'BTS', favoriteDrama: '我的有罪之人', favoriteFood: '泡菜汤', createdAt: now, lastSeenAt: now, lastPage: 'vocabulary' }
const progress = { startDate: now, studyDate: today, studySeconds: 0, studyHistory: {}, dailyGoal: 20, goal: 'conversation', translationLanguage: 'zh', showTranslations: false, jamoRatings: {}, vocabRatings: {}, grammarDone: [], dialogueDone: [], topikAnswers: {} }
const checks = []
const check = (condition, message) => {
  checks.push({ condition, message })
  console.log(`${condition ? 'PASS' : 'FAIL'} ${message}`)
}
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const { port } = server.address()
const base = `http://127.0.0.1:${port}`
let browser
try {
  browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
  const consoleErrors = []
  const missing = []

  await context.route('https://bfszydxfpbu6w.kimi.site/api/**', async (route) => {
    const request = route.request()
    const pathname = new URL(request.url()).pathname
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) })
    if (pathname === '/api/auth/me') return json({ user })
    if (pathname === '/api/me/progress' && request.method() === 'GET') return json({ progress })
    if (pathname === '/api/me/progress' && request.method() === 'PUT') return json({ progress: request.postDataJSON().progress })
    if (pathname === '/api/me/heartbeat') return json({ online: true, lastSeenAt: now })
    if (pathname === '/api/me/activity') return json({ activity: { id: 'fixture-activity', userId: user.id, type: 'fixture', page: 'vocabulary', summary: 'fixture', createdAt: now } })
    if (pathname === '/api/me/feedback' && request.method() === 'POST') return json({ feedback: { id: 'fixture-feedback', userId: user.id, category: 'bug', message: 'fixture', status: 'pending', createdAt: now } })
    return route.fulfill({ status: 204, body: '' })
  })

  const page = await context.newPage()
  page.setDefaultTimeout(30000)
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()) })
  page.on('pageerror', (error) => consoleErrors.push(error.message))
  page.on('response', (response) => { if (response.url().startsWith(base) && response.status() >= 400) missing.push(`${response.status()} ${response.url()}`) })

  // 统计 speechSynthesis.speak 调用，验证朗读触发与兜底重试逻辑
  await page.addInitScript(() => {
    localStorage.setItem('hangeul-user-token', 'mobile-fixture-token')
    localStorage.setItem('hangeul-cloud-migrated:mobile-fixture-user', 'true')
    window.__speakCount = 0
    window.__lastUtterance = null
    const patchSpeak = () => {
      if (!window.speechSynthesis || window.__speakPatched) return
      window.__speakPatched = true
      const originalSpeak = window.speechSynthesis.speak.bind(window.speechSynthesis)
      window.speechSynthesis.speak = (utterance) => {
        window.__speakCount += 1
        window.__lastUtterance = { lang: utterance.lang, text: utterance.text }
        try { originalSpeak(utterance) } catch { /* headless may lack voices */ }
      }
    }
    patchSpeak()
    const speakPatchTimer = window.setInterval(patchSpeak, 50)
    window.setTimeout(() => window.clearInterval(speakPatchTimer), 5000)
  })

  await page.goto(`${base}/#vocabulary`)
  await page.getByRole('heading', { name: '分类单词闪卡', exact: true }).waitFor()
  check(await noOverflow(page), '375px 单词页无横向溢出')

  // 1. 单词页朗读
  await page.locator('.word-card').click()
  const speakButton = page.locator('button[aria-label^="朗读"]').first()
  await expect(speakButton).toBeVisible()
  await speakButton.click()
  await page.waitForTimeout(500)
  const speakResult = await page.evaluate(() => ({ count: window.__speakCount, last: window.__lastUtterance, supported: 'speechSynthesis' in window }))
  check(speakResult.supported, '浏览器支持 speechSynthesis 朗读接口')
  check(speakResult.count >= 1 && speakResult.last?.lang === 'ko-KR', `点击朗读会用 ko-KR 播报（含移动端兜底重试，实际触发 ${speakResult.count} 次）`)

  // 2. 点击单词跳转到闪卡区
  await page.locator('.word-row').nth(2).click()
  await page.waitForTimeout(600)
  const scrolled = await page.evaluate(() => {
    const workspace = document.querySelector('.vocab-workspace')
    if (!workspace) return { ok: false, reason: 'no workspace' }
    const rect = workspace.getBoundingClientRect()
    return { ok: window.scrollY > 0 && rect.top < window.innerHeight && rect.bottom > 0, scrollY: window.scrollY, top: rect.top }
  })
  check(scrolled.ok, `手机端点击单词后向下滚动至闪卡区（scrollY=${Math.round(scrolled.scrollY)}，卡片区顶部=${Math.round(scrolled.top)}）`)
  await page.screenshot({ path: path.join(artifacts, 'mobile-improvements-vocab-scroll.png') })

  // 3. 帮助与反馈：开发者说 + 树洞
  await page.getByRole('button', { name: '帮助与反馈' }).click()
  await page.getByRole('button', { name: /开发者说/ }).click()
  await expect(page.getByText('hello我看到你了')).toBeVisible()
  check(true, '「开发者说」展示 hello我看到你了')
  await page.getByRole('button', { name: /树洞/ }).click()
  const treeholeLink = page.getByRole('button', { name: /前往管理员区的「与用户」/ })
  await expect(treeholeLink).toBeVisible()
  check(await noOverflow(page), '帮助与反馈面板（含树洞）375px 无横向溢出')
  await treeholeLink.click()
  await page.waitForTimeout(600)
  await page.getByRole('heading', { name: /看见真实学习活动/ }).waitFor()
  check(new URL(page.url()).hash === '#admin', '树洞链接直达管理员区（默认即「与用户」区）')
  await page.screenshot({ path: path.join(artifacts, 'mobile-improvements-treehole-admin.png'), fullPage: true })

  // 4. 回到用户端：学习设置不再有管理员入口
  await page.goto(`${base}/#vocabulary`)
  await page.getByRole('heading', { name: '分类单词闪卡', exact: true }).waitFor()
  await page.locator('.settings-button').click()
  await expect(page.getByRole('heading', { name: '学习设置', exact: true })).toBeVisible()
  check(await page.getByRole('button', { name: '管理员入口' }).count() === 0, '「学习设置」内不再出现「管理员入口」')
  await expect(page.getByText('每日学习提示')).toBeVisible()
  await page.screenshot({ path: path.join(artifacts, 'mobile-improvements-settings.png') })
  await page.keyboard.press('Escape')

  // 5. 登录页无管理员入口，但 #admin 直达链接仍可用（全新上下文，避免继承登录态）
  const guestContext = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
  const guest = await guestContext.newPage()
  guest.setDefaultTimeout(30000)
  guest.on('pageerror', (error) => consoleErrors.push(`guest: ${error.message}`))
  await guest.goto(base)
  await guest.getByRole('button', { name: '进入学习网络' }).waitFor()
  check(await guest.getByRole('button', { name: '管理员入口' }).count() === 0, '登录页不再显示「管理员入口」')
  await guest.goto(`${base}/#admin`)
  await guest.getByRole('heading', { name: /看见真实学习活动/ }).waitFor()
  check(true, '管理员可通过 #admin 直达链接独立进入（与普通用户入口分离）')
  await guest.screenshot({ path: path.join(artifacts, 'mobile-improvements-admin-entry.png'), fullPage: true })
  await guestContext.close()

  check(consoleErrors.length === 0, `手机视口全程无控制台错误${consoleErrors.length ? `（${consoleErrors.join(' | ')}）` : ''}`)
  check(missing.length === 0, `静态资源无 404${missing.length ? `（${missing.join(', ')}）` : ''}`)
} finally {
  if (browser) await browser.close()
  server.close()
}

const failed = checks.filter((item) => !item.condition)
console.log(`\n${checks.length - failed.length}/${checks.length} 项通过`)
if (failed.length) {
  console.error('未通过项：')
  for (const item of failed) console.error(` - ${item.message}`)
  process.exit(1)
}
