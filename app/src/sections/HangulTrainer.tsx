import { useMemo, useState, type Dispatch, type KeyboardEvent, type SetStateAction } from 'react'
import { ArrowLeft, ArrowRight, Brain, Check, Grid3X3, RotateCcw, Shuffle, TableProperties, Volume2 } from 'lucide-react'
import { jamoData } from '@/data/korean'
import { englishText } from '@/data/english'
import { speakKorean } from '@/lib/speech'
import type { StudyProgress } from '@/types/study'
import { PageHeader, ProgressLine, SpeakButton } from '@/components/common'
import { Translation } from '@/components/Translation'

interface Props {
  progress: StudyProgress
  setProgress: Dispatch<SetStateAction<StudyProgress>>
}

const groups = ['全部', '基本辅音', '基本元音', '紧音', '复合元音'] as const
const consonants = [
  ['ㄱ', 'g', 0], ['ㄲ', 'kk', 1], ['ㄴ', 'n', 2], ['ㄷ', 'd', 3], ['ㄸ', 'tt', 4], ['ㄹ', 'r', 5], ['ㅁ', 'm', 6], ['ㅂ', 'b', 7], ['ㅃ', 'pp', 8], ['ㅅ', 's', 9], ['ㅆ', 'ss', 10], ['ㅇ', '', 11], ['ㅈ', 'j', 12], ['ㅉ', 'jj', 13], ['ㅊ', 'ch', 14], ['ㅋ', 'k', 15], ['ㅌ', 't', 16], ['ㅍ', 'p', 17], ['ㅎ', 'h', 18],
] as const
const vowels = [
  ['ㅏ', 'a', 0], ['ㅐ', 'ae', 1], ['ㅑ', 'ya', 2], ['ㅒ', 'yae', 3], ['ㅓ', 'eo', 4], ['ㅔ', 'e', 5], ['ㅕ', 'yeo', 6], ['ㅖ', 'ye', 7], ['ㅗ', 'o', 8], ['ㅘ', 'wa', 9], ['ㅙ', 'wae', 10], ['ㅚ', 'oe', 11], ['ㅛ', 'yo', 12], ['ㅜ', 'u', 13], ['ㅝ', 'wo', 14], ['ㅞ', 'we', 15], ['ㅟ', 'wi', 16], ['ㅠ', 'yu', 17], ['ㅡ', 'eu', 18], ['ㅢ', 'ui', 19], ['ㅣ', 'i', 20],
] as const
const syllable = (initial: number, vowel: number) => String.fromCharCode(0xAC00 + (initial * 21 + vowel) * 28)

