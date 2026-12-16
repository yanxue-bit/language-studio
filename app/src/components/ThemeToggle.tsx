import { Moon, Sun } from 'lucide-react'

export type ThemeMode = 'light' | 'dark'

export default function ThemeToggle({ theme, onToggle }: { theme: ThemeMode; onToggle: () => void }) {
  const nextTheme = theme === 'light' ? 'dark' : 'light'
  const label = nextTheme === 'dark' ? '切换到深色模式' : '切换到浅色模式'

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={nextTheme === 'dark' ? '深色模式：酒红、纯黑与灰蓝' : '浅色护眼模式：米黄与柔和绿'}
    >
      {nextTheme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}
      <span>{nextTheme === 'dark' ? '深色模式' : '浅色模式'}</span>
    </button>
  )
}
