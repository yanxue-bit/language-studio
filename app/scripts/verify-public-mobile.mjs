import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { chromium } from '@playwright/test'

const base = 'https://j3h72ay3valfk.ok.kimi.link'
const artifacts = path.join(process.cwd(), 'verification')
fs.mkdirSync(artifacts, { recursive: true })
const marker = Date.now().toString(36)
const username = `mobile_${marker}`
const password = `Mm!${crypto.randomBytes(12).toString('hex')}`
const koreanName = '왕서연'
fs.appendFileSync(path.join(artifacts, 'public-mobile-test-accounts.txt'), `${username}\n`, 'utf8')

const checks = []
const errors = []
const assetFailures = []
const check = (condition, message) => {
  checks.push({ ok: Boolean(condition), message })
  console.log(`${condition ? 'PASS' : 'FAIL'} ${message}`)
}
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
const screenshot = (page, name) => page.screenshot({ path: path.join(artifacts, `${name}.png`), fullPage: true })

let browser
try {
  browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
  })
  const page = await context.newPage()
  page.setDefaultTimeout(30000)
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', (response) => {
    if (response.url().startsWith(base) && response.status() >= 400) assetFailures.push(`${response.status()} ${response.url()}`)
  })

  await page.goto(base, { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear() })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.getByRole('heading', { name: '登录韩语自习室' }).waitFor()
  check(await noOverflow(page), '公开登录页在 375px 手机视口无横向溢出')
  await screenshot(page, 'public-mobile-login')

  await page.getByRole('button', { name: '注册新账户', exact: true }).click()
  await page.locator('.auth-form input').nth(0).fill(username)
  await page.locator('.auth-form input').nth(1).fill(password)
  await page.locator('.auth-form input').nth(2).fill(password)
  await page.getByRole('button', { name: '下一步：生成韩语名' }).click()
  await page.getByRole('tab', { name: '自己输入' }).click()
  await page.getByPlaceholder('例如：왕서연').fill(koreanName)
  await page.getByRole('button', { name: '完成并进入学习网络' }).click()
  await page.locator('.home-network').waitFor()
  check((await page.locator('.home-network-center').textContent()).includes(koreanName), '公开手机页面通过真实后端注册并显示韩语名')
  check(await noOverflow(page), '登录后的首页在手机视口无横向溢出')
  await screenshot(page, 'public-mobile-home')

  await page.locator('.home-network-center').click()
  await page.locator('.calendar-page').waitFor()
  check(await noOverflow(page), '点击问候可进入手机日历页')
  await screenshot(page, 'public-mobile-calendar')

  await page.getByRole('button', { name: '打开导航', exact: true }).click()
  await page.locator('.main-nav').getByRole('button', { name: '单词闪卡', exact: true }).click()
  await page.locator('.word-card').waitFor()
  check(await noOverflow(page), '手机导航可进入单词闪卡且无横向溢出')
  const support = page.getByRole('button', { name: '帮助与反馈', exact: true })
  check(await support.isVisible(), '手机单词页显示帮助与反馈悬浮入口')
  await support.click()
  await page.getByRole('button', { name: /我要反馈/ }).click()
  check(await page.getByText('信息错误', { exact: true }).isVisible() && await page.getByText('使用不便', { exact: true }).isVisible() && await page.getByText('这有 BUG', { exact: true }).isVisible(), '手机反馈分类完整可见')
  await page.getByRole('button', { name: '关闭帮助与反馈', exact: true }).click()
  await screenshot(page, 'public-mobile-vocabulary')

  await page.getByRole('button', { name: '退出登录', exact: true }).click()
  await page.getByRole('dialog').waitFor()
  check(await page.getByRole('heading', { name: '确定退出登录吗？' }).isVisible(), '退出登录前显示确认缓冲')
  await page.getByRole('button', { name: '取消', exact: true }).click()
  check(await page.locator('.word-card').isVisible(), '取消退出后仍保留学习页面')
  await page.getByRole('button', { name: '退出登录', exact: true }).click()
  await page.getByRole('button', { name: '确认退出', exact: true }).click()
  await page.getByRole('heading', { name: '登录韩语自习室' }).waitFor()
  check(true, '确认退出后返回登录页')

  check(assetFailures.length === 0, `公开静态资源无 404 或加载失败${assetFailures.length ? `：${assetFailures.join(' | ')}` : ''}`)
  check(errors.length === 0, `手机浏览器控制台无错误${errors.length ? `：${errors.join(' | ')}` : ''}`)
  await context.close()
} finally {
  if (browser) await browser.close()
}

const result = { base, viewport: '375x812', checks, errors, assetFailures }
fs.writeFileSync(path.join(artifacts, 'public-mobile-results.json'), JSON.stringify(result, null, 2), 'utf8')
if (checks.some((item) => !item.ok)) process.exit(1)
console.log('\nAll public mobile verification checks passed.')
