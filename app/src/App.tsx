import { useCallback, useEffect, useRef, useState } from 'react'
import { AudioLines, BookOpenText, Brain, Check, ChevronDown, Clapperboard, Clock3, Cloud, CloudOff, Eye, EyeOff, FolderDown, Keyboard, Languages, LogOut, Map, MapPinned, Menu, MessagesSquare, PackageOpen, RotateCcw, Settings2, Shapes, ShieldCheck, Sparkles, X } from 'lucide-react'
import './App.css'
import HomeNetwork from '@/sections/HomeNetwork'
import AuthGate from '@/sections/AuthGate'
import AdminPanel from '@/sections/AdminPanel'
import HangulTrainer from '@/sections/HangulTrainer'
import GrammarMap from '@/sections/GrammarMap'
import VocabularyTrainer from '@/sections/VocabularyTrainer'
import Applications from '@/sections/Applications'
import TopikPractice from '@/sections/TopikPractice'
import TypingPractice from '@/sections/TypingPractice'
import DialogueSimulator from '@/sections/DialogueSimulator'
import ResourceLibrary from '@/sections/ResourceLibrary'
import CalendarPage from '@/sections/CalendarPage'
import DramaRecommendations from '@/sections/DramaRecommendations'
import TravelGuide from '@/sections/TravelGuide'
import StudyCalendar from '@/components/StudyCalendar'
import ProfileDialog from '@/components/ProfileDialog'
import LogoutConfirmDialog from '@/components/LogoutConfirmDialog'
import UserSupportWidget from '@/components/UserSupportWidget'
import { createLearnerProfile, type LearnerProfile } from '@/lib/profile'
import { TranslationProvider } from '@/components/Translation'
import ThemeToggle, { type ThemeMode } from '@/components/ThemeToggle'
import { stopSpeaking } from '@/lib/speech'
import { ApiError, clearUserToken, getCurrentUser, getStudyProgress, getUserToken, logoutUser, recordStudyActivity, saveStudyProgress, sendHeartbeat, updateProfile, type UserAccount } from '@/lib/auth'
import { getGoal } from '@/data/goals'
import type { PageId, StudyProgress, TranslationLanguage } from '@/types/study'

const today = () => new Date().toLocaleDateString('en-CA')
const createInitialProgress = (): StudyProgress => ({
  startDate: new Date().toISOString(), studyDate: today(), studySeconds: 0, studyHistory: {}, dailyGoal: 20,
  goal: 'conversation', translationLanguage: 'zh', showTranslations: false, jamoRatings: {}, vocabRatings: {},
  grammarDone: [], dialogueDone: [], topikAnswers: {},
})

const navGroups: { label: string; items: { id: PageId; label: string; icon: typeof Brain }[] }[] = [
  { label: '知识输入', items: [
    { id: 'hangul', label: '四十音与拼读', icon: Shapes },
    { id: 'grammar', label: '语法体系地图', icon: Map },
    { id: 'vocabulary', label: '单词闪卡', icon: Brain },
    { id: 'applications', label: '实际应用', icon: Sparkles },
  ] },
  { label: '输出与检测', items: [
    { id: 'topik', label: 'TOPIK 练习', icon: BookOpenText },
    { id: 'typing', label: '韩文打字', icon: Keyboard },
    { id: 'dialogue', label: '对话模拟', icon: MessagesSquare },
  ] },
  { label: '有意思的拓展', items: [
    { id: 'dramas', label: '韩剧推荐', icon: Clapperboard },
    { id: 'travel', label: '旅行推荐', icon: MapPinned },
  ] },
  { label: '我的内容', items: [{ id: 'resources', label: '专属资料包', icon: PackageOpen }] },
]

const pageIds = [...navGroups.flatMap((group) => group.items.map((item) => item.id)), 'calendar'] as PageId[]
const pageTitles = { ...Object.fromEntries(navGroups.flatMap((group) => group.items.map((item) => [item.id, item.label]))), dashboard: '学习网络', calendar: '我的学习日历' } as Record<PageId, string>

function readLegacy<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) as T : null
  } catch { return null }
}

