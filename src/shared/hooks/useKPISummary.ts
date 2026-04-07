import { useMemo } from 'react'
import { useFilteredData } from './useFilteredData'
import { calcROAS } from '@/shared/lib/metrics'

export interface KPISummary {
  totalCost: number
  totalImpressions: number
  totalClicks: number
  roas: number
  campaignCount: number
  isLoading: boolean
}

export function useKPISummary(): KPISummary {
  const { campaigns, dailyStats, isLoading } = useFilteredData()

  const summary = useMemo(() => {
    const agg = dailyStats.reduce(
      (acc, s) => ({
        cost: acc.cost + s.cost,
        impressions: acc.impressions + s.impressions,
        clicks: acc.clicks + s.clicks,
        conversions: acc.conversions + s.conversions,
        conversionsValue: acc.conversionsValue + s.conversionsValue,
      }),
      { cost: 0, impressions: 0, clicks: 0, conversions: 0, conversionsValue: 0 }
    )

    return {
      totalCost: agg.cost,
      totalImpressions: agg.impressions,
      totalClicks: agg.clicks,
      roas: calcROAS(agg),
      campaignCount: campaigns.length,
    }
  }, [campaigns, dailyStats])

  return { ...summary, isLoading }
}
