import { useState, type Dispatch, type SetStateAction } from 'react'
import { ArrowLeft, ArrowRight, BookCheck, Check, RotateCcw, X } from 'lucide-react'
import { topikData } from '@/data/korean'
import type { StudyProgress } from '@/types/study'
import { PageHeader, SpeakButton } from '@/components/common'

interface Props {
  progress: StudyProgress
  setProgress: Dispatch<SetStateAction<StudyProgress>>
}

export default function TopikPractice({ progress, setProgress }: Props) {
  const [index, setIndex] = useState(0)
  const [showTranscript, setShowTranscript] = useState(false)
  const current = topikData[index]
  const selected = progress.topikAnswers[current.id]
  const answered = selected !== undefined
  const answeredCount = Object.keys(progress.topikAnswers).filter((id) => topikData.some((item) => item.id === id)).length
  const score = topikData.filter((item) => progress.topikAnswers[item.id] === item.answer).length

  const answer = (optionIndex: number) => {
    if (answered) return
    setProgress((old) => ({ ...old, topikAnswers: { ...old.topikAnswers, [current.id]: optionIndex } }))
  }

  const move = (direction: number) => {
    setIndex((value) => (value + direction + topikData.length) % topikData.length)
    setShowTranscript(false)
  }

  const reset = () => {
    setProgress((old) => ({ ...old, topikAnswers: {} }))
    setIndex(0)
    setShowTranscript(false)
  }

  return (
    <div>
      <PageHeader eyebrow="05 · TOPIK PRACTICE" title="TOPIK 考级练习区" description="从当前水平出发的原创入门练习，选择后立即获得解析。题目用于自我检测，不是官方真题。" action={<button className="soft-button" onClick={reset}><RotateCcw size={16} />重新练习</button>} />

      <div className="topik-summary">
        <div><span>当前进度</span><strong>{answeredCount} / {topikData.length}</strong></div>
        <div><span>答对</span><strong>{score}</strong></div>
        <div><span>正确率</span><strong>{answeredCount ? Math.round((score / answeredCount) * 100) : 0}%</strong></div>
        <div className="topik-note"><BookCheck size={19} /><span>建议先学句子骨架与基础助词，再集中刷题。</span></div>
      </div>

      <div className="topik-layout">
        <nav className="question-nav" aria-label="题目列表">
          <span className="section-index">练习册</span>
          {topikData.map((item, itemIndex) => {
            const userAnswer = progress.topikAnswers[item.id]
            const status = userAnswer === undefined ? '' : userAnswer === item.answer ? 'correct' : 'wrong'
            return <button className={`${index === itemIndex ? 'question-tab active' : 'question-tab'} ${status}`} key={item.id} onClick={() => { setIndex(itemIndex); setShowTranscript(false) }}><span>{itemIndex + 1}</span><div><strong>{item.kind}</strong><small>{item.level}</small></div>{status === 'correct' && <Check size={15} />}{status === 'wrong' && <X size={15} />}</button>
          })}
        </nav>

        <section className="question-panel">
          <div className="question-meta"><span>{current.level} · {current.kind}</span><small>第 {index + 1} 题 / 共 {topikData.length} 题</small></div>
          {current.kind === '听力' ? (
            <div className="listening-box"><SpeakButton text={current.passage} label="播放听力" /><p>请先听录音作答，不要提前看原文。作答后可核对原文。</p></div>
          ) : <blockquote className="reading-passage" lang="ko">{current.passage}</blockquote>}
          <h2 lang="ko">{current.question}</h2>
          <div className="option-list">
            {current.options.map((option, optionIndex) => {
              const isSelected = selected === optionIndex
              const isCorrect = answered && optionIndex === current.answer
              const isWrong = answered && isSelected && optionIndex !== current.answer
              return <button disabled={answered} className={`${isSelected ? 'option-button selected' : 'option-button'} ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`} onClick={() => answer(optionIndex)} key={option}><span>{String.fromCharCode(65 + optionIndex)}</span><strong lang="ko">{option}</strong>{isCorrect && <Check size={18} />}{isWrong && <X size={18} />}</button>
            })}
          </div>
          {answered ? (
            <div className={selected === current.answer ? 'answer-feedback correct' : 'answer-feedback wrong'}><div><strong>{selected === current.answer ? '回答正确' : '再看一下解析'}</strong><p>{current.explanation}</p></div>{current.kind === '听力' && <button className="text-button" onClick={() => setShowTranscript((value) => !value)}>{showTranscript ? '隐藏原文' : '显示原文'}</button>}{showTranscript && current.kind === '听力' && <blockquote>{current.passage}</blockquote>}<button className="primary-button" onClick={() => move(1)}>下一题<ArrowRight size={16} /></button></div>
          ) : <p className="answer-hint">选择一个答案后立即核对。</p>}
          <div className="question-footer"><button className="icon-button" onClick={() => move(-1)} aria-label="上一题"><ArrowLeft size={19} /></button><span>答过的题可随时从左侧回看</span><button className="icon-button" onClick={() => move(1)} aria-label="下一题"><ArrowRight size={19} /></button></div>
        </section>
      </div>
    </div>
  )
}
