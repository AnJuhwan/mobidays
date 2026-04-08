'use client'

import { useKPISummary } from '../_hooks/useKPISummary'
import { formatKRW, formatNumber, formatPercent } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

interface CardProps {
  label: string
  value: string
  sub: string
  icon: React.ReactNode
  accent: string
  iconColor: string
  isLoading: boolean
}

function KPICard({ label, value, sub, icon, accent, iconColor, isLoading }: CardProps) {
  return (
    <div className="bg-card rounded-xl border border-border shadow-xs p-3 sm:p-5 flex items-center gap-2.5 sm:gap-4">
      <div className={cn('w-9 h-9 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0', accent)}>
        <span className={iconColor}>{icon}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] sm:text-xs font-medium text-muted-foreground mb-0.5 truncate">{label}</p>
        {isLoading ? (
          <div className="h-5 w-16 bg-muted animate-pulse rounded mb-0.5" />
        ) : (
          <p className="text-base sm:text-xl font-bold text-foreground truncate">{value}</p>
        )}
        <p className="text-[10px] sm:text-xs text-muted-foreground/70 mt-0.5 truncate">{sub}</p>
      </div>
    </div>
  )
}

export function KPISummaryCards() {
  const { totalCost, totalImpressions, totalClicks, roas, campaignCount, isLoading } =
    useKPISummary()

  const cards: Omit<CardProps, 'isLoading'>[] = [
    {
      label: '총 집행 금액',
      value: formatKRW(totalCost),
      sub: `캠페인 ${campaignCount}개 기준`,
      accent: 'bg-blue-50',
      iconColor: 'text-blue-600',
      icon: (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33" />
        </svg>
      ),
    },
    {
      label: '총 노출수',
      value: formatNumber(totalImpressions),
      sub: '필터 기간 합산',
      accent: 'bg-violet-50',
      iconColor: 'text-violet-600',
      icon: (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        </svg>
      ),
    },
    {
      label: '총 클릭수',
      value: formatNumber(totalClicks),
      sub: `CTR ${totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : '0.00'}%`,
      accent: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      icon: (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672 13.684 16.6m0 0-2.51 2.225.569-9.47 5.227 7.917-3.286-.672ZM12 2.25V4.5m5.834.166-1.591 1.591M20.25 10.5H18M7.757 14.743l-1.59 1.59M6 10.5H3.75m4.007-4.243-1.59-1.59" />
        </svg>
      ),
    },
    {
      label: '평균 ROAS',
      value: formatPercent(roas, 0),
      sub: '전환가치 / 집행비용',
      accent: 'bg-amber-50',
      iconColor: 'text-amber-600',
      icon: (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
        </svg>
      ),
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((card) => (
        <KPICard key={card.label} {...card} isLoading={isLoading} />
      ))}
    </div>
  )
}
