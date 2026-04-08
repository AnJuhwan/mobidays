"use client";

import { Suspense, useState } from "react";
import { GlobalFilter } from "./_components/GlobalFilter";
import { KPISummaryCards } from "./_components/KPISummaryCards";
import { DailyTrendChart } from "./_components/DailyTrendChart/DailyTrendChart";
import { PlatformDonutChart } from "./_components/PlatformDonutChart/PlatformDonutChart";
import { CampaignRankingChart } from "./_components/CampaignRankingChart/CampaignRankingChart";
import { CampaignTable } from "./_components/CampaignTable/CampaignTable";
import { CampaignRegisterModal } from "./_components/CampaignRegisterModal/CampaignRegisterModal";
import { useFilterSync } from "./_hooks/useFilterSync";

/** useSearchParams를 사용하므로 Suspense 경계 안에서만 렌더 */
function FilterSync() {
  useFilterSync();
  return null;
}

export default function DashboardPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <main className="max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-6 space-y-3 sm:space-y-5">
      {/* URL ↔ filterStore 동기화 */}
      <Suspense fallback={null}>
        <FilterSync />
      </Suspense>

      {/* 글로벌 필터 — sticky: 헤더(h-14 + safe-area) 바로 아래 고정 */}
      <div className="sticky top-12 sm:top-14 z-30 -mx-3 sm:-mx-6 px-3 sm:px-6 pb-3 bg-slate-50/95 backdrop-blur-sm supports-backdrop-filter:bg-slate-50/80">
        <GlobalFilter />
      </div>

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
  );
}
