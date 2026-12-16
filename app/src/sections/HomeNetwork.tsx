import type { PageId } from '@/types/study'

export default function HomeNetwork({ koreanName, navigate }: { koreanName: string; navigate: (page: PageId) => void }) {
  return (
    <section className="home-network" aria-label="韩语学习首页">
      <button className="home-network-center" onClick={() => navigate('calendar')} aria-label="打开我的韩语学习日历">
        <h1 lang="ko">안녕하세요, <strong>{koreanName}</strong>님</h1>
      </button>
    </section>
  )
}