function mergeLegacyProgress(server: StudyProgress, local: StudyProgress) {
  const history = { ...local.studyHistory }
  for (const [date, seconds] of Object.entries(server.studyHistory ?? {})) history[date] = Math.max(history[date] ?? 0, seconds)
  return {
    ...server,
    startDate: new Date(local.startDate).getTime() < new Date(server.startDate).getTime() ? local.startDate : server.startDate,
    studySeconds: Math.max(server.studySeconds ?? 0, local.studySeconds ?? 0),
    studyHistory: history,
    jamoRatings: { ...local.jamoRatings, ...server.jamoRatings },
    vocabRatings: { ...local.vocabRatings, ...server.vocabRatings },
    grammarDone: [...new Set([...local.grammarDone, ...server.grammarDone])],
    dialogueDone: [...new Set([...local.dialogueDone, ...server.dialogueDone])],
    topikAnswers: { ...local.topikAnswers, ...server.topikAnswers },
  }
}

const profileFromAccount = (account: UserAccount): LearnerProfile => ({
  avatar: account.avatar, koreanName: account.koreanName, favoriteKpop: account.favoriteKpop,
  favoriteDrama: account.favoriteDrama, favoriteFood: account.favoriteFood,
})

async function migrateLegacyData(account: UserAccount, serverProgress: StudyProgress, isNewAccount: boolean) {
  const legacyAccount = readLegacy<{ username: string }>('hangeul-local-account')
  const legacyProgress = readLegacy<StudyProgress>('hangeul-study-progress')
  const legacyProfile = readLegacy<LearnerProfile>('hangeul-learner-profile')
  const marker = `hangeul-cloud-migrated:${account.id}`
  let alreadyMigrated = false
  try { alreadyMigrated = Boolean(window.localStorage.getItem(marker)) } catch { /* Ignore unavailable storage. */ }
  const matchesLegacyOwner = isNewAccount || Boolean(legacyAccount && legacyAccount.username.toLowerCase() === account.username.toLowerCase())
  let nextAccount = account
  let nextProgress = serverProgress

  if (matchesLegacyOwner && !alreadyMigrated) {
    if (legacyProgress) {
      const merged = mergeLegacyProgress(serverProgress, legacyProgress)
      if (JSON.stringify(merged) !== JSON.stringify(serverProgress)) nextProgress = (await saveStudyProgress(merged)).progress
    }
    if (legacyProfile) {
      const hasMissingProfile = !account.favoriteKpop || !account.favoriteDrama || !account.favoriteFood
      if (hasMissingProfile || account.avatar !== legacyProfile.avatar) {
        nextAccount = (await updateProfile({
          koreanName: account.koreanName,
          avatar: legacyProfile.avatar || account.avatar,
          favoriteKpop: account.favoriteKpop || legacyProfile.favoriteKpop,
          favoriteDrama: account.favoriteDrama || legacyProfile.favoriteDrama,
          favoriteFood: account.favoriteFood || legacyProfile.favoriteFood,
        })).user
      }
    }
    try {
      window.localStorage.setItem(marker, new Date().toISOString())
      window.localStorage.removeItem('hangeul-local-account')
      window.localStorage.removeItem('hangeul-study-progress')
      window.localStorage.removeItem('hangeul-learner-profile')
      window.sessionStorage.removeItem('hangeul-active-user')
    } catch { /* The cloud copy is already authoritative. */ }
  }
  return { account: nextAccount, progress: nextProgress }
}

