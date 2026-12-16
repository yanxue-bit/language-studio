import { createContext, useContext, useState, type ReactNode } from 'react'
import { Eye } from 'lucide-react'
import type { TranslationLanguage } from '@/types/study'

interface Preferences {
  language: TranslationLanguage
  visible: boolean
  setVisible: (visible: boolean) => void
}

const TranslationContext = createContext<Preferences>({ language: 'zh', visible: false, setVisible: () => undefined })

export function TranslationProvider({ language, visible, setVisible, children }: Preferences & { children: ReactNode }) {
  return <TranslationContext.Provider value={{ language, visible, setVisible }}>{children}</TranslationContext.Provider>
}

export function Translation({ zh, en, className = '' }: { zh: string; en?: string; className?: string }) {
  const { language, visible } = useContext(TranslationContext)
  const [locallyVisible, setLocallyVisible] = useState(false)
  const shown = visible || locallyVisible
  const content = language === 'zh' ? zh : en || 'English translation is being prepared for this item.'

  if (!shown) {
    return <button type="button" className={`translation-peek ${className}`} onClick={(event) => { event.stopPropagation(); setLocallyVisible(true) }} onKeyDown={(event) => event.stopPropagation()}><Eye size={12} />{language === 'zh' ? '显示中文译文' : 'Show English translation'}</button>
  }
  return <p className={`translation-text ${className}`} lang={language === 'en' ? 'en' : 'zh-CN'}>{content}</p>
}

export function InlineTranslation({ zh, en, className = '' }: { zh: string; en?: string; className?: string }) {
  const { language, visible } = useContext(TranslationContext)
  if (!visible) return null
  const content = language === 'zh' ? zh : en || 'English translation is being prepared for this item.'
  return <small className={`translation-text ${className}`} lang={language === 'en' ? 'en' : 'zh-CN'}>{content}</small>
}
