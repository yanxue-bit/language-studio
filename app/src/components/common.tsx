import { useState, type ReactNode } from 'react'
import { Check, Volume2 } from 'lucide-react'
import { speakKorean } from '@/lib/speech'

export function PageHeader({ eyebrow, title, description, action }: {
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <header className="page-header">
      <div>
        <div className="page-eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action && <div className="page-header-action">{action}</div>}
    </header>
  )
}

export function SpeakButton({ text, label = '朗读', compact = false }: {
  text: string
  label?: string
  compact?: boolean
}) {
  const [error, setError] = useState(false)
  const play = () => {
    const ok = speakKorean(text)
    setError(!ok)
  }

  return (
    <span className="speak-wrap">
      <button
        type="button"
        className={compact ? 'icon-button' : 'soft-button'}
        onClick={(event) => { event.stopPropagation(); play() }}
        onKeyDown={(event) => event.stopPropagation()}
        aria-label={`${label}：${text}`}
        title={label}
      >
        <Volume2 size={compact ? 18 : 16} />
        {!compact && label}
      </button>
      {error && <span className="inline-error">当前浏览器不支持朗读</span>}
    </span>
  )
}

export function ProgressLine({ value, total, label }: { value: number; total: number; label?: string }) {
  const percent = total ? Math.round((value / total) * 100) : 0
  return (
    <div className="progress-line" aria-label={`${label ?? '进度'} ${percent}%`}>
      <div className="progress-track"><span style={{ width: `${percent}%` }} /></div>
      <span>{value}/{total}</span>
    </div>
  )
}

export function DoneBadge({ children = '已完成' }: { children?: ReactNode }) {
  return <span className="done-badge"><Check size={13} />{children}</span>
}
