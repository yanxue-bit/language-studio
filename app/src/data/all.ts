import { expressionData as baseExpressions, grammarData as baseGrammar, vocabularyData as baseVocabulary } from './korean'
import { additionalExpressions, additionalGrammar, additionalVocabulary } from './expanded'
import { netdiskExpressions, netdiskVocabulary } from './netdisk'

export * from './korean'
export const vocabularyData = [...baseVocabulary, ...additionalVocabulary, ...netdiskVocabulary]
export const grammarData = [...baseGrammar, ...additionalGrammar]
export const expressionData = [...baseExpressions, ...additionalExpressions, ...netdiskExpressions]
