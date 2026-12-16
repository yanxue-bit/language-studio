import { useMemo, useState } from 'react'
import { Clapperboard, Coffee, MessagesSquare, Music2, Quote, Search } from 'lucide-react'
import { expressionData } from '@/data/all'
import { englishText } from '@/data/english'
import type { LearningGoal } from '@/data/goals'
import { PageHeader, SpeakButton } from '@/components/common'
import { Translation } from '@/components/Translation'

const categories = ['全部', '生活场景', 'K-drama', 'K-pop', '惯用表达', '流行口语'] as const
const categoryIcons = { '生活场景': Coffee, 'K-drama': Clapperboard, 'K-pop': Music2, '惯用表达': Quote, '流行口语': MessagesSquare }

export default function Applications({ goal }: { goal: LearningGoal }) {
  const [category, setCategory] = useState<(typeof categories)[number]>(goal.applicationCategory)
  const [query, setQuery] = useState('')
  const [copied, setCopied] = useState('')
  const filtered = useMemo(() => expressionData.filter((item) => (category === '全部' || item.category === category) && `${item.ko}${item.zh}${item.note}`.toLowerCase().includes(query.toLowerCase())), [category, query])
  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(text)
      window.setTimeout(() => setCopied(''), 1800)
    } catch { setCopied('复制失败，请手动选择韩文。') }
  }

  return (
    <div>
      <PageHeader eyebrow="04 · REAL-LIFE KOREAN" title="把韩语用起来" description={`${expressionData.filter((item) => item.category === 'K-drama').length} 条韩剧高频表达，以及生活、K-pop、惯用语和流行口语。例句按学习场景整理，不冒充具体剧集台词。`} />
      <div className="grammar-toolbar"><label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索表达或中文意思" aria-label="搜索实际应用" /></label><span className="result-count">{filtered.length} 条表达</span></div>
      <div className="filter-bar" role="tablist" aria-label="应用分类">{categories.map((item) => <button role="tab" aria-selected={category === item} className={item === category ? 'filter-chip active' : 'filter-chip'} onClick={() => setCategory(item)} key={item}>{item}</button>)}</div>
      <div className="expression-grid">{filtered.map((item) => {
        const Icon = categoryIcons[item.category]
        return <article className="expression-card" key={item.ko}><div className="expression-top"><span><Icon size={16} />{item.category}</span><small>{item.level}</small></div><h2 lang="ko">{item.ko}</h2><Translation zh={item.zh} en={englishText(item.ko)} className="expression-zh" /><div className="expression-note">{item.note}</div><div className="expression-footer"><SpeakButton text={item.ko} label="听表达" /><button className="text-button" onClick={() => { void copyText(item.ko) }}>{copied === item.ko ? '已复制' : '复制韩文'}</button></div></article>
      })}</div>
      {copied.startsWith('复制失败') && <p className="inline-error" role="status">{copied}</p>}
      {!filtered.length && <div className="empty-state large"><Search size={30} /><strong>没有找到相关表达</strong><button className="soft-button" onClick={() => { setQuery(''); setCategory('全部') }}>清除筛选</button></div>}
    </div>
  )
}
