import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { ArrowLeft, ArrowRight, Brain, Check, GraduationCap, ListFilter, MapPinned, Music2, Plane, RotateCcw, Search, Shuffle } from 'lucide-react'
import { vocabularyData } from '@/data/all'
import { englishText } from '@/data/english'
import type { LearningGoal } from '@/data/goals'
import type { StudyProgress } from '@/types/study'
import { PageHeader, ProgressLine, SpeakButton } from '@/components/common'
import { Translation } from '@/components/Translation'
import IdolDirectory from '@/components/IdolDirectory'

interface Props {
  goal: LearningGoal
  progress: StudyProgress
  setProgress: Dispatch<SetStateAction<StudyProgress>>
}

type Directory = '场景' | '韩国旅行' | 'K-pop' | 'TOPIK 1'
type KpopMode = '应援' | 'idol'
const directories: { id: Directory; icon: typeof Brain; description: string }[] = [
  { id: '场景', icon: MapPinned, description: '日常高频场景' },
  { id: '韩国旅行', icon: Plane, description: '从机场到紧急求助' },
  { id: 'K-pop', icon: Music2, description: '应援闪卡与 idol 名录' },
  { id: 'TOPIK 1', icon: GraduationCap, description: '考级高频基础词' },
]
const sceneCategories = ['问候与人物', '日常生活', '饮食', '出行与购物', '动作与娱乐']
const statuses = ['全部状态', '未学习', '学习中', '已掌握']

