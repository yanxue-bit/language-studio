import crypto from 'node:crypto'
import fs from 'node:fs'

const integration = JSON.parse(fs.readFileSync(new URL('./integration.json', import.meta.url), 'utf8'))
const base = integration.backendUrl.replace(/\/$/, '')
const failures = []
const checks = []
const check = (condition, message) => {
  checks.push({ message, passed: Boolean(condition) })
  if (!condition) failures.push(message)
  console.log(`${condition ? 'PASS' : 'FAIL'} ${message}`)
}

async function request(path, { method = 'GET', body, token, origin } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  if (origin) headers.Origin = origin
  const response = await fetch(`${base}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  const text = await response.text()
  let data = null
  if (text) {
    try { data = JSON.parse(text) } catch { data = text }
  }
  return { response, data }
}

const marker = `${Date.now().toString(36)}${crypto.randomBytes(2).toString('hex')}`
const usernameA = `verify_a_${marker}`
const usernameB = `verify_b_${marker}`
const passwordA = `Va!${crypto.randomBytes(8).toString('hex')}`
const passwordB = `Vb!${crypto.randomBytes(8).toString('hex')}`
const newPasswordA = `Vc!${crypto.randomBytes(8).toString('hex')}`
const today = new Date().toISOString().slice(0, 10)
let tokenA
let tokenB
let userA
let userB

try {
  const health = await request('/api/health', { origin: 'http://localhost:7100' })
  check(health.response.status === 200 && health.data?.status === 'ok' && health.data?.database === 'up', '线上健康检查与数据库正常')
  check(health.response.headers.get('access-control-allow-origin') === 'http://localhost:7100', '实际业务响应允许 localhost:7100')

  const preflight = await fetch(`${base}/api/auth/register`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:7100',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type,authorization',
    },
  })
  check(preflight.status === 204 && preflight.headers.get('access-control-allow-origin') === 'http://localhost:7100', '注册接口 OPTIONS 预检通过')

  const registerA = await request('/api/auth/register', {
    method: 'POST',
    origin: 'http://localhost:7100',
    body: { username: usernameA, password: passwordA, koreanName: '왕서연', nameSource: 'manual', avatar: '🦊', favoriteKpop: '', favoriteDrama: '', favoriteFood: '' },
  })
  tokenA = registerA.data?.token
  userA = registerA.data?.user
  check(registerA.response.status === 201 && tokenA && userA?.username === usernameA, '测试用户 A 注册成功')
  check(!('recoveryCode' in (userA ?? {})) && !('passwordHash' in (userA ?? {})), '注册响应不泄露备用码或密码哈希')

  const registerB = await request('/api/auth/register', {
    method: 'POST', body: { username: usernameB, password: passwordB, koreanName: '김하늘', nameSource: 'manual', avatar: '🐰' },
  })
  tokenB = registerB.data?.token
  userB = registerB.data?.user
  check(registerB.response.status === 201 && tokenB && userB?.id !== userA?.id, '测试用户 B 可独立注册')

  const duplicate = await request('/api/auth/register', {
    method: 'POST', body: { username: usernameA.toUpperCase(), password: passwordA, koreanName: '왕서연', nameSource: 'manual' },
  })
  check(duplicate.response.status === 409 && duplicate.data?.error?.code === 'USERNAME_EXISTS', '重复用户名返回 409')

  const wrongLogin = await request('/api/auth/login', { method: 'POST', body: { username: usernameA, password: passwordB } })
  check(wrongLogin.response.status === 401 && wrongLogin.data?.error?.code === 'INVALID_CREDENTIALS', '错误密码返回 401')

  const anonymous = await request('/api/me/progress')
  check(anonymous.response.status === 401, '无 token 不能读取学习进度')
  const forbidden = await request('/api/admin/overview', { token: tokenA })
  check(forbidden.response.status === 403, '普通用户 token 不能访问管理员总览')

  const profile = await request('/api/me/profile', {
    method: 'PATCH', token: tokenA,
    body: { koreanName: '왕서연', avatar: '🦊', favoriteKpop: 'BTS', favoriteDrama: '请回答 1988', favoriteFood: '泡菜汤' },
  })
  check(profile.response.status === 200 && profile.data?.user?.favoriteKpop === 'BTS', '用户 A 可更新自己的个人资料')

  const progressPayload = {
    startDate: new Date().toISOString(), studyDate: today, studySeconds: 120, studyHistory: { [today]: 120 },
    dailyGoal: 30, goal: 'conversation', translationLanguage: 'zh', showTranslations: false,
    jamoRatings: { 'ㄱ': 'known' }, vocabRatings: { '사과': 'known' }, grammarDone: ['g20'], dialogueDone: [], topikAnswers: { t01: 0 },
  }
  const saved = await request('/api/me/progress', { method: 'PUT', token: tokenA, body: { progress: progressPayload } })
  check(saved.response.status === 200 && saved.data?.progress?.vocabRatings?.['사과'] === 'known', '用户 A 可保存学习进度')
  const readA = await request('/api/me/progress', { token: tokenA })
  const readB = await request('/api/me/progress', { token: tokenB })
  check(readA.data?.progress?.studySeconds === 120 && readB.data?.progress?.studySeconds === 0 && !readB.data?.progress?.vocabRatings?.['사과'], '两个用户的学习进度互相隔离')

  const heartbeat = await request('/api/me/heartbeat', { method: 'POST', token: tokenA, body: { page: 'grammar', localDate: today } })
  check(heartbeat.response.status === 200 && heartbeat.data?.online === true && heartbeat.data?.lastSeenAt, '用户心跳上报成功')
  const activity = await request('/api/me/activity', { method: 'POST', token: tokenA, body: { type: 'vocabulary_rating', page: 'vocabulary', summary: '验收测试：已掌握单词 사과' } })
  check(activity.response.status === 201 && activity.data?.activity?.page === 'vocabulary', '学习活动上报成功')

  const adminUsername = process.env.ADMIN_USERNAME
  const adminPassword = process.env.ADMIN_PASSWORD
  if (adminUsername && adminPassword) {
    const adminLogin = await request('/api/admin/login', { method: 'POST', body: { username: adminUsername, password: adminPassword } })
    const adminToken = adminLogin.data?.token
    check(adminLogin.response.status === 200 && adminToken && adminLogin.data?.admin, '独立管理员登录成功')
    if (adminToken) {
      const overview = await request('/api/admin/overview', { token: adminToken })
      check(overview.response.status === 200 && overview.data?.totalUsers >= 2 && overview.data?.onlineUsers >= 1, '管理员可看到总用户数和在线用户')
      const list = await request(`/api/admin/users?query=${encodeURIComponent(usernameA)}&status=online&page=1&pageSize=50`, { token: adminToken })
      const listedA = list.data?.users?.find((user) => user.id === userA.id)
      check(list.response.status === 200 && listedA?.online === true && listedA?.lastPage === 'grammar' && /^[a-z0-9]{4}$/.test(listedA?.recoveryCode ?? ''), '管理员列表显示在线状态、页面和四位备用码')
      const detail = await request(`/api/admin/users/${userA.id}`, { token: adminToken })
      check(detail.response.status === 200 && detail.data?.progress?.vocabRatings?.['사과'] === 'known' && detail.data?.activities?.some((item) => item.summary?.includes('사과')), '管理员可查看学习进度和最近活动')
      const recoveryCode = detail.data?.user?.recoveryCode
      const recovered = await request('/api/auth/recover', { method: 'POST', body: { username: usernameA, recoveryCode, newPassword: newPasswordA } })
      check(recovered.response.status === 200 && recovered.data?.recoveryCodeRotated === true, '正确备用码可恢复密码并轮换备用码')
      const oldToken = await request('/api/auth/me', { token: tokenA })
      check(oldToken.response.status === 401, '恢复密码后旧用户会话失效')
      const wrongRecovery = await request('/api/auth/recover', { method: 'POST', body: { username: usernameA, recoveryCode, newPassword: newPasswordA } })
      check(wrongRecovery.response.status === 401, '旧备用码恢复返回 401')
      const newLogin = await request('/api/auth/login', { method: 'POST', body: { username: usernameA, password: newPasswordA } })
      check(newLogin.response.status === 200 && newLogin.data?.token, '新密码可重新登录')
      const regenerated = await request(`/api/admin/users/${userB.id}/recovery-code`, { method: 'POST', token: adminToken })
      check(regenerated.response.status === 200 && /^[a-z0-9]{4}$/.test(regenerated.data?.recoveryCode ?? ''), '管理员可重新生成用户备用码')
      const revokedB = await request('/api/auth/me', { token: tokenB })
      check(revokedB.response.status === 401, '重新生成备用码会撤销该用户会话')
      const logout = await request('/api/admin/logout', { method: 'POST', token: adminToken })
      check(logout.response.status === 204, '管理员可退出并撤销会话')
    }
  } else {
    console.log('SKIP 管理员链路：未从环境变量读取到管理员凭证；不会伪造该部分通过。')
  }
} catch (error) {
  failures.push(`验收脚本异常：${error instanceof Error ? error.message : String(error)}`)
  console.error(failures.at(-1))
}

const report = { base, checkedAt: new Date().toISOString(), checks, failures, adminChainExecuted: Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD) }
fs.writeFileSync(new URL('./last-api-verification.json', import.meta.url), JSON.stringify(report, null, 2))
if (failures.length) {
  console.error(`\n${failures.length} 项失败`)
  process.exit(1)
}
console.log(`\n${checks.length} 项已执行检查全部通过${report.adminChainExecuted ? '，含完整管理员链路' : '；管理员链路待执行'}。`)
