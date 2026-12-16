const labels: Record<string, string> = {
  N: '[名词]+',
  V: '[动词]+',
  A: '[形容词]+',
  ADV: '[副词]+',
}

export function formatGrammarNotation(value: string) {
  return value
    .replace(/\bADV\b/g, labels.ADV)
    .replace(/\b([NVA])\b/g, (_, key: string) => labels[key])
    .replace(/\+\s*-\s*/g, '+')
    .replace(/\s*\+\s*/g, '+')
}

export function formatGrammarPoint<T extends { korean: string; form: string }>(point: T): T {
  return { ...point, korean: formatGrammarNotation(point.korean), form: formatGrammarNotation(point.form) }
}
