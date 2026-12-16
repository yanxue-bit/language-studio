import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { ArrowRight, Check, MapPin, MessageCircle, RotateCcw, Send, UserRound } from 'lucide-react'
import { dialogueData } from '@/data/korean'
import type { StudyProgress } from '@/types/study'
import { DoneBadge, PageHeader, SpeakButton } from '@/components/common'
import { InlineTranslation, Translation } from '@/components/Translation'
import { englishText } from '@/data/english'

interface Message {
  id: number
  type: 'bot' | 'user' | 'feedback'
  text: string
  zh?: string
}

interface Props {
  progress: StudyProgress
  setProgress: Dispatch<SetStateAction<StudyProgress>>
}

export default function DialogueSimulator({ progress, setProgress }: Props) {
  const [scenarioId, setScenarioId] = useState(dialogueData[0].id)
  const scenario = dialogueData.find((item) => item.id === scenarioId) ?? dialogueData[0]
  const [stepIndex, setStepIndex] = useState(0)
  const [messages, setMessages] = useState<Message[]>(() => [{ id: 0, type: 'bot', text: dialogueData[0].steps[0].bot, zh: dialogueData[0].steps[0].botZh }])
  const [chosen, setChosen] = useState<number | null>(null)
  const [customText, setCustomText] = useState('')
  const [complete, setComplete] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const step = scenario.steps[stepIndex]

  const changeScenario = (id: string) => {
    const nextScenario = dialogueData.find((item) => item.id === id)
    if (!nextScenario) return
    setScenarioId(id)
    setStepIndex(0)
    setChosen(null)
    setCustomText('')
    setComplete(false)
    setMessages([{ id: 0, type: 'bot', text: nextScenario.steps[0].bot, zh: nextScenario.steps[0].botZh }])
  }

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [messages])

  const respond = (choiceIndex: number | null, freeText?: string) => {
    if (chosen !== null) return
    const choice = choiceIndex === null ? step.choices.find((item) => item.good)! : step.choices[choiceIndex]
    const userText = freeText?.trim() || choice.ko
    const feedback = freeText?.trim() ? `你的表达已保留，本版本不对自由输入判分。推荐说法：${choice.ko}（${choice.zh}）` : choice.feedback
    setMessages((old) => [
      ...old,
      { id: Date.now(), type: 'user', text: userText, zh: freeText?.trim() ? '自由输入' : choice.zh },
      { id: Date.now() + 1, type: 'feedback', text: feedback },
      { id: Date.now() + 2, type: 'bot', text: step.reply, zh: step.replyZh },
    ])
    setChosen(choiceIndex ?? -1)
    setCustomText('')
  }

  const next = () => {
    if (stepIndex < scenario.steps.length - 1) {
      setStepIndex((value) => value + 1)
      setChosen(null)
    } else {
      setComplete(true)
      setProgress((old) => ({ ...old, dialogueDone: old.dialogueDone.includes(scenario.id) ? old.dialogueDone : [...old.dialogueDone, scenario.id] }))
    }
  }

  const restart = () => {
    setStepIndex(0)
    setChosen(null)
    setCustomText('')
    setComplete(false)
    setMessages([{ id: 0, type: 'bot', text: scenario.steps[0].bot, zh: scenario.steps[0].botZh }])
  }

  return (
    <div>
      <PageHeader eyebrow="07 · DIALOGUE LAB" title="文字对话模拟" description="在咖啡店、自我介绍和问路场景中练习理解与回应。可以选答案，也可以自由输入；机器人台词支持朗读，不调用麦克风。" action={<div className="grammar-count"><strong>{progress.dialogueDone.length}</strong><span>/ {dialogueData.length} 个场景完成</span></div>} />

      <div className="scenario-tabs" role="tablist" aria-label="对话场景">
        {dialogueData.map((item) => <button role="tab" aria-selected={scenario.id === item.id} className={scenario.id === item.id ? 'scenario-tab active' : 'scenario-tab'} key={item.id} onClick={() => changeScenario(item.id)}><MapPin size={17} /><span><strong>{item.title}</strong><small>{item.subtitle}</small></span>{progress.dialogueDone.includes(item.id) && <Check size={16} />}</button>)}
      </div>

      <section className="dialogue-shell">
        <div className="dialogue-header"><div><MessageCircle size={20} /><span><strong>{scenario.title}</strong><small>{scenario.level} · {stepIndex + 1}/{scenario.steps.length} 轮</small></span></div><button className="soft-button" onClick={restart}><RotateCcw size={15} />重新开始</button></div>
        <div className="chat-area" aria-live="polite">
          {messages.map((message) => message.type === 'bot' ? (
            <div className="chat-row bot" key={message.id}><div className="chat-avatar">한</div><div className="chat-bubble"><strong lang="ko">{message.text}</strong><Translation zh={message.zh ?? ''} en={englishText(message.text)} /><SpeakButton text={message.text} compact /></div></div>
          ) : message.type === 'user' ? (
            <div className="chat-row user" key={message.id}><div className="chat-bubble"><strong lang="ko">{message.text}</strong><Translation zh={message.zh ?? ''} en={englishText(message.text)} /></div><div className="chat-avatar"><UserRound size={18} /></div></div>
          ) : <div className="chat-feedback" key={message.id}>{message.text}</div>)}
          {complete && <div className="dialogue-complete"><DoneBadge>场景完成</DoneBadge><h2>这一轮沟通结束了</h2><p>可以重新选择不同回答，或切换到另一个场景。</p><button className="primary-button" onClick={restart}><RotateCcw size={16} />再练一次</button></div>}
          <div ref={bottomRef} />
        </div>

        {!complete && (
          <div className="dialogue-controls">
            {chosen === null ? (
              <>
                <span className="section-index">选择一句自然的回应</span>
                <div className="dialogue-choices">{step.choices.map((choice, choiceIndex) => <button key={choice.ko} onClick={() => respond(choiceIndex)}><strong lang="ko">{choice.ko}</strong><InlineTranslation zh={choice.zh} en={englishText(choice.ko)} /><ArrowRight size={16} /></button>)}</div>
                <details className="free-response"><summary>不想选？试着自己写一句</summary><div><textarea value={customText} onChange={(event) => setCustomText(event.target.value)} placeholder="自由输入韩文；本版本保留表达并提供推荐说法，不自动判分。" lang="ko" /><button className="primary-button" disabled={!customText.trim()} onClick={() => respond(null, customText)}><Send size={16} />发送我的表达</button></div></details>
              </>
            ) : <button className="primary-button continue-button" onClick={next}>{stepIndex === scenario.steps.length - 1 ? '完成场景' : '继续对话'}<ArrowRight size={17} /></button>}
          </div>
        )}
      </section>
    </div>
  )
}
