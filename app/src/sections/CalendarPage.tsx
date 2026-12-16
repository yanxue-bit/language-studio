import { CalendarCheck2, Clock3, Flame, History } from 'lucide-react'
import StudyCalendar from '@/components/StudyCalendar'
import { PageHeader } from '@/components/common'

export default function CalendarPage({ history }: { history: Record<string, number> }) {
  const entries = Object.entries(history).filter(([, seconds]) => seconds > 0).sort(([a], [b]) => b.localeCompare(a))
  const totalMinutes = Math.floor(entries.reduce((sum, [, seconds]) => sum + seconds, 0) / 60)
  let streak = 0
  const cursor = new Date()
  const todayKey = cursor.toLocaleDateString('en-CA')
  if (!history[todayKey]) cursor.setDate(cursor.getDate() - 1)
  while (history[cursor.toLocaleDateString('en-CA')]) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  return (
    <div className="calendar-page">
      <PageHeader eyebrow="MY KOREAN JOURNEY" title="我的韩语学习日历" description="每一次打开学习区、复习闪卡或练习对话，都会被轻轻记录下来。日历不会限制学习，只帮你看见积累。" />
      <div className="calendar-stats">
        <div><CalendarCheck2 size={22} /><span>累计学习日<strong>{entries.length} 天</strong></span></div>
        <div><Clock3 size={22} /><span>累计学习时长<strong>{Math.floor(totalMinutes / 60)} 小时 {totalMinutes % 60} 分钟</strong></span></div>
        <div><Flame size={22} /><span>当前连续学习<strong>{streak} 天</strong></span></div>
      </div>
      <div className="calendar-page-layout">
        <StudyCalendar history={history} />
        <section className="calendar-history"><div className="panel-heading"><div><span className="section-index">RECENT RECORDS</span><h2>最近学习记录</h2></div><History size={20} /></div>{entries.length ? <div>{entries.slice(0, 8).map(([date, seconds]) => <article key={date}><span>{new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' }).format(new Date(`${date}T12:00:00`))}</span><strong>{Math.max(1, Math.floor(seconds / 60))} 分钟</strong><i style={{ width: `${Math.min(100, Math.max(8, seconds / 3600 * 100))}%` }} /></article>)}</div> : <div className="empty-state"><CalendarCheck2 size={30} /><strong>还没有学习记录</strong><p>进入任意学习区后，计时会自动开始。</p></div>}</section>
      </div>
    </div>
  )
}
