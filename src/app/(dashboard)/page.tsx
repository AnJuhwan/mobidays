'use client'

import { useState } from 'react'
import { GlobalFilter } from './_components/GlobalFilter'
import { KPISummaryCards } from './_components/KPISummaryCards'
import { DailyTrendChart } from '@/features/daily-trend-chart/ui/DailyTrendChart'
import { PlatformDonutChart } from '@/features/platform-donut-chart/ui/PlatformDonutChart'
import { CampaignRankingChart } from '@/features/campaign-ranking-chart/ui/CampaignRankingChart'
import { CampaignTable } from '@/features/campaign-table/ui/CampaignTable'
import { CampaignRegisterModal } from '@/features/campaign-register/ui/CampaignRegisterModal'

export default function DashboardPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5">
      {/* 글로벌 필터 */}
      <GlobalFilter />

      {/* KPI 요약 카드 */}
      <KPISummaryCards />

      {/* 일별 추이 — 전체 너비 */}
      <DailyTrendChart />

      {/* 플랫폼 성과 + 캠페인 랭킹 — 50/50 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <PlatformDonutChart />
        <CampaignRankingChart />
      </div>

      {/* 캠페인 테이블 */}
      <CampaignTable onRegister={() => setIsModalOpen(true)} />

      {/* 등록 모달 */}
      <CampaignRegisterModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </main>
  )
}
