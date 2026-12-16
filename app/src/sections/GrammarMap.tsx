import { useMemo, useState, type Dispatch, type SetStateAction } from 'react'
import { AlertCircle, Check, CheckCircle2, ChevronRight, GitBranch, Search } from 'lucide-react'
import { grammarData as rawGrammarData } from '@/data/all'
import { englishText } from '@/data/english'
import type { LearningGoal } from '@/data/goals'
import type { StudyProgress } from '@/types/study'
import { DoneBadge, PageHeader, SpeakButton } from '@/components/common'
import { Translation } from '@/components/Translation'
import { formatGrammarPoint } from '@/lib/grammarNotation'

const grammarData = rawGrammarData.map(formatGrammarPoint)

interface Props {
  goal: LearningGoal
  progress: StudyProgress
  setProgress: Dispatch<SetStateAction<StudyProgress>>
}

const baseBranches = ['句子骨架', '助词系统', '时态与敬语', '否定与能力', '句子连接'] as const
const levels = ['全部难度', '入门', '基础', '进阶'] as const
const positions = [{ x: 50, y: 9 }, { x: 88, y: 39 }, { x: 73, y: 83 }, { x: 27, y: 83 }, { x: 12, y: 39 }]
const subgroupById: Record<string, string> = {
  g01: '句子结构', g02: '判断句', g20: '判断句', g19: '存在句', g21: '存在句', g42: '名词修饰',
  g04: '核心格助词', g05: '核心格助词', g06: '核心格助词', g09: '添加与限定', g26: '添加与限定', g27: '添加与限定', g28: '添加与限定',
  g07: '地点与时间', g08: '地点与时间', g24: '地点与时间', g22: '共同与比较', g23: '共同与比较', g25: '共同与比较',
  g03: '现在与过去', g10: '现在与过去', g11: '将来与推测', g45: '将来与推测', g12: '敬语与请求', g44: '敬语与请求', g48: '敬语与请求', g29: '经验与变化', g30: '经验与变化', g43: '经验与变化',
  g13: '一般否定', g14: '能力与可能', g15: '能力与可能', g46: '能力与可能', g35: '义务与禁止', g36: '义务与禁止',
  g16: '并列与选择', g40: '并列与选择', g17: '原因与条件', g38: '原因与条件', g39: '原因与条件', g37: '原因与条件', g18: '转折与让步',
  g31: '意图与计划', g32: '意图与计划', g33: '动作先后', g34: '动作先后', g41: '动作先后', g47: '引用与转述',
}
const subgroup = (id: string, branch: string) => subgroupById[id] ?? `${branch}综合`

