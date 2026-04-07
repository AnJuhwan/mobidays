'use client'

import { useState } from 'react'
import { GlobalFilter } from './_components/GlobalFilter'
import { DailyTrendChart } from '@/features/daily-trend-chart/ui/DailyTrendChart'
import { PlatformDonutChart } from '@/features/platform-donut-chart/ui/PlatformDonutChart'
import { CampaignRankingChart } from '@/features/campaign-ranking-chart/ui/CampaignRankingChart'
import { CampaignTable } from '@/features/campaign-table/ui/CampaignTable'
import { CampaignRegisterModal } from '@/features/campaign-register/ui/CampaignRegisterModal'

export default function DashboardPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <div className="max-w-screen-xl mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">캠페인 대시보드</h1>
      </div>

      {/* 글로벌 필터 */}
      <GlobalFilter />

      {/* 차트 영역 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DailyTrendChart />
        </div>
        <div className="space-y-6">
          <PlatformDonutChart />
          <CampaignRankingChart />
        </div>
      </div>

      {/* 캠페인 테이블 */}
      <CampaignTable onRegister={() => setIsModalOpen(true)} />

      {/* 등록 모달 */}
      <CampaignRegisterModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  )
}