export default function VocabularyTrainer({ goal, progress, setProgress }: Props) {
  const [directory, setDirectory] = useState<Directory>(goal.vocabularyDirectory)
  const [kpopMode, setKpopMode] = useState<KpopMode>('应援')
  const [category, setCategory] = useState('全部')
  const [status, setStatus] = useState('全部状态')
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const workspaceRef = useRef<HTMLElement>(null)
  const filtered = useMemo(() => vocabularyData.filter((item) => {
    const rating = progress.vocabRatings[item.ko]
    const directoryMatch = directory === '场景' ? sceneCategories.includes(item.category) : item.category === directory
    const statusMatch = status === '全部状态' || (status === '未学习' ? !rating : status === '学习中' ? rating === 'learning' : rating === 'known')
    return directoryMatch && (category === '全部' || item.category === category) && statusMatch && `${item.ko}${item.zh}${item.roman}`.toLowerCase().includes(query.toLowerCase())
  }), [directory, category, status, query, progress.vocabRatings])
  const currentIndex = index < filtered.length ? index : 0
  const current = filtered[currentIndex]
  const known = Object.values(progress.vocabRatings).filter((value) => value === 'known').length
  const resetView = () => { setIndex(0); setFlipped(false) }
  const changeDirectory = (next: Directory) => { setDirectory(next); setCategory('全部'); setQuery(''); resetView() }
  const move = (direction: number) => {
    if (!filtered.length) return
    setFlipped(false)
    setIndex((value) => (value + direction + filtered.length) % filtered.length)
  }
  const jumpRandom = () => {
    if (filtered.length < 2) return
    const candidate = Math.floor(Math.random() * (filtered.length - 1))
    setIndex(candidate >= currentIndex ? candidate + 1 : candidate)
    setFlipped(false)
  }
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.altKey || event.code !== 'Space' || directory === 'K-pop' && kpopMode === 'idol') return
      const target = event.target as HTMLElement | null
      if (target?.matches('input, textarea, select, [contenteditable="true"]')) return
      event.preventDefault()
      jumpRandom()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })
  const rate = (rating: 'learning' | 'known') => {
    if (!current) return
    setProgress((old) => ({ ...old, vocabRatings: { ...old.vocabRatings, [current.ko]: rating } }))
    setFlipped(false)
    setIndex((value) => filtered.length > 1 ? (value + 1) % filtered.length : 0)
  }
  const directoryCount = (id: Directory) => vocabularyData.filter((item) => id === '场景' ? sceneCategories.includes(item.category) : item.category === id).length
  const selectWord = (itemIndex: number) => {
    setIndex(itemIndex)
    setFlipped(false)
    // 手机端词表与闪卡上下排布，点选后跳到闪卡区
    if (window.matchMedia('(max-width: 960px)').matches) workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div>
      <PageHeader eyebrow="03 · VOCABULARY" title="分类单词闪卡" description={`${vocabularyData.length} 个词汇，按场景、韩国旅行、K-pop 和 TOPIK 1 自由切换。K-pop 内可背应援词，也可按代际认识 idol 的中韩名字。`} action={<div className="header-progress"><span>已掌握 {known} / {vocabularyData.length}</span><ProgressLine value={known} total={vocabularyData.length} /></div>} />
      <div className="vocab-directories" role="tablist" aria-label="单词主目录">{directories.map(({ id, icon: Icon, description }) => <button role="tab" aria-selected={directory === id} className={directory === id ? 'active' : ''} key={id} onClick={() => changeDirectory(id)}><Icon size={21} /><span><strong>{id}</strong><small>{description}</small></span><b>{directoryCount(id)}</b></button>)}</div>
      {directory === 'K-pop' && <div className="kpop-mode-tabs" role="tablist" aria-label="K-pop 子目录"><button role="tab" aria-selected={kpopMode === '应援'} className={kpopMode === '应援' ? 'active' : ''} onClick={() => setKpopMode('应援')}><Music2 size={17} />应援<span>24 条闪卡</span></button><button role="tab" aria-selected={kpopMode === 'idol'} className={kpopMode === 'idol' ? 'active' : ''} onClick={() => setKpopMode('idol')}><Brain size={17} />idol<span>一至六代名录</span></button></div>}
      {directory === 'K-pop' && kpopMode === 'idol' ? <IdolDirectory /> : <>
        <div className="vocab-toolbar"><label className="search-field"><Search size={17} /><input value={query} onChange={(event) => { setQuery(event.target.value); resetView() }} placeholder="搜索韩文、中文或罗马音" aria-label="搜索单词" /></label><label className="select-field"><ListFilter size={16} /><select value={status} onChange={(event) => { setStatus(event.target.value); resetView() }} aria-label="学习状态">{statuses.map((item) => <option key={item}>{item}</option>)}</select></label></div>
        {directory === '场景' && <div className="filter-bar" role="tablist" aria-label="单词场景">{['全部', ...sceneCategories].map((item) => <button role="tab" aria-selected={category === item} className={category === item ? 'filter-chip active' : 'filter-chip'} onClick={() => { setCategory(item); resetView() }} key={item}>{item}</button>)}</div>}
        {current ? <div className="vocab-layout">
          <section className="word-list-panel"><div className="panel-heading"><div><span className="section-index">当前词组</span><h2>{directory}{directory === 'K-pop' ? ' · 应援' : category !== '全部' ? ` · ${category}` : ''}</h2></div><span>{filtered.length} 词</span></div><div className="word-list">{filtered.map((item, itemIndex) => <button key={item.ko} className={currentIndex === itemIndex ? 'word-row active' : 'word-row'} onClick={() => selectWord(itemIndex)}><span className={`word-status ${progress.vocabRatings[item.ko] ?? 'new'}`} /><strong lang="ko">{item.ko}</strong><small>{item.category}</small></button>)}</div></section>
          <section className="flashcard-workspace vocab-workspace" ref={workspaceRef}>
            <div className="flashcard-meta"><span>{directory} · {currentIndex + 1}/{filtered.length}</span><button className="text-button random-word-button" onClick={jumpRandom}><Shuffle size={15} />随机跳转</button></div>
            <div className={flipped ? 'word-card flipped' : 'word-card'} onClick={() => setFlipped((value) => !value)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); setFlipped((value) => !value) } }}>
              {!flipped ? <div className="word-front"><span className="card-group">看韩文，回忆意思</span><strong lang="ko">{current.ko}</strong><span>{current.roman}</span><p>点击翻面核对；译文默认隐藏</p></div> : <div className="word-back"><span className="card-group">{current.category}</span><Translation zh={current.zh} en={englishText(current.ko)} className="word-meaning-translation" /><div className="word-pronunciation"><strong lang="ko">{current.ko}</strong><SpeakButton text={current.ko} compact /></div><div className="word-example"><span>例句</span><strong lang="ko">{current.example}</strong><Translation zh={current.exampleZh} en={englishText(current.example)} /><SpeakButton text={current.example} /></div></div>}
            </div>
            <div className="flashcard-controls"><button className="icon-button" onClick={() => move(-1)} aria-label="上一个单词"><ArrowLeft size={20} /></button><button className="soft-button" onClick={() => setFlipped((value) => !value)}><RotateCcw size={16} />{flipped ? '看单词' : '看答案'}</button><button className="icon-button" onClick={() => move(1)} aria-label="下一个单词"><ArrowRight size={20} /></button></div>
            <div className="rating-controls"><button className="learning-button" onClick={() => rate('learning')}><Brain size={17} />还没记牢</button><button className="known-button" onClick={() => rate('known')}><Check size={17} />已经掌握</button></div>
          </section>
        </div> : <div className="empty-state large"><Search size={32} /><strong>这个筛选条件下没有单词</strong><p>可以清除搜索或切换学习状态。</p><button className="primary-button" onClick={() => { setQuery(''); setCategory('全部'); setStatus('全部状态'); resetView() }}>查看当前目录全部单词</button></div>}
      </>}
    </div>
  )
}