export default function GrammarMap({ goal, progress, setProgress }: Props) {
  const [selectedId, setSelectedId] = useState('g01')
  const [selectedBranch, setSelectedBranch] = useState('')
  const [selectedSubgroup, setSelectedSubgroup] = useState('全部')
  const [level, setLevel] = useState<(typeof levels)[number]>('全部难度')
  const [query, setQuery] = useState('')
  const selected = grammarData.find((item) => item.id === selectedId) ?? grammarData[0]
  const levelNumber = level === '入门' ? 1 : level === '基础' ? 2 : level === '进阶' ? 3 : null
  const branches = [...baseBranches].sort((a, b) => {
    const aIndex = goal.grammarBranches.indexOf(a)
    const bIndex = goal.grammarBranches.indexOf(b)
    return (aIndex < 0 ? 99 : aIndex) - (bIndex < 0 ? 99 : bIndex)
  })
  const visibleData = useMemo(() => grammarData.filter((item) => {
    const matchesLevel = !levelNumber || item.level === levelNumber
    const text = `${item.title}${item.korean}${item.summary}`.toLowerCase()
    return matchesLevel && text.includes(query.toLowerCase())
  }), [levelNumber, query])
  const branchItems = visibleData.filter((item) => (!selectedBranch || item.branch === selectedBranch) && (selectedSubgroup === '全部' || subgroup(item.id, item.branch) === selectedSubgroup))
  const subgroups = selectedBranch ? Array.from(new Set(grammarData.filter((item) => item.branch === selectedBranch).map((item) => subgroup(item.id, item.branch)))) : []

  const chooseBranch = (branch: string) => {
    setSelectedBranch((current) => current === branch ? '' : branch)
    setSelectedSubgroup('全部')
  }
  const chooseSubgroup = (name: string) => {
    setSelectedSubgroup(name)
    const first = grammarData.find((item) => item.branch === selectedBranch && (name === '全部' || subgroup(item.id, item.branch) === name))
    if (first) setSelectedId(first.id)
  }
  const toggleDone = () => setProgress((old) => ({ ...old, grammarDone: old.grammarDone.includes(selected.id) ? old.grammarDone.filter((id) => id !== selected.id) : [...old.grammarDone, selected.id] }))

  return (
    <div>
      <PageHeader eyebrow="02 · GRAMMAR SYSTEM" title="语法体系地图" description="从五个放射分支进入细分子类目，再打开具体节点。推荐顺序只作学习提示，不会锁住任何内容。" action={<div className="grammar-count"><strong>{progress.grammarDone.length}</strong><span>/ {grammarData.length} 个节点已掌握</span></div>} />
      <div className="grammar-toolbar"><label className="search-field"><Search size={17} /><input value={query} onChange={(event) => { setQuery(event.target.value); setSelectedBranch(''); setSelectedSubgroup('全部') }} placeholder="搜索语法、形式或中文说明" aria-label="搜索语法" /></label><div className="filter-bar compact" role="tablist" aria-label="难度筛选">{levels.map((item) => <button role="tab" aria-selected={level === item} className={level === item ? 'filter-chip active' : 'filter-chip'} onClick={() => setLevel(item)} key={item}>{item}</button>)}</div></div>

      <section className="grammar-radial-panel" aria-label="放射状语法分类图">
        <div className="grammar-radial-map">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{branches.map((branch, index) => {
            const point = positions[baseBranches.indexOf(branch)]
            const bend = index % 2 ? -7 : 7
            return <path className={selectedBranch === branch ? 'active' : ''} key={branch} d={`M 50 50 Q ${(50 + point.x) / 2 + bend} ${(50 + point.y) / 2} ${point.x} ${point.y}`} />
          })}</svg>
          <button className="grammar-radial-root" onClick={() => { setSelectedBranch(''); setSelectedSubgroup('全部') }}><GitBranch size={20} /><strong>{selectedBranch || '韩语语法'}</strong><span>{visibleData.length} 个可见节点</span></button>
          {branches.map((branch) => {
            const point = positions[baseBranches.indexOf(branch)]
            const count = visibleData.filter((item) => item.branch === branch).length
            const recommended = goal.grammarBranches[0] === branch
            return <button key={branch} className={`${selectedBranch === branch ? 'grammar-radial-node active' : 'grammar-radial-node'}${recommended ? ' recommended' : ''}`} style={{ left: `${point.x}%`, top: `${point.y}%` }} onClick={() => chooseBranch(branch)}><strong>{branch}</strong><small>{count} 节点{recommended ? ' · 推荐起点' : ''}</small></button>
          })}
        </div>
        {selectedBranch && <div className="grammar-subgroups"><span>{selectedBranch}的子类目</span><div>{['全部', ...subgroups].map((name) => <button className={selectedSubgroup === name ? 'active' : ''} key={name} onClick={() => chooseSubgroup(name)}>{name}</button>)}</div></div>}
      </section>

      <div className="grammar-layout expanded">
        <section className="grammar-map-panel" aria-label="语法节点列表">
          <div className="panel-heading"><div><span className="section-index">知识节点</span><h2>{selectedBranch || '全部语法'}{selectedSubgroup !== '全部' ? ` · ${selectedSubgroup}` : ''}</h2></div><span>{branchItems.length} 个</span></div>
          <div className="grammar-node-grid">{branchItems.map((item) => <button key={item.id} className={selected.id === item.id ? 'grammar-node active' : 'grammar-node'} onClick={() => setSelectedId(item.id)}><span className={`level-mark level-${item.level}`}>{item.level === 1 ? '入门' : item.level === 2 ? '基础' : '进阶'}</span><span><strong>{item.title}</strong><small>{item.korean}</small><em>{subgroup(item.id, item.branch)}</em></span>{progress.grammarDone.includes(item.id) ? <CheckCircle2 className="node-check" size={18} /> : <ChevronRight size={17} />}</button>)}</div>
          {!branchItems.length && <div className="empty-state"><Search size={28} /><strong>没有匹配的语法节点</strong><p>试试更短的关键词或切换难度。</p><button className="soft-button" onClick={() => { setQuery(''); setLevel('全部难度'); setSelectedBranch(''); setSelectedSubgroup('全部') }}>清除筛选</button></div>}
        </section>
        <article className="grammar-detail" key={selected.id}>
          <div className="detail-topline"><span className={`level-pill level-${selected.level}`}>{selected.level === 1 ? '入门' : selected.level === 2 ? '基础' : '进阶'} · {selected.branch} · {subgroup(selected.id, selected.branch)}</span>{progress.grammarDone.includes(selected.id) && <DoneBadge />}</div>
          <h2>{selected.title}</h2><div className="grammar-formula">{selected.korean}</div><p className="detail-summary">{selected.summary}</p>
          <section className="grammar-section"><span className="section-index">变形与结构</span><code>{selected.form}</code></section>
          <section className="grammar-example"><div className="example-heading"><span className="section-index">放进句子</span><SpeakButton text={selected.example} /></div><strong lang="ko">{selected.example}</strong><Translation zh={selected.exampleZh} en={englishText(selected.example)} /></section>
          <div className="pitfall-note"><AlertCircle size={19} /><div><strong>易错提醒</strong><p>{selected.pitfall}</p></div></div>
          <button className={progress.grammarDone.includes(selected.id) ? 'known-button full-button' : 'primary-button full-button'} onClick={toggleDone}><Check size={17} />{progress.grammarDone.includes(selected.id) ? '已掌握，点击取消标记' : '我已经理解这个节点'}</button>
          <div className="related-nodes"><span>同一分支</span>{grammarData.filter((item) => item.branch === selected.branch && item.id !== selected.id).slice(0, 3).map((item) => <button onClick={() => setSelectedId(item.id)} key={item.id}>{item.title}<ChevronRight size={14} /></button>)}</div>
        </article>
      </div>
    </div>
  )
}
