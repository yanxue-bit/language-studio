import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const root = process.cwd()
const dist = path.join(root, 'dist')
const artifacts = path.join(root, 'verification')
fs.mkdirSync(artifacts, { recursive: true })
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' }
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
  const file = path.join(dist, pathname === '/' ? 'index.html' : pathname.replace(/^\//, ''))
  if (!file.startsWith(dist) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return }
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] ?? 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})
const now = new Date().toISOString()
const users = [
  { id: 'fixture-1', username: 'fixture_online', koreanName: '왕서연', nameSource: 'manual', avatar: '🦊', favoriteKpop: 'BTS', favoriteDrama: '请回答 1988', favoriteFood: '泡菜汤', createdAt: now, lastSeenAt: now, lastPage: 'grammar', online: true, recoveryCode: 'test', studySecondsToday: 2700, vocabKnown: 12, grammarDone: 5, topikAnswered: 3 },
  { id: 'fixture-2', username: 'fixture_offline', koreanName: '김하늘', nameSource: 'manual', avatar: '🐰', favoriteKpop: '', favoriteDrama: '', favoriteFood: '', createdAt: now, lastSeenAt: '2026-12-15T10:00:00.000Z', lastPage: 'vocabulary', online: false, recoveryCode: 'demo', studySecondsToday: 0, vocabKnown: 2, grammarDone: 1, topikAnswered: 0 },
]
const progress = { startDate: now, studyDate: '2026-12-15', studySeconds: 2700, studyHistory: { '2026-12-15': 2700 }, dailyGoal: 30, goal: 'conversation', translationLanguage: 'zh', showTranslations: false, jamoRatings: {}, vocabRatings: { '사과': 'known' }, grammarDone: ['g20'], dialogueDone: [], topikAnswers: { t01: 0 } }
const failures = []
const check = (condition, message) => { if (!condition) failures.push(message); console.log(`${condition ? 'PASS' : 'FAIL'} ${message}`) }
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const { port } = server.address()
let browser
try {
  browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => sessionStorage.setItem('hangeul-admin-token', 'ui-fixture-only'))
  await page.route('https://bfszydxfpbu6w.kimi.site/api/admin/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body), headers: { 'Access-Control-Allow-Origin': '*' } })
    if (url.pathname === '/api/admin/me') return json({ admin: { id: 'owner-fixture', username: 'owner_fixture' } })
    if (url.pathname === '/api/admin/overview') return json({ totalUsers: 2, onlineUsers: 1, activeToday: 2, lastUpdatedAt: now })
    if (url.pathname === '/api/admin/users') {
      const query = (url.searchParams.get('query') || '').toLowerCase()
      const status = url.searchParams.get('status') || 'all'
      const filtered = users.filter((user) => (!query || `${user.username} ${user.koreanName}`.toLowerCase().includes(query)) && (status === 'all' || (status === 'online') === user.online))
      return json({ users: filtered, pagination: { page: 1, pageSize: 50, total: filtered.length } })
    }
    if (url.pathname === '/api/admin/users/fixture-1') return json({ user: users[0], progress, activities: [
      { id: 'a1', userId: 'fixture-1', type: 'grammar_completed', page: 'grammar', summary: '完成语法节点：名词否定判断', createdAt: now },
      { id: 'a2', userId: 'fixture-1', type: 'vocabulary_rating', page: 'vocabulary', summary: '已掌握单词 사과', createdAt: now },
    ] })
    if (url.pathname === '/api/admin/users/fixture-1/recovery-code' && request.method() === 'POST') {
      users[0].recoveryCode = 'new4'
      users[0].online = false
      return json({ recoveryCode: 'new4' })
    }
    return json({ error: { code: 'NOT_FOUND', message: 'Not found' } }, 404)
  })
  await page.goto(`http://127.0.0.1:${port}/#admin`)
  await page.getByRole('heading', { name: '独立管理员后台' }).waitFor()
  check(await page.locator('.admin-metrics article').count() === 4 && (await page.locator('.admin-metrics').textContent()).includes('当前在线'), '后台总览完整渲染四项真实接口指标')
  check(await page.locator('.admin-table tbody tr').count() === 2 && (await page.locator('.admin-table').textContent()).includes('45 分钟'), '用户列表渲染在线状态与学习统计')
  await page.getByRole('button', { name: '显示 fixture_online 的备用码' }).click()
  check((await page.locator('.admin-code-cell').first().textContent()).includes('test'), '管理员可掩码切换查看四位备用码')
  await page.getByRole('button', { name: '查看 왕서연 的详细活动' }).click()
  await page.getByRole('heading', { name: '最近 2 条活动' }).waitFor()
  check((await page.locator('.activity-timeline').textContent()).includes('名词否定判断') && (await page.locator('.admin-detail-list').textContent()).includes('BTS'), '详情页显示个人资料、进度与活动')
  await page.screenshot({ path: path.join(artifacts, 'admin-dashboard-fixture.png'), fullPage: true })
  await page.getByRole('button', { name: '重新生成', exact: true }).click()
  await page.getByRole('button', { name: '确认重新生成' }).click()
  await page.getByText('备用码已重新生成，该用户的全部登录会话已撤销。').waitFor()
  check((await page.locator('.admin-code-cell').first().textContent()).includes('new4'), '备用码轮换操作与提示完整')
  await page.getByRole('button', { name: '关闭', exact: true }).click()
  await page.getByRole('tab', { name: '离线', exact: true }).click()
  await page.waitForTimeout(200)
  check(await page.locator('.admin-table tbody tr').count() === 2, '备用码轮换撤销会话后，离线筛选请求与列表更新正常')
  await page.getByRole('tab', { name: '全部用户', exact: true }).click()
  await page.getByLabel('搜索用户').fill('no-such-user')
  await page.getByRole('button', { name: '搜索', exact: true }).click()
  await page.getByText('没有符合当前条件的用户。').waitFor()
  check(await page.locator('.admin-table tbody tr').count() === 0, '用户搜索空状态正常')
  await page.setViewportSize({ width: 375, height: 812 })
  check(await noOverflow(page), '管理后台窄屏由表格区域滚动，页面无横向溢出')
  await page.screenshot({ path: path.join(artifacts, 'admin-dashboard-fixture-mobile.png'), fullPage: true })
  check(errors.length === 0, '管理后台 UI 无运行时错误')
} finally {
  if (browser) await browser.close()
  await new Promise((resolve) => server.close(resolve))
}
if (failures.length) { console.error(failures.join('\n')); process.exit(1) }
console.log('Admin UI fixture checks passed. These are interface checks, not live owner-login evidence.')
