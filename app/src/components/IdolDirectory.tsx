import { useMemo, useState } from 'react'
import { Search, UsersRound } from 'lucide-react'
import { idolGenerations, idolGroups } from '@/data/kpop'

const generationNames = ['一代', '二代', '三代', '四代', '五代', '六代']

export default function IdolDirectory() {
  const [generation, setGeneration] = useState(1)
  const [gender, setGender] = useState<'男团' | '女团'>('男团')
  const [query, setQuery] = useState('')
  const activeGeneration = idolGenerations.find((item) => item.id === generation) ?? idolGenerations[0]
  const groups = useMemo(() => idolGroups.filter((group) => {
    const searchable = `${group.name}${group.ko}${group.zh}${group.members.map((member) => `${member.zh}${member.ko}`).join('')}`.toLowerCase()
    return group.generation === generation && group.gender === gender && searchable.includes(query.trim().toLowerCase())
  }), [generation, gender, query])

  return (
    <section className="idol-directory" aria-label="K-pop idol 中韩名字名录">
      <div className="idol-intro">
        <div>
          <span className="section-index">IDOL NAME DIRECTORY</span>
          <h2>认识团体，也记住成员的中韩名字</h2>
          <p>现成员、前成员、已故成员与暂停活动身份分别标注；解散团体保留主要活动阵容。中文采用常见译名或通用艺名，阵容核对至 2026 年 12 月。</p>
        </div>
        <span><UsersRound size={18} />{idolGroups.length} 个代表性团体</span>
      </div>
      <div className="idol-generation-tabs" role="tablist" aria-label="偶像代际">
        {idolGenerations.map((item, index) => (
          <button key={item.id} role="tab" aria-selected={generation === item.id} className={generation === item.id ? 'active' : ''} onClick={() => setGeneration(item.id)}>
            <strong>{generationNames[index]}</strong>
            <small>{idolGroups.filter((group) => group.generation === item.id).length} 团</small>
          </button>
        ))}
      </div>
      <div className="idol-filter-row">
        <div className="filter-bar compact" role="tablist" aria-label="团体类型">
          {(['男团', '女团'] as const).map((item) => <button role="tab" aria-selected={gender === item} className={gender === item ? 'filter-chip active' : 'filter-chip'} key={item} onClick={() => setGender(item)}>{item}</button>)}
        </div>
        <label className="search-field"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="在当前分类搜索团体或成员" aria-label="搜索偶像团体或成员" /></label>
      </div>
      <div className="generation-note">
        <strong>{generationNames[generation - 1]} · {activeGeneration.period}</strong>
        <span>{activeGeneration.note}。这里参考出道时期与常见粉丝口径归类；代际并非官方标准，也不用于评价团体成就。</span>
      </div>
      {groups.length ? <div className="idol-group-grid">{groups.map((group) => (
        <article className="idol-group-card" key={group.id}>
          <header>
            <div>
              <span>{group.gender} · {group.debut} 年出道</span>
              <h3>{group.zh}</h3>
              <strong>{group.name}</strong>
              <p lang="ko">{group.ko}</p>
            </div>
          </header>
          {group.membersNote && <p className="idol-members-note">{group.membersNote}</p>}
          <div className="idol-member-table" role="table" aria-label={`${group.name} 成员中韩名字`}>
            <div role="row" className="idol-member-head"><span role="columnheader">中文常用名 / 艺名</span><span role="columnheader">韩文名 / 韩文艺名</span></div>
            {group.members.map((member) => (
              <div role="row" key={`${member.zh}-${member.ko}`}>
                <span role="cell"><span>{member.zh}</span>{member.note && <small className="idol-member-note">{member.note}</small>}</span>
                <strong role="cell" lang="ko">{member.ko}</strong>
              </div>
            ))}
          </div>
        </article>
      ))}</div> : <div className="empty-state large"><Search size={30} /><strong>当前分类没有匹配结果</strong><p>试试成员韩文名，或清除搜索词。</p><button className="soft-button" onClick={() => setQuery('')}>清除搜索</button></div>}
    </section>
  )
}
