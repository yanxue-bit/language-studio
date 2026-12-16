let cachedVoices: SpeechSynthesisVoice[] = []

const refreshVoices = () => {
  if (!('speechSynthesis' in window)) return
  cachedVoices = window.speechSynthesis.getVoices()
}

if ('speechSynthesis' in window) {
  refreshVoices()
  window.speechSynthesis.onvoiceschanged = refreshVoices
}

const buildUtterance = (text: string, rate: number) => {
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ko-KR'
  utterance.rate = rate
  utterance.pitch = 1
  if (!cachedVoices.length) refreshVoices()
  const koreanVoice = cachedVoices.find((voice) => voice.lang.toLowerCase().startsWith('ko'))
  if (koreanVoice) utterance.voice = koreanVoice
  return utterance
}

export function speakKorean(text: string, rate = 0.86) {
  if (!('speechSynthesis' in window)) return false

  const synth = window.speechSynthesis
  synth.cancel()
  // iOS Safari may leave the queue paused; resume before queuing a new utterance.
  synth.resume()
  synth.speak(buildUtterance(text, rate))

  // iOS can silently drop an utterance spoken immediately after cancel(); retry once with a fresh one.
  window.setTimeout(() => {
    if (!synth.speaking && !synth.pending) synth.speak(buildUtterance(text, rate))
  }, 160)

  return true
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
}
