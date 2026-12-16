import { useMemo, useState } from 'react'
import { ChevronDown, Clapperboard, Search, Star } from 'lucide-react'
import { dramaRecommendations } from '@/data/explore'
import { PageHeader } from '@/components/common'

export default function DramaRecommendations() {
  const [query, setQuery] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(dramaRecommendations[0]?.id ?? null)
  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    if (!keyword) return dramaRecommendations
    return dramaRecommendations.filter((drama) => [
      drama.title,
      drama.original,
      drama.director,
      ...drama.cast,
      ...drama.genres,
    ].join(' ').toLowerCase().includes(keyword))
  }, [query])

  return (
    <div className="drama-page">
      <PageHeader
        eyebrow="DISCOVER · K-DRAMA"
        title="韩剧推荐"
        description="从近期热门到高分经典，按自己的兴趣自由选片。点击卡片即可在当前页面展开剧情简介与基础资料，不跳转，也不提供播放功能。"
        action={<div className="drama-total"><Clapperboard size={20} /><strong>{dramaRecommendations.length}</strong><span>部精选剧目</span></div>}
      />
      <label className="search-field drama-search">
        <Search size={17} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索剧名、韩文原名、演员或类型" aria-label="搜索韩剧" />
      </label>
      <p className="drama-rating-note">评分核对日期：2026 年 12 月 15 日。评分会随评价变化，剧目顺序不代表排名。</p>
      {filtered.length ? (
        <div className="drama-grid">
          {filtered.map((drama) => {
            const expanded = expandedId === drama.id
            const order = dramaRecommendations.findIndex((item) => item.id === drama.id) + 1
            const detailsId = `drama-details-${drama.id}`
            const triggerId = `drama-trigger-${drama.id}`
            return (
              <article className={`drama-card${expanded ? ' expanded' : ''}${drama.id === dramaRecommendations[0]?.id ? ' featured' : ''}`} key={drama.id}>
                <button
                  id={triggerId}
                  type="button"
                  className="drama-card-toggle"
                  aria-expanded={expanded}
                  aria-controls={detailsId}
                  aria-label={`${expanded ? '收起' : '展开'}《${drama.title}》详情`}
                  onClick={() => setExpandedId((current) => current === drama.id ? null : drama.id)}
                >
                  <span className="drama-index" aria-hidden="true">{String(order).padStart(2, '0')}</span>
                  <span className="drama-card-copy">
                    <span className="drama-card-kicker">{drama.badge ? `${drama.badge} · ` : ''}K-DRAMA · {drama.firstAired.slice(0, 4)}</span>
                    <span className="drama-title">{drama.title}</span>
                    <span className="drama-original" lang="ko">{drama.original}</span>
                    <span className="drama-genre-line">{drama.genres.join(' · ')}</span>
                  </span>
                  <span className="drama-rating">
                    <Star size={19} fill={drama.rating === null ? 'none' : 'currentColor'} />
                    <span><strong>{drama.rating === null ? '暂无评分' : drama.rating.toFixed(1)}</strong><small>豆瓣评分</small></span>
                  </span>
                  <span className="drama-card-action">{expanded ? '收起详情' : '展开详情'}<ChevronDown size={17} aria-hidden="true" /></span>
                </button>
                {expanded && (
                  <div className="drama-details" id={detailsId} role="region" aria-labelledby={triggerId}>
                    <p className="drama-summary">{drama.summary}</p>
                    <dl className="drama-facts">
                      <div><dt>导演</dt><dd>{drama.director}</dd></div>
                      <div className="drama-fact-wide"><dt>主演</dt><dd>{drama.cast.join(' / ')}</dd></div>
                      <div><dt>集数</dt><dd>{drama.episodes} 集</dd></div>
                      <div><dt>韩国首播</dt><dd>{drama.firstAired}</dd></div>
                      <div><dt>类型</dt><dd>{drama.genres.join(' · ')}</dd></div>
                      <div><dt>播出平台</dt><dd>{drama.network}</dd></div>
                    </dl>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <div className="empty-state large"><Search size={30} /><strong>没有找到这部剧</strong><p>试试演员、类型、韩文原名或更短的关键词。</p><button className="soft-button" onClick={() => setQuery('')}>查看全部剧目</button></div>
      )}
    </div>
  )
}
