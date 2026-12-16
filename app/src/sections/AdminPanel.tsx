import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Activity, ArrowLeft, BookOpenCheck, Check, ChevronRight, Clock3, Copy, Eye, EyeOff, Inbox, KeyRound, LockKeyhole, LogOut, MessageSquareText, RefreshCw, Search, ShieldCheck, UserRound, UsersRound } from 'lucide-react'
import ThemeToggle, { type ThemeMode } from '@/components/ThemeToggle'
import LogoutConfirmDialog from '@/components/LogoutConfirmDialog'
import { PageHeader } from '@/components/common'
import { ADMIN_BOOTSTRAP_URL, ApiError, clearAdminToken, getAdminFeedback, getAdminOverview, getAdminToken, getAdminUserDetail, getAdminUsers, getCurrentAdmin, loginAdmin, logoutAdmin, regenerateRecoveryCode, type AdminAccount, type AdminFeedback, type AdminUser, type FeedbackCategory, type StudyActivity } from '@/lib/auth'
import type { StudyProgress } from '@/types/study'

interface Props {
  theme: ThemeMode
  onThemeToggle: () => void
  onExit: () => void
}

type Overview = { totalUsers: number; onlineUsers: number; activeToday: number; lastUpdatedAt: string }
type Detail = { user: AdminUser; progress: StudyProgress; activities: StudyActivity[] }

const pageNames: Record<string, string> = {
  dashboard: '学习网络', calendar: '学习日历', hangul: '四十音', grammar: '语法地图', vocabulary: '单词闪卡', applications: '实际应用', topik: 'TOPIK', typing: '韩文打字', dialogue: '对话模拟', dramas: '韩剧推荐', travel: '旅行推荐', resources: '资料包',
}
const categoryLabels: Record<FeedbackCategory, string> = { info_error: '信息错误', usability: '使用不便', bug: '这有 BUG' }
const formatDate = (value?: string) => value ? new Date(value).toLocaleString('zh-CN', { hour12: false }) : '暂无'
const formatDuration = (seconds: number) => seconds >= 3600 ? `${Math.floor(seconds / 3600)} 小时 ${Math.floor((seconds % 3600) / 60)} 分` : `${Math.floor(seconds / 60)} 分钟`

