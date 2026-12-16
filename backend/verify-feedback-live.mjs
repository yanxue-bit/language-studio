import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const base = 'https://bfszydxfpbu6w.kimi.site'
const origin = 'http://localhost:7100'
const username = `feedback_live_${Date.now().toString(36)}`
const password = `Test!${crypto.randomBytes(12).toString('hex')}`
const checks = []
const createdAtValues = []
let token = ''
let registered = false

const check = (condition, name, status) => {
  checks.push({ name, passed: Boolean(condition), status })
  if (!condition) process.exitCode = 1
}
const call = async (route, { method = 'GET', body, auth = false, anonymousOrigin = false } = {}) => {
  const response = await fetch(`${base}${route}`, {
    method,
    headers: {
      Origin: origin,
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await response.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { /* Only status is needed for malformed responses. */ }
  return { response, data, anonymousOrigin }
}

try {
  const health = await call('/api/health')
  check(health.response.status === 200 && health.data?.database === 'up', '公开服务健康检查', health.response.status)

  const preflight = await fetch(`${base}/api/me/feedback`, { method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization,content-type' } })
  check(preflight.ok && preflight.headers.get('access-control-allow-origin') === origin, '本地预览来源 CORS 预检', preflight.status)

  const anonymousSubmit = await call('/api/me/feedback', { method: 'POST', body: { category: 'bug', message: 'anonymous' } })
  check(anonymousSubmit.response.status === 401, '匿名反馈提交被拒绝', anonymousSubmit.response.status)
  const anonymousAdmin = await call('/api/admin/feedback?status=pending&page=1&pageSize=100')
  check(anonymousAdmin.response.status === 401, '匿名管理员读取被拒绝', anonymousAdmin.response.status)

  const registration = await call('/api/auth/register', { method: 'POST', body: { username, password, koreanName: '왕서연', nameSource: 'manual', avatar: '🦊', favoriteKpop: '', favoriteDrama: '', favoriteFood: '' } })
  registered = registration.response.status === 201 && Boolean(registration.data?.token)
  check(registered, '一次性验收账户注册', registration.response.status)
  if (!registered) throw new Error('Live verification could not register its disposable account.')
  token = registration.data.token
  fs.writeFileSync(path.join(process.cwd(), 'feedback-live-test-user.json'), JSON.stringify({ username, purpose: 'feedback live verification cleanup only' }, null, 2))

  const forbidden = await call('/api/admin/feedback?status=pending&page=1&pageSize=100', { auth: true })
  check(forbidden.response.status === 403, '普通用户越权读取被拒绝', forbidden.response.status)

  for (const [name, body] of [
    ['空白正文被拒绝', { category: 'bug', message: '   ' }],
    ['非法分类被拒绝', { category: 'other', message: 'invalid category' }],
    ['超长正文被拒绝', { category: 'bug', message: 'x'.repeat(2001) }],
  ]) {
    const result = await call('/api/me/feedback', { method: 'POST', body, auth: true })
    check(result.response.status === 400, name, result.response.status)
  }

  for (const category of ['info_error', 'usability', 'bug']) {
    const result = await call('/api/me/feedback', { method: 'POST', body: { category, message: `  自动验收 ${category}  ` }, auth: true })
    const item = result.data?.feedback
    const valid = result.response.status === 201 && item?.category === category && item?.status === 'pending' && item?.message === `自动验收 ${category}` && !Number.isNaN(Date.parse(item?.createdAt))
    check(valid && result.response.headers.get('access-control-allow-origin') === origin, `${category} 真实提交与服务端时间`, result.response.status)
    if (item?.createdAt) createdAtValues.push(item.createdAt)
  }
} finally {
  if (token) {
    try { await call('/api/auth/logout', { method: 'POST', auth: true }) } catch { /* Cleanup is handled separately if the network fails. */ }
  }
  const report = { verifiedAt: new Date().toISOString(), backendUrl: base, checks, createdAtValues, credentialsIncluded: false, feedbackMessagesIncluded: false }
  fs.writeFileSync(path.join(process.cwd(), 'last-feedback-live-verification.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
}
