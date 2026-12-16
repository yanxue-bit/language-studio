import type { GoalId } from '@/data/goals'

export type PageId =
  | 'dashboard'
  | 'hangul'
  | 'grammar'
  | 'vocabulary'
  | 'applications'
  | 'topik'
  | 'typing'
  | 'dialogue'
  | 'resources'
  | 'calendar'
  | 'dramas'
  | 'travel'
  | 'admin'

export type Rating = 'learning' | 'known'
export type TranslationLanguage = 'zh' | 'en'

export interface StudyProgress {
  startDate: string
  studyDate: string
  studySeconds: number
  studyHistory: Record<string, number>
  dailyGoal: number
  goal: GoalId
  translationLanguage: TranslationLanguage
  showTranslations: boolean
  jamoRatings: Record<string, Rating>
  vocabRatings: Record<string, Rating>
  grammarDone: string[]
  dialogueDone: string[]
  topikAnswers: Record<string, number>
}
