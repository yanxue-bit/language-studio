import { useState } from 'react'
import { ArrowRight, AudioLines, BookOpenText, Brain, CalendarDays, Clock3, Keyboard, Map, MessagesSquare, PackageOpen, Sparkles, Target } from 'lucide-react'
import { grammarData, jamoData, vocabularyData, weeklyPlan } from '@/data/korean'
import type { PageId, StudyProgress } from '@/types/study'
import { ProgressLine } from '@/components/common'

interface DashboardProps {
  progress: StudyProgress
  navigate: (page: PageId) => void
}

const quickActions: { id: PageId; title: string; description: string; icon: typeof Brain }[] = [
  { id: 'hangul', title: '四十音闪卡', description: '3 分钟快速复核', icon: Brain },
  { id: 'grammar', title: '语法地图', description: '从句子骨架向外扩展', icon: Map },
  { id: 'dialogue', title: '场景对话', description: '把知识点放进真实语境', icon: MessagesSquare },
  { id: 'typing', title: '韩文打字', description: '熟悉键盘与完整句子', icon: Keyboard },
]

export default function Dashboard({ progress, navigate }: DashboardProps) {
  const jamoKnown = Object.values(progress.jamoRatings).filter((value) => value === 'known').length
  const vocabKnown = Object.values(progress.vocabRatings).filter((value) => value === 'known').length
  const totalDone = jamoKnown + vocabKnown + progress.grammarDone.length
  const totalItems = jamoData.length + vocabularyData.length + grammarData.length
  const [day] = useState(() => Math.min(90, Math.max(1, Math.floor((Date.now() - new Date(progress.startDate).getTime()) / 86400000) + 1)))
  const minutes = Math.floor(progress.studySeconds / 60)

  return (
    <div className="dashboard-page">
      <section className="welcome-panel">
        <div className="welcome-copy">
          <div className="page-eyebrow"><Sparkles size={14} />90 天基础沟通计划</div>
          <h1>大王，今天从一句韩语开始。</h1>
          <p>四十音已经背完，接下来不再重复堆字母。把发音放进单词，把单词放进句子，再把句子放进真实场景。</p>
          <div className="welcome-actions">
            <button className="primary-button" onClick={() => navigate('grammar')}>继续搭建语法体系<ArrowRight size={17} /></button>
            <button className="text-button" onClick={() => navigate('vocabulary')}>先刷一组单词</button>
          </div>
        </div>
        <div className="goal-dial" aria-label={`90 天计划第 ${day} 天`}>
          <span>DAY</span>
          <strong>{String(day).padStart(2, '0')}</strong>
          <small>/ 90</small>
        </div>
        <div className="hangul-watermark" aria-hidden="true">한</div>
      </section>

      <section className="metric-grid" aria-label="学习概览">
        <div className="metric-item"><BookOpenText size={19} /><span>已掌握四十音</span><strong>{jamoKnown}<small> / 40</small></strong></div>
        <div className="metric-item"><Brain size={19} /><span>已掌握单词</span><strong>{vocabKnown}<small> / {vocabularyData.length}</small></strong></div>
        <div className="metric-item"><Map size={19} /><span>语法节点</span><strong>{progress.grammarDone.length}<small> / {grammarData.length}</small></strong></div>
        <div className="metric-item"><Clock3 size={19} /><span>今日专注</span><strong>{minutes}<small> 分钟</small></strong></div>
      </section>

      <section className="section-block">
        <div className="section-title-row">
          <div><span className="section-index">快速进入</span><h2>自由学习，不必按顺序解锁</h2></div>
          <span className="muted-text">选择一个此刻最想练的模块</span>
        </div>
        <div className="quick-grid">
          {quickActions.map(({ id, title, description, icon: Icon }) => (
            <button className="quick-item" key={id} onClick={() => navigate(id)}>
              <Icon size={23} />
              <span><strong>{title}</strong><small>{description}</small></span>
              <ArrowRight size={17} />
            </button>
          ))}
        </div>
      </section>

      <div className="dashboard-columns">
        <section className="section-block roadmap-block">
          <div className="section-title-row">
            <div><span className="section-index">12 周路线</span><h2>从拼读到基础沟通</h2></div>
            <CalendarDays size={22} />
          </div>
          <div className="roadmap-list">
            {weeklyPlan.slice(0, 4).map((item, index) => (
              <div className="roadmap-row" key={item.week}>
                <span className={index === 0 ? 'week-dot current' : 'week-dot'}>{index + 1}</span>
                <div><small>{item.week}</small><strong>{item.focus}</strong><p>{item.detail}</p></div>
              </div>
            ))}
          </div>
          <button className="soft-button roadmap-button" onClick={() => navigate('resources')}>查看完整 90 天计划<ArrowRight size={16} /></button>
        </section>

        <aside className="today-panel">
          <div className="today-icon"><Target size={24} /></div>
          <span className="section-index">今日建议</span>
          <h2>20 分钟组合练习</h2>
          <ol className="routine-list">
            <li><span>05</span>四十音闪卡复核</li>
            <li><span>07</span>学习一个语法分支</li>
            <li><span>05</span>记忆 8 个场景单词</li>
            <li><span>03</span>朗读并打出一个句子</li>
          </ol>
          <div className="overall-progress">
            <div><span>知识库总进度</span><strong>{Math.round((totalDone / totalItems) * 100)}%</strong></div>
            <ProgressLine value={totalDone} total={totalItems} />
          </div>
          <button className="primary-button full-button" onClick={() => navigate('hangul')}>开始 3 分钟热身<AudioLines size={17} /></button>
          <button className="resource-link" onClick={() => navigate('resources')}><PackageOpen size={16} />打开我的资料包</button>
        </aside>
      </div>
    </div>
  )
}