export default function App() {
  const hashPage = window.location.hash.replace('#', '') as PageId
  const [page, setPage] = useState<PageId>(pageIds.includes(hashPage) ? hashPage : 'dashboard')
  const [adminMode, setAdminMode] = useState(() => window.location.hash === '#admin')
  const [account, setAccount] = useState<UserAccount | null>(null)
  const [loginAt, setLoginAt] = useState<string | null>(null)
  const [authStatus, setAuthStatus] = useState<'checking' | 'guest' | 'ready' | 'error'>(() => getUserToken() ? 'checking' : 'guest')
  const [authAttempt, setAuthAttempt] = useState(0)
  const [serviceError, setServiceError] = useState('')
  const [progress, setProgress] = useState<StudyProgress>(createInitialProgress)
  const [profile, setProfile] = useState<LearnerProfile>(() => createLearnerProfile('학습자'))
  const [hydrated, setHydrated] = useState(false)
  const [syncAttempt, setSyncAttempt] = useState(0)
  const [syncError, setSyncError] = useState('')
  const [cloudState, setCloudState] = useState<'saved' | 'saving' | 'error'>('saved')
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try { return window.localStorage.getItem('hangeul-theme') === 'dark' ? 'dark' : 'light' } catch { return 'light' }
  })
  const [mobileOpen, setMobileOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [resetConfirm, setResetConfirm] = useState(false)
  const [logoutConfirm, setLogoutConfirm] = useState(false)
  const [logoutBusy, setLogoutBusy] = useState(false)
  const previousProgress = useRef<StudyProgress | null>(null)
  const lastSyncedProgress = useRef('')
  const isHome = page === 'dashboard'
  const goal = getGoal(progress.goal)

  const handleSyncFailure = useCallback((reason: unknown) => {
    if (reason instanceof ApiError && reason.status === 401) {
      clearUserToken()
      setHydrated(false)
      setAccount(null)
      setAuthStatus('guest')
      setServiceError('登录会话已失效，请重新登录。')
      return
    }
    setCloudState('error')
    setSyncError(reason instanceof Error ? reason.message : '云端同步失败，请重试。')
  }, [])

  const hydrateSession = useCallback(async (user: UserAccount, isNewAccount: boolean) => {
    const serverProgress = (await getStudyProgress()).progress
    const migrated = await migrateLegacyData(user, serverProgress, isNewAccount)
    const normalizedProgress = migrated.progress.studyDate === today() ? migrated.progress : { ...migrated.progress, studyDate: today(), studySeconds: 0 }
    previousProgress.current = normalizedProgress
    lastSyncedProgress.current = JSON.stringify(migrated.progress)
    setAccount(migrated.account)
    setLoginAt(new Date().toISOString())
    setProfile(profileFromAccount(migrated.account))
    setProgress(normalizedProgress)
    setHydrated(true)
    setCloudState('saved')
    setSyncError('')
    setServiceError('')
    setAuthStatus('ready')
  }, [])

  useEffect(() => {
    if (adminMode || !getUserToken()) return
    getCurrentUser().then(({ user }) => hydrateSession(user, false)).catch((reason: unknown) => {
      if (reason instanceof ApiError && reason.status === 401) {
        clearUserToken()
        setAuthStatus('guest')
      } else {
        setServiceError(reason instanceof Error ? reason.message : '学习服务暂时不可用。')
        setAuthStatus('error')
      }
    })
  }, [adminMode, authAttempt, hydrateSession])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#000000' : '#f4eedf')
    try { window.localStorage.setItem('hangeul-theme', theme) } catch { /* The selected theme still applies for this session. */ }
  }, [theme])

  useEffect(() => {
    if (authStatus !== 'ready') return
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        const date = today()
        setProgress((old) => {
          const history = { ...(old.studyHistory ?? {}) }
          history[date] = (history[date] ?? 0) + 30
          return { ...old, studyDate: date, studySeconds: (old.studyDate === date ? old.studySeconds : 0) + 30, studyHistory: history }
        })
      }
    }, 30000)
    return () => window.clearInterval(timer)
  }, [authStatus])

  useEffect(() => {
    if (authStatus !== 'ready' || !hydrated) return
    const snapshot = JSON.stringify(progress)
    if (snapshot === lastSyncedProgress.current) return
    const timer = window.setTimeout(() => {
      setCloudState('saving')
      saveStudyProgress(progress).then(({ progress: saved }) => {
        lastSyncedProgress.current = JSON.stringify(saved)
        setCloudState('saved')
        setSyncError('')
      }).catch(handleSyncFailure)
    }, 650)
    return () => window.clearTimeout(timer)
  }, [progress, authStatus, hydrated, syncAttempt, handleSyncFailure])

  useEffect(() => {
    if (authStatus !== 'ready') return
    const beat = () => sendHeartbeat(page, today()).then(({ lastSeenAt }) => {
      setAccount((old) => old ? { ...old, lastSeenAt, lastPage: page } : old)
    }).catch(handleSyncFailure)
    void beat()
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void beat() }, 30000)
    return () => window.clearInterval(timer)
  }, [authStatus, page, handleSyncFailure])

  useEffect(() => {
    const previous = previousProgress.current
    previousProgress.current = progress
    if (authStatus !== 'ready' || !previous || previous === progress) return
    let activity: { type: string; summary: string } | null = null
    if (JSON.stringify(previous.vocabRatings) !== JSON.stringify(progress.vocabRatings)) activity = { type: 'vocabulary_rating', summary: `更新单词掌握进度，共标记 ${Object.keys(progress.vocabRatings).length} 个单词` }
    else if (JSON.stringify(previous.jamoRatings) !== JSON.stringify(progress.jamoRatings)) activity = { type: 'hangul_rating', summary: `更新四十音掌握进度，共标记 ${Object.keys(progress.jamoRatings).length} 个字母` }
    else if (previous.grammarDone !== progress.grammarDone) activity = { type: 'grammar_completed', summary: `更新语法完成进度，共完成 ${progress.grammarDone.length} 个节点` }
    else if (previous.dialogueDone !== progress.dialogueDone) activity = { type: 'dialogue_completed', summary: `更新对话练习进度，共完成 ${progress.dialogueDone.length} 组对话` }
    else if (JSON.stringify(previous.topikAnswers) !== JSON.stringify(progress.topikAnswers)) activity = { type: 'topik_answered', summary: `更新 TOPIK 答题进度，共作答 ${Object.keys(progress.topikAnswers).length} 题` }
    if (activity) recordStudyActivity(activity.type, page, activity.summary).catch(handleSyncFailure)
  }, [progress, authStatus, page, handleSyncFailure])

  useEffect(() => {
    const close = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSettingsOpen(false)
        setMobileOpen(false)
        setProfileOpen(false)
      }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])

  useEffect(() => {
    const syncHash = () => {
      const target = window.location.hash.replace('#', '') as PageId
      setAdminMode(window.location.hash === '#admin')
      if (window.location.hash === '#admin') return
      if (target === 'dashboard' || pageIds.includes(target)) {
        stopSpeaking()
        setPage(target)
        setMobileOpen(false)
      }
    }
    window.addEventListener('hashchange', syncHash)
    return () => window.removeEventListener('hashchange', syncHash)
  }, [])

  const navigate = (target: PageId) => {
    stopSpeaking()
    setPage(target)
    window.location.hash = target
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const authenticatedAccount = async (nextAccount: UserAccount, isNewAccount: boolean) => {
    try {
      await hydrateSession(nextAccount, isNewAccount)
      navigate('dashboard')
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) clearUserToken()
      setServiceError(reason instanceof Error ? reason.message : '账户已登录，但学习进度加载失败。')
      setAuthStatus('error')
    }
  }

  const saveProfile = async (nextProfile: LearnerProfile) => {
    const { user } = await updateProfile(nextProfile)
    setAccount(user)
    setProfile(profileFromAccount(user))
    setProfileOpen(false)
  }

  const logout = async () => {
    setLogoutBusy(true)
    try { await logoutUser() } catch { /* Local logout still completes when the network is unavailable. */ }
    setHydrated(false)
    setAccount(null)
    setAuthStatus('guest')
    setSettingsOpen(false)
    setLogoutConfirm(false)
    setLogoutBusy(false)
    previousProgress.current = null
    navigate('dashboard')
  }

  const resetProgress = () => {
    setProgress({ ...createInitialProgress(), dailyGoal: progress.dailyGoal, goal: progress.goal, translationLanguage: progress.translationLanguage, showTranslations: progress.showTranslations })
    setResetConfirm(false)
    setSettingsOpen(false)
    navigate('dashboard')
  }

  const setLanguage = (translationLanguage: TranslationLanguage) => setProgress((old) => ({ ...old, translationLanguage }))
  const setTranslationsVisible = (showTranslations: boolean) => setProgress((old) => ({ ...old, showTranslations }))
  const minutes = Math.floor(progress.studySeconds / 60)
  const currentDate = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())
  const loginTime = loginAt ? new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(loginAt)) : ''
  const themeToggle = () => setTheme((current) => current === 'light' ? 'dark' : 'light')

  if (adminMode) return <AdminPanel theme={theme} onThemeToggle={themeToggle} onExit={() => { window.location.hash = 'dashboard' }} />
  if (authStatus === 'checking') return <main className="service-state"><span className="brand-mark">한</span><h1>正在恢复你的学习空间…</h1><p>正在读取云端资料与学习进度。</p></main>
  if (authStatus === 'error') return <main className="service-state"><CloudOff size={38} /><h1>暂时无法打开学习空间</h1><p>{serviceError}</p><div><button className="primary-button" onClick={() => setAuthAttempt((value) => value + 1)}>重新连接</button><button className="soft-button" onClick={() => { clearUserToken(); setAuthStatus('guest') }}>返回登录</button></div></main>
  if (!account || authStatus !== 'ready') return <AuthGate onAuthenticated={authenticatedAccount} theme={theme} onThemeToggle={themeToggle} />

  return (
    <TranslationProvider language={progress.translationLanguage} visible={progress.showTranslations} setVisible={setTranslationsVisible}>
      <div className={isHome ? 'app-shell focus-mode' : 'app-shell'}>
        {mobileOpen && <button className="mobile-backdrop" aria-label="关闭导航" onClick={() => setMobileOpen(false)} />}
        <aside className={mobileOpen ? 'sidebar mobile-open' : 'sidebar'}>
          <button className="brand" onClick={() => navigate('dashboard')} aria-label="返回学习网络首页"><span className="brand-mark">한</span><span><strong>韩语自习室</strong><small>HANGEUL STUDIO</small></span></button>
          <button className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="关闭导航"><X size={20} /></button>
          <button className="side-profile" onClick={() => { setProfileOpen(true); setMobileOpen(false) }} aria-label="编辑个人信息">
            <span className="side-profile-avatar" aria-hidden="true">{profile.avatar}</span>
            <span className="side-profile-copy"><strong lang="ko">{profile.koreanName || account.koreanName}</strong><small>登录时间 {loginTime}</small></span>
          </button>
          <StudyCalendar history={progress.studyHistory ?? {}} onOpen={() => navigate('calendar')} />
          <nav className="main-nav" aria-label="学习功能导航">
            {navGroups.map((group) => <div className="nav-group" key={group.label}><span className="nav-label">{group.label}</span>{group.items.map(({ id, label, icon: Icon }) => <button key={id} className={page === id ? 'nav-item active' : 'nav-item'} onClick={() => navigate(id)} aria-current={page === id ? 'page' : undefined}><Icon size={18} /><span>{label}</span>{id === 'resources' && <FolderDown size={14} className="nav-trailing" />}</button>)}</div>)}
          </nav>
          <div className="sidebar-footer"><span className="local-dot" /><div><strong>{account.koreanName}님 · 已登录</strong><small>云端同步 · 独立账户</small></div></div>
        </aside>

        <div className="main-shell">
          <header className="topbar">
            <div className="topbar-left">{isHome ? <button className="topbar-home-brand" onClick={() => navigate('dashboard')}><span>한</span><strong>韩语自习室</strong></button> : <><button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="打开导航"><Menu size={21} /></button><button className="topbar-section-button" onClick={() => setMobileOpen(true)} aria-label={`打开导航，当前为${pageTitles[page]}`}><div><span className="topbar-page">{pageTitles[page]}</span><small>{currentDate}</small></div></button></>}</div>
            <div className="topbar-actions">
              <button className="daily-progress" onClick={() => navigate('calendar')} aria-label="查看今日学习进度"><Clock3 size={16} /><span>今日 {minutes} / {progress.dailyGoal} 分钟</span><div><i style={{ width: `${Math.min(100, (minutes / progress.dailyGoal) * 100)}%` }} /></div></button>
              <span className={`cloud-sync-state ${cloudState}`} title={syncError || '学习记录保存到云端'}>{cloudState === 'error' ? <CloudOff size={15} /> : <Cloud size={15} />}<span>{cloudState === 'saving' ? '同步中' : cloudState === 'error' ? '同步失败' : '已同步'}</span></span>
              <label className="language-select" title="翻译显示语言"><Languages size={16} /><select aria-label="翻译显示语言" value={progress.translationLanguage} onChange={(event) => setLanguage(event.target.value as TranslationLanguage)}><option value="zh">简体中文</option><option value="en">English</option></select></label>
              <ThemeToggle theme={theme} onToggle={themeToggle} />
              <button className={progress.showTranslations ? 'translation-toggle active' : 'translation-toggle'} onClick={() => setTranslationsVisible(!progress.showTranslations)} aria-pressed={progress.showTranslations} title="默认隐藏译文，可逐条或全部显示">{progress.showTranslations ? <Eye size={17} /> : <EyeOff size={17} />}<span>{progress.showTranslations ? '隐藏译文' : '显示译文'}</span></button>
              <button className="settings-button" onClick={() => setSettingsOpen(true)}><Settings2 size={17} /><span>学习设置</span><ChevronDown size={14} /></button>
              <button className="logout-button" type="button" aria-label="退出登录" title="退出登录" onClick={() => setLogoutConfirm(true)}><LogOut size={17} /><span>退出登录</span></button>
            </div>
          </header>

          <main className="main-content" id="main-content">
            {syncError && <div className="sync-error-banner" role="alert"><CloudOff size={17} /><span>{syncError} 当前页面的更改尚未确认保存，不会伪装成离线账户。</span><button className="soft-button" onClick={() => setSyncAttempt((value) => value + 1)}>重试同步</button></div>}
            {page === 'dashboard' && <HomeNetwork koreanName={account.koreanName} navigate={navigate} />}
            {page === 'calendar' && <CalendarPage history={progress.studyHistory ?? {}} />}
            {page === 'hangul' && <HangulTrainer progress={progress} setProgress={setProgress} />}
            {page === 'grammar' && <GrammarMap goal={goal} progress={progress} setProgress={setProgress} />}
            {page === 'vocabulary' && <VocabularyTrainer key={progress.goal} goal={goal} progress={progress} setProgress={setProgress} />}
            {page === 'applications' && <Applications key={progress.goal} goal={goal} />}
            {page === 'topik' && <TopikPractice progress={progress} setProgress={setProgress} />}
            {page === 'typing' && <TypingPractice />}
            {page === 'dialogue' && <DialogueSimulator progress={progress} setProgress={setProgress} />}
            {page === 'dramas' && <DramaRecommendations />}
            {page === 'travel' && <TravelGuide />}
            {page === 'resources' && <ResourceLibrary />}
          </main>
          {!isHome && <footer className="app-footer"><span>韩语自习室 · 自由学习，持续积累</span><span><AudioLines size={14} />朗读使用系统语音 · 学习记录云端同步</span></footer>}
        </div>

        {!isHome && <UserSupportWidget />}
        {profileOpen && <ProfileDialog profile={{ ...profile, koreanName: account.koreanName }} onSave={saveProfile} onClose={() => setProfileOpen(false)} />}
        {settingsOpen && <div className="dialog-backdrop" onClick={() => { setSettingsOpen(false); setResetConfirm(false) }}><section className="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={(event) => event.stopPropagation()}>
          <div className="dialog-heading"><div><span className="section-index">个性化</span><h2 id="settings-title">学习设置</h2></div><button className="icon-button" onClick={() => { setSettingsOpen(false); setResetConfirm(false) }} aria-label="关闭设置"><X size={20} /></button></div>
          <div className="goal-setting"><label>每日学习提示</label><p>用于学习日历和进度提示，不会限制任何功能。</p><div className="goal-options">{[15, 20, 30, 45, 60].map((value) => <button autoFocus={value === progress.dailyGoal} className={progress.dailyGoal === value ? 'active' : ''} key={value} onClick={() => setProgress((old) => ({ ...old, dailyGoal: value }))}>{progress.dailyGoal === value && <Check size={14} />}{value} 分钟</button>)}</div></div>
          <div className="storage-note"><strong>账户与学习记录保存在哪里？</strong><p>账户、个人资料、学习日历和知识进度均保存在服务端数据库，并同步到你的账户。四位备用码仅由独立管理员在后台查看。</p></div>
          <div className="settings-admin-row"><button className="soft-button" onClick={() => { setSettingsOpen(false); window.location.hash = 'admin' }}><ShieldCheck size={16} />管理员入口</button></div>
          <div className="reset-zone">{!resetConfirm ? <button className="danger-text-button" onClick={() => setResetConfirm(true)}><RotateCcw size={15} />重置全部学习记录</button> : <div className="reset-confirm"><p>确定清除所有学习进度吗？账户和个人资料会保留，此操作无法撤销。</p><div><button className="soft-button" onClick={() => setResetConfirm(false)}>取消</button><button className="danger-button" onClick={resetProgress}>确认重置</button></div></div>}</div>
        </section></div>}
        {logoutConfirm && <LogoutConfirmDialog busy={logoutBusy} onCancel={() => { if (!logoutBusy) setLogoutConfirm(false) }} onConfirm={() => { void logout() }} />}
      </div>
    </TranslationProvider>
  )
}
