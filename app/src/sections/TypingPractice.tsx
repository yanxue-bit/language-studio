import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Keyboard, RotateCcw, Timer, Zap } from 'lucide-react'
import { typingSentences } from '@/data/korean'
import { PageHeader, SpeakButton } from '@/components/common'

export default function TypingPractice() {
  const [index, setIndex] = useState(0)
  const [input, setInput] = useState('')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [finishedSeconds, setFinishedSeconds] = useState<number | null>(null)
  const [best, setBest] = useState<Record<string, number>>(() => JSON.parse(window.localStorage.getItem('hangeul-typing-best') ?? '{}'))
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const target = typingSentences[index]
  const targetChars = Array.from(target)
  const inputChars = Array.from(input)
  const correctChars = inputChars.filter((char, charIndex) => char === targetChars[charIndex]).length
  const accuracy = inputChars.length ? Math.round((correctChars / inputChars.length) * 100) : 100
  const complete = input.trim() === target

  useEffect(() => {
    window.localStorage.setItem('hangeul-typing-best', JSON.stringify(best))
  }, [best])

  const reset = () => {
    setInput('')
    setStartedAt(null)
    setFinishedSeconds(null)
    inputRef.current?.focus()
  }

  const next = () => {
    setIndex((value) => (value + 1) % typingSentences.length)
    setInput('')
    setStartedAt(null)
    setFinishedSeconds(null)
  }

  const handleInput = (value: string) => {
    if (finishedSeconds !== null) return
    const now = Date.now()
    const start = startedAt ?? now
    if (startedAt === null) setStartedAt(now)
    setInput(value)
    if (value.trim() === target) {
      const seconds = Math.max(1, Math.round((now - start) / 1000))
      setFinishedSeconds(seconds)
      setBest((old) => ({ ...old, [target]: old[target] ? Math.min(old[target], seconds) : seconds }))
    }
  }

  return (
    <div>
      <PageHeader eyebrow="06 · KOREAN TYPING" title="韩文打字练习" description="使用电脑自带的韩语输入法即可。练习从字母组合过渡到完整句子，实时查看准确率和用时。" />

      <div className="typing-layout">
        <section className="typing-panel">
          <div className="typing-meta"><span>句子 {index + 1} / {typingSentences.length}</span><SpeakButton text={target} label="先听一遍" /></div>
          <div className="typing-target" lang="ko">{targetChars.map((char, charIndex) => <span key={`${char}-${charIndex}`} className={inputChars[charIndex] === undefined ? '' : inputChars[charIndex] === char ? 'char-correct' : 'char-wrong'}>{char === ' ' ? ' ' : char}</span>)}</div>
          <div className="typing-translation">输入上方韩文；第一版不显示中文提示，训练直接识别句子。</div>
          <textarea ref={inputRef} value={input} onChange={(event) => handleInput(event.target.value)} placeholder="在这里输入韩文……" aria-label="韩文打字输入区" lang="ko" autoComplete="off" autoCorrect="off" spellCheck={false} />
          <div className="typing-stats">
            <div><Zap size={18} /><span>准确率</span><strong>{accuracy}%</strong></div>
            <div><Timer size={18} /><span>用时</span><strong>{finishedSeconds ?? (startedAt ? '计时中' : '—')}{finishedSeconds !== null ? ' 秒' : ''}</strong></div>
            <div><Check size={18} /><span>最佳</span><strong>{best[target] ? `${best[target]} 秒` : '—'}</strong></div>
          </div>
          {complete && <div className="typing-complete"><Check size={20} /><div><strong>输入完全一致</strong><p>本次 {finishedSeconds} 秒，准确率 {accuracy}%。</p></div></div>}
          <div className="typing-actions"><button className="soft-button" onClick={reset}><RotateCcw size={16} />重新输入</button><button className="primary-button" onClick={next}>下一句<ArrowRight size={16} /></button></div>
        </section>

        <aside className="ime-panel">
          <Keyboard size={26} />
          <h2>Windows 韩语输入</h2>
          <ol>
            <li><span>1</span><div>打开“设置 → 时间和语言 → 语言和区域”。</div></li>
            <li><span>2</span><div>添加“韩语”，选择 Microsoft IME。</div></li>
            <li><span>3</span><div>按 <kbd>Win</kbd> + <kbd>Space</kbd> 切换输入法。</div></li>
            <li><span>4</span><div>韩语状态下按右侧 <kbd>Alt</kbd> 可切换韩／英。</div></li>
          </ol>
          <details><summary>查看韩文键盘对应</summary><div className="keyboard-map"><code>ㅂ q</code><code>ㅈ w</code><code>ㄷ e</code><code>ㄱ r</code><code>ㅅ t</code><code>ㅛ y</code><code>ㅕ u</code><code>ㅑ i</code><code>ㅐ o</code><code>ㅔ p</code><code>ㅁ a</code><code>ㄴ s</code><code>ㅇ d</code><code>ㄹ f</code><code>ㅎ g</code><code>ㅗ h</code><code>ㅓ j</code><code>ㅏ k</code><code>ㅣ l</code><code>ㅋ z</code><code>ㅌ x</code><code>ㅊ c</code><code>ㅍ v</code><code>ㅠ b</code><code>ㅜ n</code><code>ㅡ m</code></div><p>紧音使用 Shift + 对应字母，例如 ㄲ、ㄸ、ㅃ、ㅆ、ㅉ。</p></details>
          <p className="privacy-note">无需安装第三方打字插件，输入内容只保存在当前页面。</p>
        </aside>
      </div>
    </div>
  )
}