export default function HangulTrainer({ progress, setProgress }: Props) {
  const [mode, setMode] = useState<'cards' | 'table'>('cards')
  const [group, setGroup] = useState<(typeof groups)[number]>('全部')
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [selectedSyllable, setSelectedSyllable] = useState<{ initial: number; vowel: number } | null>(null)
  const filtered = useMemo(() => group === '全部' ? jamoData : jamoData.filter((item) => item.group === group), [group])
  const current = filtered[index] ?? filtered[0]
  const known = Object.values(progress.jamoRatings).filter((value) => value === 'known').length
  const changeGroup = (item: (typeof groups)[number]) => { setGroup(item); setIndex(0); setFlipped(false) }
  const move = (direction: number) => { setFlipped(false); setIndex((value) => (value + direction + filtered.length) % filtered.length) }
  const rate = (rating: 'learning' | 'known') => { setProgress((old) => ({ ...old, jamoRatings: { ...old.jamoRatings, [current.char]: rating } })); move(1) }
  const shuffle = () => { setFlipped(false); setIndex((value) => (value + 7) % filtered.length) }
  const handleKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); setFlipped((value) => !value) }
    if (event.key === 'ArrowRight') move(1)
    if (event.key === 'ArrowLeft') move(-1)
  }
  if (!current) return null

  return (
    <div>
      <PageHeader eyebrow="01 · HANGEUL" title="四十音与拼读" description="先用闪卡复核单个字母，再进入完整拼读大表，练习辅音与 21 个元音组合后的直接认读。" action={<div className="header-progress"><span>已掌握 {known} / 40</span><ProgressLine value={known} total={40} /></div>} />
      <div className="learning-mode-tabs" role="tablist" aria-label="四十音学习模式"><button role="tab" aria-selected={mode === 'cards'} className={mode === 'cards' ? 'active' : ''} onClick={() => setMode('cards')}><Grid3X3 size={17} />字母闪卡</button><button role="tab" aria-selected={mode === 'table'} className={mode === 'table' ? 'active' : ''} onClick={() => setMode('table')}><TableProperties size={17} />完整拼读大表 <span>399</span></button></div>
      {mode === 'table' ? <section className="syllable-section">
        <div className="syllable-guide"><div><span className="section-index">19 个初声 × 21 个元音</span><h2>看到一个音节，就直接读出来</h2><p>点击任意音节可听系统朗读。罗马音仅用于入门对照，不是精确发音规则；本表均为无收音音节。</p></div><div className="syllable-example"><strong>ㄱ + ㅏ = 가</strong><button className="soft-button" onClick={() => speakKorean('가')}><Volume2 size={16} />试听 가</button></div></div>
        <div className="syllable-table-wrap" tabIndex={0} aria-label="可横向滚动的韩文拼读表">
          <table className="syllable-table">
            <thead><tr><th>辅音＼元音</th>{vowels.map(([char, roman, vowelIndex]) => <th key={char} className={selectedSyllable?.vowel === vowelIndex ? 'column-active' : ''}><strong>{char}</strong><small>{roman}</small></th>)}</tr></thead>
            <tbody>{consonants.map(([consonant, initialRoman, initialIndex]) => {
              const rowSelected = selectedSyllable?.initial === initialIndex
              return <tr key={consonant} className={rowSelected ? 'row-active' : ''}>
                <th><strong>{consonant}</strong><small>{initialRoman || '无声'}</small></th>
                {vowels.map(([vowel, vowelRoman, vowelIndex]) => {
                  const char = syllable(initialIndex, vowelIndex)
                  const roman = `${initialRoman}${vowelRoman}`
                  const columnSelected = selectedSyllable?.vowel === vowelIndex
                  const cellSelected = rowSelected && columnSelected
                  return <td key={`${consonant}-${vowel}`} className={columnSelected ? 'column-active' : ''}>
                    <button className={cellSelected ? 'active' : ''} aria-pressed={cellSelected} onClick={() => { setSelectedSyllable({ initial: initialIndex, vowel: vowelIndex }); speakKorean(char) }} aria-label={`朗读 ${char}，近似罗马音 ${roman}`} title={`${consonant} + ${vowel} = ${char}`}><strong lang="ko">{char}</strong><small>{roman}</small></button>
                  </td>
                })}
              </tr>
            })}</tbody>
          </table>
        </div>
      </section> : <>
        <div className="filter-bar" role="tablist" aria-label="四十音分类">{groups.map((item) => <button role="tab" aria-selected={group === item} className={group === item ? 'filter-chip active' : 'filter-chip'} onClick={() => changeGroup(item)} key={item}>{item}</button>)}</div>
        <div className="trainer-layout">
          <section className="letter-chart" aria-label="四十音总表"><div className="panel-heading"><div><span className="section-index">字母总表</span><h2>{group}</h2></div><span>{filtered.length} 个</span></div><div className="letter-grid">{filtered.map((item, itemIndex) => <button key={item.char} className={`${index === itemIndex ? 'letter-cell active' : 'letter-cell'} ${progress.jamoRatings[item.char] === 'known' ? 'known' : ''}`} onClick={() => { setIndex(itemIndex); setFlipped(false) }} aria-label={`${item.char} ${item.name}`}><strong>{item.char}</strong><small>{item.roman}</small></button>)}</div><div className="chart-legend"><span><i className="legend-dot known" />已掌握</span><span><i className="legend-dot current" />当前卡片</span></div></section>
          <section className="flashcard-workspace"><div className="flashcard-meta"><span>卡片 {index + 1} / {filtered.length}</span><button className="text-button" onClick={shuffle}><Shuffle size={15} />随机跳转</button></div><div className={flipped ? 'jamo-card flipped' : 'jamo-card'} onClick={() => setFlipped((value) => !value)} onKeyDown={handleKeys} role="button" tabIndex={0} aria-label="翻转四十音卡片">{!flipped ? <div className="jamo-front"><span className="card-group">{current.group}</span><strong>{current.char}</strong><p>点击卡片查看读音与例词</p><span className="key-hint">Space 翻转 · ← → 切换</span></div> : <div className="jamo-back"><span className="card-group">{current.group}</span><div className="jamo-back-title"><strong>{current.char}</strong><div><h2>{current.name}</h2><span>{current.roman}</span></div></div><div className="example-word"><span>例词</span><strong>{current.example}</strong><Translation zh={current.meaning} en={englishText(current.example)} className="jamo-meaning" /><SpeakButton text={current.example} compact /></div><p>{current.tip}</p></div>}</div><div className="flashcard-controls"><button className="icon-button" onClick={() => move(-1)} aria-label="上一张"><ArrowLeft size={20} /></button><button className="soft-button" onClick={() => setFlipped((value) => !value)}><RotateCcw size={16} />{flipped ? '看字形' : '看答案'}</button><button className="icon-button" onClick={() => move(1)} aria-label="下一张"><ArrowRight size={20} /></button></div><div className="rating-controls"><button className="learning-button" onClick={() => rate('learning')}><Brain size={17} />仍需巩固</button><button className="known-button" onClick={() => rate('known')}><Check size={17} />看到就能读</button></div></section>
        </div>
      </>}
    </div>
  )
}
