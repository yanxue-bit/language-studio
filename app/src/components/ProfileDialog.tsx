import { useEffect, useState, type FormEvent } from 'react'
import { Dices, X } from 'lucide-react'
import { avatarChoices, type LearnerProfile } from '@/lib/profile'

export default function ProfileDialog({ profile, onSave, onClose }: {
  profile: LearnerProfile
  onSave: (profile: LearnerProfile) => Promise<void>
  onClose: () => void
}) {
  const [draft, setDraft] = useState(profile)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const update = (key: keyof LearnerProfile, value: string) => setDraft((old) => ({ ...old, [key]: value }))
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const koreanName = draft.koreanName.trim()
    if (!/^[가-힣]{2,8}$/.test(koreanName)) {
      setError('韩语名请输入 2—8 个韩文字符，不要包含空格。')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onSave({ ...draft, koreanName, favoriteKpop: draft.favoriteKpop.trim(), favoriteDrama: draft.favoriteDrama.trim(), favoriteFood: draft.favoriteFood.trim() })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '个人资料保存失败，请重试。')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <section className="profile-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-title" onClick={(event) => event.stopPropagation()}>
        <div className="dialog-heading"><div><span className="section-index">MY PROFILE</span><h2 id="profile-title">个人信息</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="关闭个人信息"><X size={20} /></button></div>
        <form onSubmit={(event) => { void submit(event) }}>
          <div className="profile-avatar-editor"><span aria-hidden="true">{draft.avatar}</span><div><strong>随机 emoji 头像</strong><p>头像和个人资料会同步到你的账户。</p></div><button type="button" className="soft-button" onClick={() => update('avatar', avatarChoices[Math.floor(Math.random() * avatarChoices.length)])}><Dices size={16} />换一个</button></div>
          <label className="profile-field">韩语名<input autoFocus value={draft.koreanName} onChange={(event) => update('koreanName', event.target.value)} maxLength={8} required /></label>
          <label className="profile-field">喜欢的 K-pop 明星<input value={draft.favoriteKpop} onChange={(event) => update('favoriteKpop', event.target.value)} placeholder="例如：BTS、IU、NewJeans" /></label>
          <label className="profile-field">喜欢的 K-drama<input value={draft.favoriteDrama} onChange={(event) => update('favoriteDrama', event.target.value)} placeholder="例如：请回答 1988" /></label>
          <label className="profile-field">爱吃的东西<input value={draft.favoriteFood} onChange={(event) => update('favoriteFood', event.target.value)} placeholder="例如：泡菜汤、炸鸡" /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <div className="profile-dialog-actions"><button type="button" className="soft-button" onClick={onClose}>取消</button><button type="submit" className="primary-button" disabled={busy}>{busy ? '正在同步…' : '保存个人信息'}</button></div>
        </form>
      </section>
    </div>
  )
}
