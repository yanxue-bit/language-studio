import { lazy, Suspense, useState } from 'react'
import { BookOpen, BusFront, CircleAlert, Info, MapPin, MapPinned, Navigation } from 'lucide-react'
import { travelCommonSense, travelGuideOne, travelGuides, travelPlaces, type TravelGuideSection } from '@/data/explore'
import { englishText } from '@/data/english'
import { PageHeader, SpeakButton } from '@/components/common'
import { Translation } from '@/components/Translation'

const KoreaMap3D = lazy(() => import('@/components/KoreaMap3D'))

type GuideCategory = keyof typeof travelGuides | '攻略一'
const categories: { id: GuideCategory; icon: typeof MapPin; description: string }[] = [
  { id: '地名', icon: MapPin, description: '目的地与地标' },
  { id: '交通', icon: BusFront, description: '地铁、公交与换乘' },
  { id: '常识', icon: Info, description: '十条在韩生活提醒' },
  { id: '攻略一', icon: BookOpen, description: '首尔、大田与釜山 7 日' },
]

function GuideSectionGrid({ sections, className = '' }: { sections: TravelGuideSection[]; className?: string }) {
  return (
    <div className={`itinerary-info-grid ${className}`.trim()}>
      {sections.map((section) => (
        <article key={section.title}>
          <h3>{section.title}</h3>
          <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>
      ))}
    </div>
  )
}

export default function TravelGuide() {
  const [selectedCity, setSelectedCity] = useState('首尔')
  const [category, setCategory] = useState<GuideCategory>('地名')
  const [selectedDay, setSelectedDay] = useState(1)
  const place = travelPlaces.find((item) => item.city === selectedCity) ?? travelPlaces[0]
  const currentDay = travelGuideOne.days.find((item) => item.day === selectedDay) ?? travelGuideOne.days[0]
  const categoryCount = (id: GuideCategory) => {
    if (id === '攻略一') return travelGuideOne.days.length
    if (id === '常识') return travelCommonSense.length
    return travelGuides[id].length
  }

  return (
    <div className="travel-page">
      <PageHeader eyebrow="DISCOVER · KOREA" title="旅行推荐" description="先在互动 3D 海图上认识城市，再按地名、交通、常识和攻略一学习旅行表达、安排行程。所有内容直接开放，点击地图城市即可查看提示。" />
      <section className="travel-map-panel">
        <div className="travel-map-heading"><div><span className="section-index">KOREA AT A GLANCE</span><h2>你想从哪里开始？</h2></div><span><Navigation size={15} />旋转海图，点击城市</span></div>
        <div className="travel-map-layout">
          <div className="korea-map-wrap">
            <Suspense fallback={<div className="korea-map-3d is-loading" data-map-status="loading"><span className="map-loading-label">正在载入 3D 海图…</span></div>}>
              <KoreaMap3D places={travelPlaces} selectedCity={selectedCity} onSelect={setSelectedCity} />
            </Suspense>
          </div>
          <article className="selected-place" key={place.city}><span className="selected-place-icon"><MapPinned size={24} /></span><span>当前城市</span><h3>{place.city}<strong lang="ko">{place.ko}</strong></h3><p>{place.tip}</p><div className="city-buttons">{travelPlaces.map((item) => <button className={selectedCity === item.city ? 'active' : ''} key={item.city} onClick={() => setSelectedCity(item.city)}>{item.city}</button>)}</div></article>
        </div>
      </section>

      <div className="travel-guide-tabs" role="tablist" aria-label="旅行学习分类">
        {categories.map(({ id, icon: Icon, description }) => <button role="tab" aria-selected={category === id} className={category === id ? 'active' : ''} key={id} onClick={() => setCategory(id)}><Icon size={20} /><span><strong>{id}</strong><small>{description}</small></span><b>{categoryCount(id)}</b></button>)}
      </div>

      {category === '常识' && (
        <>
          <section className="travel-common-sense" aria-labelledby="common-sense-title">
            <div className="travel-section-heading"><div><h2 id="common-sense-title">在韩国旅行，先记住这 10 件事</h2><p>把容易忽略的小差异提前知道，路上会从容很多。</p></div><Info size={22} /></div>
            <div className="travel-tips-list">
              {travelCommonSense.map((tip, index) => <article key={tip.title}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{tip.title}</h3><p>{tip.detail}</p></div></article>)}
            </div>
          </section>
          <h2 className="travel-expression-heading">顺便学会这些旅行表达</h2>
        </>
      )}

      {category === '攻略一' ? (
        <section className="itinerary-shell" aria-labelledby="itinerary-title">
          <header className="itinerary-hero">
            <div><span>{travelGuideOne.title}</span><h2 id="itinerary-title">{travelGuideOne.subtitle}</h2><p>{travelGuideOne.summary}</p></div>
            <strong>7<small>天路线</small></strong>
          </header>
          <p className="itinerary-note"><CircleAlert size={18} />{travelGuideOne.note}</p>
          <GuideSectionGrid sections={travelGuideOne.preparations} />
          <GuideSectionGrid sections={travelGuideOne.stays} className="itinerary-stay-grid" />
          <div className="itinerary-route-heading"><div><h2>7 日行程</h2><p>选一天查看，不必按顺序安排。</p></div><span>首尔 4 天 · 大田 1 天 · 釜山 2 天</span></div>
          <div className="itinerary-day-picker" aria-label="选择行程天数">
            {travelGuideOne.days.map((day) => <button key={day.day} className={selectedDay === day.day ? 'active' : ''} aria-pressed={selectedDay === day.day} onClick={() => setSelectedDay(day.day)}><span>DAY {day.day}</span><strong>{day.title}</strong></button>)}
          </div>
          <article className="itinerary-day-panel" key={currentDay.day}>
            <header><span>DAY {currentDay.day}</span><div><h3>{currentDay.title}</h3><p>{currentDay.route}</p></div></header>
            <div className="itinerary-day-sections">{currentDay.sections.map((section) => <section key={section.title}><h4>{section.title}</h4><ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul></section>)}</div>
          </article>
          <div className="itinerary-extras"><div className="itinerary-route-heading"><div><h2>机动时间与备选体验</h2><p>不必全塞进行程，按体力和兴趣取用。</p></div></div><GuideSectionGrid sections={travelGuideOne.extras} /></div>
        </section>
      ) : (
        <div className="travel-expression-grid">{travelGuides[category].map(([ko, zh, example, exampleZh]) => <article className="travel-expression-card" key={ko}><div><span>{category}</span><SpeakButton text={example} compact /></div><h3 lang="ko">{ko}</h3><p>{zh}</p><strong lang="ko">{example}</strong><Translation zh={exampleZh} en={englishText(example)} /></article>)}</div>
      )}
    </div>
  )
}