export default function AdminPanel({ theme, onThemeToggle, onExit }: Props) {
  const [status, setStatus] = useState<'checking' | 'login' | 'ready'>(() => getAdminToken() ? 'checking' : 'login')
  const [admin, setAdmin] = useState<AdminAccount | null>(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [section, setSection] = useState<'users' | 'feedback'>('users')
  const [overview, setOverview] = useState<Overview | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [feedback, setFeedback] = useState<AdminFeedback[]>([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'online' | 'offline'>('all')
  const [detail, setDetail] = useState<Detail | null>(null)
  const [revealed, setRevealed] = useState<Set<string>>(new Set())
  const [copied, setCopied] = useState('')
  const [confirmRotation, setConfirmRotation] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [logoutConfirm, setLogoutConfirm] = useState(false)
  const submittedQuery = useRef('')
  const currentFilter = useRef<'all' | 'online' | 'offline'>(filter)

  const handleFailure = useCallback((reason: unknown) => {
    if (reason instanceof ApiError && reason.status === 401) {
      clearAdminToken()
      setAdmin(null)
      setStatus('login')
      setError('管理员会话已过期，请重新登录。')
      return
    }
    setError(reason instanceof Error ? reason.message : '管理员数据加载失败，请重试。')
  }, [])

  const loadDashboard = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true)
    try {
      const [nextOverview, nextUsers, nextFeedback] = await Promise.all([getAdminOverview(), getAdminUsers(submittedQuery.current, currentFilter.current), getAdminFeedback()])
      setOverview(nextOverview)
      setUsers(nextUsers.users)
      setFeedback(nextFeedback.feedback)
      setError('')
      setDetail((old) => {
        if (!old) return old
        const refreshed = nextUsers.users.find((user) => user.id === old.user.id)
        return refreshed ? { ...old, user: refreshed } : old
      })
    } catch (reason) {
      handleFailure(reason)
    } finally {
      setRefreshing(false)
    }
  }, [handleFailure])

  useEffect(() => {
    if (status !== 'checking') return
    getCurrentAdmin().then(async ({ admin: current }) => {
      setAdmin(current)
      setStatus('ready')
    }).catch(handleFailure)
  }, [status, handleFailure])

  useEffect(() => {
    if (status !== 'ready') return
    void loadDashboard()
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void loadDashboard(true)
    }, 30000)
    return () => window.clearInterval(timer)
  }, [status, loadDashboard])

  const login = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await loginAdmin(username.trim(), password)
      setAdmin(result.admin)
      setPassword('')
      setStatus('ready')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '登录失败。')
    } finally {
      setBusy(false)
    }
  }

  const logout = async () => {
    setBusy(true)
    try { await logoutAdmin() } catch { /* The local token is still cleared. */ }
    setAdmin(null)
    setDetail(null)
    setLogoutConfirm(false)
    setStatus('login')
    setBusy(false)
  }

  const openDetail = async (id: string) => {
    setBusy(true)
    setError('')
    try {
      const nextDetail = await getAdminUserDetail(id)
      setDetail(nextDetail)
      setSection('users')
    } catch (reason) { handleFailure(reason) } finally { setBusy(false) }
  }

  const rotateCode = async (id: string) => {
    setBusy(true)
    setError('')
    try {
      const result = await regenerateRecoveryCode(id)
      setRevealed((old) => new Set(old).add(id))
      setUsers((old) => old.map((user) => user.id === id ? { ...user, recoveryCode: result.recoveryCode, online: false } : user))
      setDetail((old) => old?.user.id === id ? { ...old, user: { ...old.user, recoveryCode: result.recoveryCode, online: false } } : old)
      setConfirmRotation('')
      setNotice('备用码已重新生成，该用户的全部登录会话已撤销。')
    } catch (reason) { handleFailure(reason) } finally { setBusy(false) }
  }

  const copyCode = async (id: string, code: string) => {
    await navigator.clipboard.writeText(code)
    setCopied(id)
    window.setTimeout(() => setCopied(''), 1500)
  }

  if (status === 'checking') return <main className="service-state"><span className="brand-mark">한</span><h1>正在验证管理员会话…</h1></main>

  if (status === 'login') return (
    <main className="auth-shell admin-login-shell">
      <section className="auth-brand-panel">
        <div className="auth-brand"><span className="brand-mark">한</span><span><strong>韩语自习室</strong><small>OWNER CONSOLE</small></span></div>
        <div className="auth-brand-copy"><span className="page-eyebrow"><ShieldCheck size={14} />独立权限区域</span><h1>看见真实学习活动，<br />守住每个账户。</h1><p>管理员与普通学习者使用不同的账户、会话和权限，普通用户无法进入这里。</p></div>
        <div className="auth-local-note"><LockKeyhole size={20} /><span><strong>所有者专用</strong><small>四位备用码只在这里显示，不会出现在普通用户接口中。</small></span></div>
      </section>
      <section className="auth-form-panel">
        <div className="auth-theme-control"><ThemeToggle theme={theme} onToggle={onThemeToggle} /></div>
        <form className="auth-form" onSubmit={(event) => { void login(event) }}>
          <button className="text-button auth-back" type="button" onClick={onExit}><ArrowLeft size={15} />返回学习者登录</button>
          <span className="section-index">ADMIN SIGN IN</span><h2>管理员登录</h2><p>请输入首次初始化时设定的独立管理员凭证。</p>
          <label>管理员用户名<div className="auth-input"><UserRound size={18} /><input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required autoFocus /></div></label>
          <label>管理员密码<div className="auth-input"><LockKeyhole size={18} /><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></div></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="primary-button full-button" disabled={busy} type="submit">{busy ? '正在验证…' : '进入管理后台'}<ShieldCheck size={17} /></button>
          <a className="text-button auth-forgot" href={ADMIN_BOOTSTRAP_URL} target="_blank" rel="noreferrer">首次使用？通过所有者身份初始化</a>
        </form>
      </section>
    </main>
  )

  return (
    <div className="admin-shell">
      <header className="topbar admin-topbar">
        <div className="topbar-home-brand"><span>한</span><strong>韩语自习室 · 管理后台</strong></div>
        <div className="topbar-actions"><span className="admin-identity"><ShieldCheck size={15} />{admin?.username}</span><ThemeToggle theme={theme} onToggle={onThemeToggle} /><button className="soft-button" onClick={onExit}><ArrowLeft size={15} />学习端</button><button className="logout-button" type="button" aria-label="退出登录" onClick={() => setLogoutConfirm(true)} disabled={busy}><LogOut size={16} /><span>退出登录</span></button></div>
      </header>
      <main className="main-content admin-main" id="main-content">
        <PageHeader eyebrow="LIVE USER ACTIVITY" title="独立管理员后台" description="查看真实在线状态、学习进度与活动记录；在线状态由最近 75 秒内的心跳判定。" action={<button className="soft-button" onClick={() => { void loadDashboard() }} disabled={refreshing}><RefreshCw size={16} className={refreshing ? 'spin' : ''} />{refreshing ? '刷新中…' : '刷新数据'}</button>} />
        {error && <p className="auth-error" role="alert">{error}</p>}
        {notice && <p className="auth-notice" role="status">{notice}</p>}
        <nav className="admin-section-tabs" aria-label="管理员功能">
          <button className={section === 'users' ? 'active' : ''} type="button" aria-current={section === 'users' ? 'page' : undefined} onClick={() => setSection('users')}><UsersRound size={18} /><span><strong>与用户</strong><small>用户资料、学习状态与活动详情</small></span><ChevronRight size={16} /></button>
          <button className={section === 'feedback' ? 'active' : ''} type="button" aria-current={section === 'feedback' ? 'page' : undefined} onClick={() => setSection('feedback')}><MessageSquareText size={18} /><span><strong>反馈待处理</strong><small>按分类查看用户提交的问题</small></span><b>{feedback.length}</b></button>
        </nav>

        {section === 'users' && <>
        <section className="admin-metrics" aria-label="用户总览">
          <article><UsersRound size={21} /><span>总用户数</span><strong>{overview?.totalUsers ?? '—'}</strong></article>
          <article><Activity size={21} /><span>当前在线</span><strong>{overview?.onlineUsers ?? '—'}</strong></article>
          <article><Clock3 size={21} /><span>今日活跃</span><strong>{overview?.activeToday ?? '—'}</strong></article>
          <article><BookOpenCheck size={21} /><span>数据更新</span><strong className="metric-time">{formatDate(overview?.lastUpdatedAt)}</strong></article>
        </section>

        <section className="admin-card admin-users-card">
          <div className="admin-list-heading"><div><span className="section-index">USER DIRECTORY</span><h2>用户与学习状态</h2></div><form className="admin-search" onSubmit={(event) => { event.preventDefault(); submittedQuery.current = query.trim(); void loadDashboard() }}><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索用户名或韩语名" aria-label="搜索用户" /><button className="soft-button" type="submit">搜索</button></form></div>
          <div className="admin-filter-tabs" role="tablist" aria-label="在线状态筛选">{(['all', 'online', 'offline'] as const).map((value) => <button role="tab" aria-selected={filter === value} className={filter === value ? 'active' : ''} key={value} onClick={() => { currentFilter.current = value; setFilter(value); setDetail(null); void loadDashboard() }}>{value === 'all' ? '全部用户' : value === 'online' ? '在线' : '离线'}</button>)}</div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>用户</th><th>状态 / 最近页面</th><th>今日学习</th><th>单词 / 语法 / TOPIK</th><th>四位备用码</th><th>详情</th></tr></thead><tbody>
            {users.map((user) => <tr key={user.id}>
              <td><div className="admin-user-cell"><span>{user.avatar}</span><div><strong lang="ko">{user.koreanName}</strong><small>{user.username}</small></div></div></td>
              <td><span className={user.online ? 'online-badge' : 'online-badge offline'}><i />{user.online ? '在线' : '离线'}</span><small className="table-subline">{pageNames[user.lastPage] || user.lastPage} · {formatDate(user.lastSeenAt)}</small></td>
              <td>{formatDuration(user.studySecondsToday)}</td>
              <td>{user.vocabKnown} / {user.grammarDone} / {user.topikAnswered}</td>
              <td><div className="admin-code-cell"><code>{revealed.has(user.id) ? user.recoveryCode : '••••'}</code><button className="icon-button" onClick={() => setRevealed((old) => { const next = new Set(old); if (next.has(user.id)) next.delete(user.id); else next.add(user.id); return next })} aria-label={revealed.has(user.id) ? `隐藏 ${user.username} 的备用码` : `显示 ${user.username} 的备用码`}>{revealed.has(user.id) ? <EyeOff size={16} /> : <Eye size={16} />}</button>{revealed.has(user.id) && <button className="icon-button" onClick={() => { void copyCode(user.id, user.recoveryCode) }} aria-label={`复制 ${user.username} 的备用码`}>{copied === user.id ? <Check size={16} /> : <Copy size={16} />}</button>}</div></td>
              <td><button className="icon-button" onClick={() => { void openDetail(user.id) }} aria-label={`查看 ${user.koreanName} 的详细活动`}><ChevronRight size={18} /></button></td>
            </tr>)}
          </tbody></table>{users.length === 0 && <div className="admin-empty">没有符合当前条件的用户。</div>}</div>
        </section>

        {detail && <section className="admin-detail-grid">
          <article className="admin-card"><div className="admin-list-heading"><div><span className="section-index">LEARNER DETAIL</span><h2>{detail.user.avatar} {detail.user.koreanName}</h2></div><button className="soft-button" onClick={() => setDetail(null)}>关闭</button></div>
            <dl className="admin-detail-list"><div><dt>登录用户名</dt><dd>{detail.user.username}</dd></div><div><dt>当前状态</dt><dd>{detail.user.online ? '在线' : '离线'} · {pageNames[detail.user.lastPage] || detail.user.lastPage}</dd></div><div><dt>喜欢 K-pop</dt><dd>{detail.user.favoriteKpop || '未填写'}</dd></div><div><dt>喜欢韩剧</dt><dd>{detail.user.favoriteDrama || '未填写'}</dd></div><div><dt>爱吃</dt><dd>{detail.user.favoriteFood || '未填写'}</dd></div><div><dt>每日目标</dt><dd>{detail.progress.dailyGoal} 分钟</dd></div><div><dt>累计日历记录</dt><dd>{Object.keys(detail.progress.studyHistory).length} 天</dd></div></dl>
            <div className="recovery-admin-action"><div><KeyRound size={18} /><span><strong>重新生成四位备用码</strong><small>会立即撤销该用户的全部会话。</small></span></div>{confirmRotation === detail.user.id ? <div><button className="soft-button" onClick={() => setConfirmRotation('')}>取消</button><button className="danger-button" disabled={busy} onClick={() => { void rotateCode(detail.user.id) }}>确认重新生成</button></div> : <button className="soft-button" onClick={() => setConfirmRotation(detail.user.id)}>重新生成</button>}</div>
          </article>
          <article className="admin-card admin-activity-card"><span className="section-index">RECENT ACTIVITY</span><h2>最近 {detail.activities.length} 条活动</h2><div className="activity-timeline">{detail.activities.map((item) => <div key={item.id}><i /><span><strong>{item.summary || item.type}</strong><small>{pageNames[item.page] || item.page} · {formatDate(item.createdAt)}</small></span></div>)}{detail.activities.length === 0 && <p>暂无学习活动记录。</p>}</div></article>
        </section>}
        </>}

        {section === 'feedback' && <section className="admin-card admin-feedback-card">
          <div className="admin-list-heading"><div><span className="section-index">FEEDBACK INBOX</span><h2>反馈待处理</h2><p>按提交时间倒序排列；点击反馈用户可查看其资料与学习活动。</p></div><span className="admin-feedback-total">{feedback.length} 条待处理</span></div>
          {feedback.length > 0 ? <div className="admin-feedback-list">{feedback.map((item) => <article className="admin-feedback-item" key={item.id}>
            <header><span className={`feedback-category-badge ${item.category}`}>{categoryLabels[item.category]}</span><time dateTime={item.createdAt}><Clock3 size={14} />提交于 {formatDate(item.createdAt)}</time></header>
            <p className="admin-feedback-message">{item.message}</p>
            <footer><span className="feedback-pending-label"><Inbox size={14} />待处理</span><button className="feedback-user-link" type="button" onClick={() => { void openDetail(item.user.id) }} disabled={busy} aria-label={`查看反馈用户 ${item.user.koreanName} 的详细信息`}><span aria-hidden="true">{item.user.avatar}</span><span><strong lang="ko">{item.user.koreanName}</strong><small>{item.user.username}</small></span><ChevronRight size={17} /></button></footer>
          </article>)}</div> : <div className="admin-feedback-empty"><Inbox size={34} /><strong>暂时没有待处理反馈</strong><p>用户从学习页面提交的信息错误、使用不便和 BUG 会出现在这里。</p></div>}
        </section>}
      </main>
      {logoutConfirm && <LogoutConfirmDialog admin busy={busy} onCancel={() => { if (!busy) setLogoutConfirm(false) }} onConfirm={() => { void logout() }} />}
    </div>
  )
}
