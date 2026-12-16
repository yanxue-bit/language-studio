import { useEffect } from 'react'
import { LogOut, ShieldCheck } from 'lucide-react'

interface Props {
  busy: boolean
  admin?: boolean
  onCancel: () => void
  onConfirm: () => void
}

export default function LogoutConfirmDialog({ busy, admin = false, onCancel, onConfirm }: Props) {
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onCancel()
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [busy, onCancel])

  return (
    <div className="dialog-backdrop" onClick={(event) => { if (event.target === event.currentTarget && !busy) onCancel() }}>
      <section className="logout-dialog" role="dialog" aria-modal="true" aria-labelledby="logout-title" aria-describedby="logout-description">
        <span className="logout-dialog-icon" aria-hidden="true">{admin ? <ShieldCheck size={24} /> : <LogOut size={24} />}</span>
        <h2 id="logout-title">确定退出登录吗？</h2>
        <p id="logout-description">退出后将返回{admin ? '管理员' : ''}登录界面。{admin ? '普通学习者账户不会受到影响。' : '云端学习记录和个人资料都会保留，下次登录可继续使用。'}</p>
        <div className="logout-dialog-actions">
          <button className="soft-button" type="button" autoFocus disabled={busy} onClick={onCancel}>取消</button>
          <button className="primary-button" type="button" disabled={busy} onClick={onConfirm}><LogOut size={16} />{busy ? '正在退出…' : '确认退出'}</button>
        </div>
      </section>
    </div>
  )
}
