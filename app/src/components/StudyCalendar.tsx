import { useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

const weekdays = ['一', '二', '三', '四', '五', '六', '日']
const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export default function StudyCalendar({ history, onOpen }: { history: Record<string, number>; onOpen?: () => void }) {
  const [month, setMonth] = useState(() => {
    const date = new Date()
    return new Date(date.getFullYear(), date.getMonth(), 1)
  })
  const today = dateKey(new Date())
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const days = new Date(year, monthIndex + 1, 0).getDate()
  const leading = (new Date(year, monthIndex, 1).getDay() + 6) % 7
  const monthSeconds = Object.entries(history).filter(([key]) => key.startsWith(`${year}-${String(monthIndex + 1).padStart(2, '0')}`)).reduce((sum, [, seconds]) => sum + seconds, 0)

  const changeMonth = (direction: number) => setMonth(new Date(year, monthIndex + direction, 1))

  return (
    <section className="study-calendar" aria-label="韩语学习日历">
      <div className="calendar-heading">{onOpen ? <button className="calendar-open-button" onClick={onOpen} aria-label="打开完整学习日历"><CalendarDays size={15} />学习日历<ChevronRight size={13} /></button> : <span><CalendarDays size={15} />学习日历</span>}<strong>{Math.floor(monthSeconds / 60)} 分钟</strong></div>
      <div className="calendar-month"><button onClick={() => changeMonth(-1)} aria-label="上个月"><ChevronLeft size={14} /></button><span>{year} 年 {monthIndex + 1} 月</span><button onClick={() => changeMonth(1)} aria-label="下个月"><ChevronRight size={14} /></button></div>
      <div className="calendar-grid calendar-weekdays">{weekdays.map((day) => <span key={day}>{day}</span>)}</div>
      <div className="calendar-grid calendar-days">
        {Array.from({ length: leading }, (_, index) => <span className="calendar-blank" key={`blank-${index}`} />)}
        {Array.from({ length: days }, (_, index) => {
          const date = new Date(year, monthIndex, index + 1)
          const key = dateKey(date)
          const minutes = Math.floor((history[key] ?? 0) / 60)
          const intensity = minutes >= 45 ? 3 : minutes >= 20 ? 2 : minutes > 0 ? 1 : 0
          return <span key={key} className={`${key === today ? 'today ' : ''}level-${intensity}`} title={`${monthIndex + 1} 月 ${index + 1} 日 · 学习 ${minutes} 分钟`} aria-label={`${monthIndex + 1} 月 ${index + 1} 日，学习 ${minutes} 分钟`}>{index + 1}</span>
        })}
      </div>
      <div className="calendar-legend"><span><i />有学习记录</span><small>颜色越深，学习越久</small></div>
    </section>
  )
}
