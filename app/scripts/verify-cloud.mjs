import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { chromium } from '@playwright/test'

const root = process.cwd()
const dist = path.join(root, 'dist')
const artifacts = path.join(root, 'verification')
const apiBase = 'https://bfszydxfpbu6w.kimi.site'
fs.mkdirSync(artifacts, { recursive: true })
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' }
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
  const file = path.join(dist, pathname === '/' ? 'index.html' : pathname.replace(/^\//, ''))
  if (!file.startsWith(dist) || !fs.existsSync(file)) { res.writeHead(404); res.end('Not found'); return }
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] ?? 'application/octet-stream', 'Content-Length': fs.statSync(file).size })
  if (req.method === 'HEAD') { res.end(); return }
  fs.createReadStream(file).pipe(res)
})
const failures = []
const check = (condition, message) => {
  if (!condition) failures.push(message)
  console.log(`${condition ? 'PASS' : 'FAIL'} ${message}`)
}
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
const screenshot = (page, name) => page.screenshot({ path: path.join(artifacts, `${name}.png`), fullPage: true })
const api = (page, route, method = 'GET', body) => page.evaluate(async ({ apiBase, route, method, body }) => {
  const token = localStorage.getItem('hangeul-user-token')
  const response = await fetch(`${apiBase}${route}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await response.json()
  if (!response.ok) throw new Error(`${response.status}: ${JSON.stringify(data)}`)
  return data
}, { apiBase, route, method, body })
const readProgress = async (page) => {
  await page.waitForTimeout(900)
  return (await api(page, '/api/me/progress')).progress
}
const readAccount = async (page) => (await api(page, '/api/auth/me')).user
const register = async (page, username, password, manualName) => {
  await page.getByRole('button', { name: '注册新账户', exact: true }).click()
  await page.locator('.auth-form input').nth(0).fill(username)
  await page.locator('.auth-form input').nth(1).fill(password)
  await page.locator('.auth-form input').nth(2).fill(password)
  await page.getByRole('button', { name: '下一步：生成韩语名' }).click()
  if (manualName) {
    await page.getByRole('tab', { name: '自己输入' }).click()
    await page.getByPlaceholder('例如：왕서연').fill(manualName)
  } else {
    await page.getByPlaceholder('例如：wang xiaoming').fill('wang xiaoming')
    await page.getByRole('button', { name: '检索近似读音' }).click()
    await page.locator('.name-candidates').waitFor()
    check(await page.locator('.name-candidates [role="radio"]').count() === 3, '拼音生成 3 个韩语名候选')
  }
  await page.getByRole('button', { name: '完成并进入学习网络' }).click()
  await page.locator('.home-network').waitFor({ timeout: 30000 })
}
const marker = Date.now().toString(36)
const usernameA = `ui_a_${marker}`
const usernameB = `ui_b_${marker}`
const passwordA = `Ua!${crypto.randomBytes(6).toString('hex')}`
const passwordB = `Ub!${crypto.randomBytes(6).toString('hex')}`

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const { port } = server.address()
const base = `http://127.0.0.1:${port}`
let browser
try {
  browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  const errors = []
  const watch = (target) => {
    target.on('pageerror', (error) => errors.push(error.message))
    target.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  }
  watch(page)
  await page.goto(base)
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear() })
  await page.reload()
  await page.getByRole('heading', { name: '登录韩语自习室' }).waitFor()
  check(await page.getByRole('button', { name: '注册新账户', exact: true }).isVisible(), '首次访问可自由注册，不锁定浏览器单账户')
  check(await page.evaluate(() => document.documentElement.dataset.theme) === 'light', '默认浅色护眼主题')
  await page.getByRole('button', { name: '切换到深色模式', exact: true }).click()
  check(await page.evaluate(() => document.documentElement.dataset.theme === 'dark' && getComputedStyle(document.body).backgroundColor === 'rgb(0, 0, 0)'), '深色主题使用纯黑背景')
  await page.getByRole('button', { name: '切换到浅色模式', exact: true }).click()
  await register(page, usernameA, passwordA)
  const accountA = await readAccount(page)
  check(accountA.username === usernameA && /^[가-힣]{2,8}$/.test(accountA.koreanName), '用户 A 注册并生成韩语名')
  check(!('recoveryCode' in accountA) && !('passwordHash' in accountA), '普通用户接口不返回备用码或密码哈希')
  check(await page.evaluate(() => Boolean(localStorage.getItem('hangeul-user-token')) && !localStorage.getItem('hangeul-local-account')), '使用云端 Bearer 会话且不创建旧本地账户')
  check(await page.locator('.home-node, .home-network svg').count() === 0 && await page.locator('.sidebar').isHidden(), '简洁首页不显示网络节点并隐藏侧栏')
  check((await page.locator('.home-network-center').textContent()).includes(accountA.koreanName), '首页使用云端账户韩语名')
  await screenshot(page, 'cloud-home-desktop')

  await page.locator('.home-network-center').click()
  await page.locator('.calendar-page').waitFor()
  await page.locator('.main-nav').getByRole('button', { name: '语法体系地图', exact: true }).click()
  await page.locator('.grammar-radial-node').filter({ hasText: '句子骨架' }).click()
  await page.locator('.grammar-subgroups button').filter({ hasText: '判断句' }).click()
  await page.locator('.grammar-node').filter({ hasText: '名词否定判断' }).click()
  await page.getByRole('button', { name: '我已经理解这个节点' }).click()
  check((await readProgress(page)).grammarDone.includes('g20'), '语法完成状态实际保存到云端')
  check((await page.locator('.grammar-formula').textContent()).includes('[名词]+'), '语法标记继续使用中文词性格式')

  await page.locator('.main-nav').getByRole('button', { name: '单词闪卡', exact: true }).click()
  const beforeRandom = await page.locator('.word-front > strong').textContent()
  await page.keyboard.press('Alt+Space')
  check(beforeRandom !== await page.locator('.word-front > strong').textContent(), 'Alt+Space 随机单词快捷键仍可用')
  await page.locator('.word-card').click()
  await page.getByRole('button', { name: '已经掌握' }).click()
  check(Object.values((await readProgress(page)).vocabRatings).includes('known'), '单词掌握状态实际保存到云端')
  await page.getByRole('button', { name: '编辑个人信息' }).click()
  await page.getByLabel('喜欢的 K-pop 明星').fill('BTS')
  await page.getByLabel('喜欢的 K-drama').fill('请回答 1988')
  await page.getByLabel('爱吃的东西').fill('泡菜汤')
  await page.getByRole('button', { name: '保存个人信息' }).click()
  await page.locator('.profile-dialog').waitFor({ state: 'hidden' })
  check((await readAccount(page)).favoriteKpop === 'BTS', '个人资料通过服务端保存')
  await page.reload()
  await page.locator('.side-profile').waitFor({ timeout: 30000 })
  const refreshedProfileCard = await page.locator('.side-profile').textContent()
  check(refreshedProfileCard.includes('登录时间') && !refreshedProfileCard.includes('BTS') && !refreshedProfileCard.includes('泡菜汤'), '刷新后小卡仅显示登录时间，不展开兴趣资料')
  await page.getByRole('button', { name: '编辑个人信息' }).click()
  check(await page.getByLabel('喜欢的 K-pop 明星').inputValue() === 'BTS' && await page.getByLabel('爱吃的东西').inputValue() === '泡菜汤', '刷新后完整云端个人资料仍可从编辑页读取')
  await page.keyboard.press('Escape')
  check((await readProgress(page)).grammarDone.includes('g20'), '刷新后云端语法进度仍在')

  await page.locator('.main-nav').getByRole('button', { name: '实际应用', exact: true }).click()
  await page.getByRole('tab', { name: 'K-drama', exact: true }).click()
  check(await page.locator('.expression-card').count() === 28, '28 条 K-drama 表达保持完整')
  await page.locator('.main-nav').getByRole('button', { name: '四十音与拼读', exact: true }).click()
  await page.getByRole('tab', { name: /完整拼读大表/ }).click()
  check(await page.locator('.syllable-table tbody td button').count() === 399, '399 格韩文拼读表保持完整')
  await page.locator('.main-nav').getByRole('button', { name: '专属资料包', exact: true }).click()
  check(await page.locator('.reader-table tbody tr').count() === 80, '80 条资料包在线词汇保持完整')

  const today = new Date().toLocaleDateString('en-CA')
  const progressBeforeCalendar = await readProgress(page)
  await api(page, '/api/me/progress', 'PUT', { progress: { ...progressBeforeCalendar, studyHistory: { ...progressBeforeCalendar.studyHistory, [today]: 2700 }, studySeconds: 2700, studyDate: today } })
  await page.goto(`${base}/#calendar`)
  await page.reload()
  await page.locator('.calendar-page .study-calendar').waitFor({ timeout: 30000 })
  check((await page.locator('.calendar-page .calendar-heading').textContent()).includes('45 分钟'), '学习日历从云端历史记录显示 45 分钟')

  const second = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const pageB = await second.newPage()
  watch(pageB)
  await pageB.goto(base)
  await register(pageB, usernameB, passwordB, '김하늘')
  const accountB = await readAccount(pageB)
  const progressB = await readProgress(pageB)
  check(accountB.id !== accountA.id && accountB.koreanName === '김하늘', '同一浏览器可注册第二个独立账户')
  check(!progressB.grammarDone.includes('g20') && Object.keys(progressB.vocabRatings).length === 0, '用户 B 看不到用户 A 的学习进度')
  await pageB.getByRole('button', { name: '退出登录', exact: true }).click()
  await pageB.getByRole('button', { name: '确认退出', exact: true }).click()
  await pageB.getByRole('heading', { name: '登录韩语自习室' }).waitFor()
  await pageB.locator('.auth-form input').nth(0).fill(usernameB)
  await pageB.locator('.auth-form input').nth(1).fill(passwordB)
  await pageB.getByRole('button', { name: '进入学习网络' }).click()
  await pageB.locator('.home-network').waitFor({ timeout: 30000 })
  check((await readAccount(pageB)).username === usernameB, '退出后可重新登录独立云端账户')
  await second.close()

  await page.goto(`${base}/#admin`)
  await page.getByRole('heading', { name: '管理员登录', exact: true }).waitFor()
  check(await page.locator('.main-nav').count() === 0 && await page.getByRole('button', { name: '进入管理后台' }).isVisible(), '管理员入口使用独立登录页而非普通用户页面')
  check(await page.getByRole('link', { name: '首次使用？通过所有者身份初始化' }).getAttribute('href') === `${apiBase}/api/admin/bootstrap`, '管理员初始化链接指向真实所有者入口')
  await page.setViewportSize({ width: 375, height: 812 })
  check(await noOverflow(page), '管理员登录页 375px 无横向溢出')
  await screenshot(page, 'cloud-admin-login-mobile')
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.getByRole('button', { name: '返回学习者登录' }).click()
  await page.locator('.home-network').waitFor({ timeout: 30000 })

  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto(`${base}/#dashboard`)
  await page.locator('.home-network').waitFor({ timeout: 30000 })
  check(await noOverflow(page), '学习首页 375px 无横向溢出')
  await screenshot(page, 'cloud-home-mobile')
  for (const route of ['grammar', 'hangul', 'vocabulary', 'dialogue', 'resources', 'calendar', 'dramas', 'travel']) {
    await page.goto(`${base}/#${route}`)
    await page.locator('h1').first().waitFor({ timeout: 30000 })
    check(await noOverflow(page), `${route} 云端账户版窄屏无横向溢出`)
  }
  await page.goto(`${base}/#grammar`)
  await page.getByRole('button', { name: '打开导航', exact: true }).click()
  check(await page.locator('.sidebar.mobile-open').isVisible() && await page.locator('.sidebar.mobile-open .study-calendar').isVisible(), '窄屏导航与学习日历可打开')
  check(await page.locator('.main-nav').getByRole('button', { name: /管理后台/ }).count() === 0, '普通用户导航不显示本地管理后台')
  check(errors.length === 0, `浏览器控制台无错误${errors.length ? `：${errors.join(' | ')}` : ''}`)
  await context.close()
} finally {
  if (browser) await browser.close()
  await new Promise((resolve) => server.close(resolve))
}
if (failures.length) {
  console.error(`\n${failures.length} checks failed:\n${failures.join('\n')}`)
  process.exit(1)
}
console.log('\nAll cloud UI verification checks passed.')
