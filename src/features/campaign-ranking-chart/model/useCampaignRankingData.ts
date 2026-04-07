import { useMemo, useState } from 'react'
import { useFilteredData } from '@/shared/hooks/useFilteredData'
import { calcCTR, calcCPC, calcROAS } from '@/shared/lib/metrics'
import type { DailyStat } from '@/entities/campaign'

export type RankingMetric = 'ROAS' | 'CTR' | 'CPC'

const METRIC_LABELS: Record<RankingMetric, string> = {
  ROAS: 'ROAS',
  CTR: 'CTR',
  CPC: 'CPC',
}

export function useCampaignRankingData() {
  const { campaigns, dailyStats, isLoading } = useFilteredData()
  const [activeMetric, setActiveMetric] = useState<RankingMetric>('ROAS')

  const chartData = useMemo(() => {
    const statsByCampaign = new Map<string, DailyStat[]>()
    dailyStats.forEach((s) => {
      const list = statsByCampaign.get(s.campaignId) ?? []
      list.push(s)
      statsByCampaign.set(s.campaignId, list)
    })

    const scored = campaigns.map((c) => {
      const stats = statsByCampaign.get(c.id) ?? []
      const agg = stats.reduce(
        (acc, s) => ({
          impressions: acc.impressions + s.impressions,
          clicks: acc.clicks + s.clicks,
          conversions: acc.conversions + s.conversions,
          cost: acc.cost + s.cost,
          conversionsValue: acc.conversionsValue + s.conversionsValue,
        }),
        { impressions: 0, clicks: 0, conversions: 0, cost: 0, conversionsValue: 0 }
      )

      const value =
        activeMetric === 'ROAS'
          ? calcROAS(agg)
          : activeMetric === 'CTR'
            ? calcCTR(agg)
            : calcCPC(agg)

      return { id: c.id, name: c.name, platform: c.platform, value }
    })

    // ROAS/CTR: higher is better; CPC: lower is better (exclude 0 for CPC)
    const sorted =
      activeMetric === 'CPC'
        ? scored.filter((s) => s.value > 0).sort((a, b) => a.value - b.value)
        : scored.sort((a, b) => b.value - a.value)

    return sorted.slice(0, 3)
  }, [campaigns, dailyStats, activeMetric])

  return { chartData, activeMetric, setActiveMetric, metricLabels: METRIC_LABELS, isLoading }
}
