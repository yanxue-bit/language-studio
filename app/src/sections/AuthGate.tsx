import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, KeyRound, Languages, LockKeyhole, RefreshCw, ShieldCheck, Sparkles, UserRound } from 'lucide-react'
import { ApiError, loginUser, recoverUser, registerUser, type UserAccount } from '@/lib/auth'
import { generateKoreanNameCandidates } from '@/lib/koreanName'
import { avatarChoices } from '@/lib/profile'
import ThemeToggle, { type ThemeMode } from '@/components/ThemeToggle'

interface Props {
  onAuthenticated: (account: UserAccount, isNewAccount: boolean) => Promise<void>
  theme: ThemeMode
  onThemeToggle: () => void
}

type Mode = 'login' | 'register' | 'recover'

const messageFor = (error: unknown) => error instanceof ApiError ? error.message : '操作没有完成，请稍后重试。'

export default function AuthGate({ onAuthenticated, theme, onThemeToggle }: Props) {
  const [mode, setMode] = useState<Mode>('login')
  const [step, setStep] = useState<'credentials' | 'name'>('credentials')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [nameMode, setNameMode] = useState<'pinyin' | 'manual'>('pinyin')
  const [pinyin, setPinyin] = useState('')
  const [manualName, setManualName] = useState('')
  const [candidates, setCandidates] = useState<string[]>([])
  const [selectedName, setSelectedName] = useState('')
  const [rollsLeft, setRollsLeft] = useState(3)
  const [recoveryCode, setRecoveryCode] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const switchMode = (next: Mode) => {
    setMode(next)
    setStep('credentials')
    setError('')
    setNotice('')
    setPassword('')
    setConfirm('')
    setRecoveryCode('')
  }

  const registerCredentials = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (username.trim().length < 2) return setError('用户名至少需要 2 个字符。')
    if (password.length < 6) return setError('密码至少需要 6 个字符。')
    if (password !== confirm) return setError('两次输入的密码不一致。')
    setStep('name')
  }

  const makeCandidates = () => {
    const result = generateKoreanNameCandidates(pinyin)
    if (!result.length) {
      setCandidates([])
      setSelectedName('')
      setError('暂时无法完整匹配这段拼音。请按“姓 + 名”输入完整拼音，例如 wang xiaoming，或改用手动输入。')
      return
    }
    setError('')
    setCandidates(result)
    setSelectedName(result[0])
  }

  const reroll = () => {
    if (rollsLeft <= 0) return
    setRollsLeft((value) => value - 1)
    makeCandidates()
  }

  const finishRegistration = async () => {
    const koreanName = nameMode === 'manual' ? manualName.trim() : selectedName
    if (!/^[가-힣]{2,8}$/.test(koreanName)) {
      setError('韩语名需为 2—8 个韩文音节，不能包含空格或罗马字母。')
      return
    }
    setBusy(true)
    setError('')
    try {
      const { user } = await registerUser({
        username: username.trim(), password, koreanName, nameSource: nameMode,
        pinyin: nameMode === 'pinyin' ? pinyin.trim() : undefined,
        avatar: avatarChoices[Math.floor(Math.random() * avatarChoices.length)],
      })
      await onAuthenticated(user, true)
    } catch (requestError) {
      setError(messageFor(requestError))
    } finally {
      setBusy(false)
    }
  }

  const login = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { user } = await loginUser(username.trim(), password)
      await onAuthenticated(user, false)
    } catch (requestError) {
      setError(messageFor(requestError))
    } finally {
      setBusy(false)
    }
  }

  const recover = async (event: FormEvent) => {
    event.preventDefault()
    if (password.length < 6) return setError('新密码至少需要 6 个字符。')
    setBusy(true)
    setError('')
    try {
      await recoverUser(username.trim(), recoveryCode.trim().toLowerCase(), password)
      clearUserAfterRecovery()
      switchMode('login')
      setNotice('密码已更新，旧登录会话已失效。请使用新密码登录。')
    } catch (requestError) {
      setError(messageFor(requestError))
    } finally {
      setBusy(false)
    }
  }

  const clearUserAfterRecovery = () => {
    setPassword('')
    setRecoveryCode('')
  }

  return (
    <main className="auth-shell">
      <section className="auth-brand-panel">
        <div className="auth-brand"><span className="brand-mark">한</span><span><strong>韩语自习室</strong><small>HANGEUL STUDIO</small></span></div>
        <div className="auth-brand-copy"><span className="page-eyebrow"><Sparkles size={14} />你的长期韩语学习空间</span><h1>从一个名字，<br />连接到整个韩语世界。</h1><p>四十音、语法、词汇与真实表达，都将围绕你的目标持续生长。</p></div>
        <div className="auth-local-note"><ShieldCheck size={20} /><span><strong>独立账户 · 云端同步</strong><small>密码经加盐哈希保存，学习记录可跨设备恢复。</small></span></div>
      </section>
      <section className="auth-form-panel">
        <div className="auth-theme-control"><ThemeToggle theme={theme} onToggle={onThemeToggle} /></div>
        {mode === 'login' && (
          <form className="auth-form" onSubmit={(event) => { void login(event) }}>
            <span className="section-index">欢迎回来</span><h2>登录韩语自习室</h2><p>使用你的独立账户，继续上次的学习进度。</p>
            <label>用户名<div className="auth-input"><UserRound size={18} /><input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required autoFocus /></div></label>
            <label>密码<div className="auth-input"><LockKeyhole size={18} /><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></div></label>
            {error && <p className="auth-error" role="alert">{error}</p>}{notice && <p className="auth-notice" role="status">{notice}</p>}
            <button className="primary-button full-button" disabled={busy} type="submit">{busy ? '正在验证…' : '进入学习网络'}<ArrowRight size={17} /></button>
            <div className="auth-secondary-actions"><button className="text-button" type="button" onClick={() => switchMode('recover')}><KeyRound size={15} />忘记密码？使用备用码</button><button className="text-button" type="button" onClick={() => switchMode('register')}>注册新账户</button></div>
          </form>
        )}

        {mode === 'register' && step === 'credentials' && (
          <form className="auth-form" onSubmit={registerCredentials}>
            <span className="section-index">创建账户 · 1 / 2</span><h2>创建学习账户</h2><p>每位学习者都有独立资料与进度，不限制同一浏览器的账户数量。</p>
            <label>设定用户名<div className="auth-input"><UserRound size={18} /><input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" minLength={2} maxLength={32} required autoFocus placeholder="2—32 个字符" /></div></label>
            <label>自主设定密码<div className="auth-input"><LockKeyhole size={18} /><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={6} required placeholder="至少 6 个字符" /></div></label>
            <label>再次确认密码<div className="auth-input"><Check size={18} /><input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="new-password" minLength={6} required /></div></label>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="primary-button full-button" type="submit">下一步：生成韩语名<ArrowRight size={17} /></button>
            <button className="text-button auth-forgot" type="button" onClick={() => switchMode('login')}>已有账户？返回登录</button>
          </form>
        )}

        {mode === 'register' && step === 'name' && (
          <div className="auth-form name-setup">
            <button className="text-button auth-back" onClick={() => setStep('credentials')}><ArrowLeft size={15} />返回账户设置</button>
            <span className="section-index">创建账户 · 2 / 2</span><h2>你的韩语名字</h2><p>可以输入中文姓名的完整拼音进行近似发音匹配，也可以直接填写喜欢的韩语名。</p>
            <div className="name-mode-tabs" role="tablist" aria-label="韩语名生成方式"><button type="button" role="tab" aria-selected={nameMode === 'pinyin'} className={nameMode === 'pinyin' ? 'active' : ''} onClick={() => { setNameMode('pinyin'); setError('') }}><Languages size={16} />拼音生成</button><button type="button" role="tab" aria-selected={nameMode === 'manual'} className={nameMode === 'manual' ? 'active' : ''} onClick={() => { setNameMode('manual'); setError('') }}><UserRound size={16} />自己输入</button></div>
            {nameMode === 'pinyin' ? <>
              <label>中文姓名的拼音<div className="auth-input"><Languages size={18} /><input value={pinyin} onChange={(event) => setPinyin(event.target.value)} placeholder="例如：wang xiaoming" autoFocus /></div></label>
              <button className="soft-button full-button" onClick={makeCandidates} disabled={!pinyin.trim()}>检索近似读音<Sparkles size={16} /></button>
              {candidates.length > 0 && <div className="name-candidates" role="radiogroup" aria-label="韩语名候选">{candidates.map((name) => <button type="button" role="radio" aria-checked={selectedName === name} className={selectedName === name ? 'selected' : ''} key={name} onClick={() => setSelectedName(name)}><strong lang="ko">{name}</strong><span>{selectedName === name ? '已选择' : '选择这个名字'}</span>{selectedName === name && <Check size={17} />}</button>)}</div>}
              {candidates.length > 0 && <button className="text-button reroll-button" onClick={reroll} disabled={rollsLeft === 0}><RefreshCw size={15} />随机换一组 · 剩余 {rollsLeft} 次</button>}
            </> : <label>输入韩语名<div className="auth-input"><UserRound size={18} /><input value={manualName} onChange={(event) => setManualName(event.target.value)} placeholder="例如：왕서연" lang="ko" autoFocus /></div></label>}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="primary-button full-button" onClick={() => { void finishRegistration() }} disabled={busy || (nameMode === 'pinyin' ? !selectedName : !manualName.trim())}>{busy ? '正在创建并同步…' : '完成并进入学习网络'}<ArrowRight size={17} /></button>
            <p className="name-disclaimer">拼音匹配是近似读音建议，不代表官方改名或韩语母语者的唯一译法。</p>
          </div>
        )}

        {mode === 'recover' && (
          <form className="auth-form" onSubmit={(event) => { void recover(event) }}>
            <button className="text-button auth-back" type="button" onClick={() => switchMode('login')}><ArrowLeft size={15} />返回登录</button>
            <span className="section-index">账户恢复</span><h2>用备用码重设密码</h2><p>四位备用码由网站管理员在后台查看并提供。恢复成功后会生成新备用码。</p>
            <label>登录用户名<div className="auth-input"><UserRound size={18} /><input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required /></div></label>
            <label>四位备用码<div className="auth-input"><KeyRound size={18} /><input value={recoveryCode} onChange={(event) => setRecoveryCode(event.target.value.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 4))} minLength={4} maxLength={4} required autoFocus placeholder="例如 a1b2" /></div></label>
            <label>设置新密码<div className="auth-input"><LockKeyhole size={18} /><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={6} required /></div></label>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="primary-button full-button" disabled={busy} type="submit">{busy ? '正在更新…' : '保存新密码'}<ArrowRight size={17} /></button>
          </form>
        )}
        <button className="text-button auth-admin-entry" onClick={() => { window.location.hash = 'admin' }}><ShieldCheck size={14} />管理员入口</button>
      </section>
    </main>
  )
}
