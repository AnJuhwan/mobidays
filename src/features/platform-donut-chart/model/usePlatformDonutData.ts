import { useMemo, useState } from 'react'
import { useFilteredData } from '@/shared/hooks/useFilteredData'
import { useFilterStore } from '@/shared/store/filterStore'
import type { Platform } from '@/entities/campaign'

export type DonutMetric = 'cost' | 'impressions' | 'clicks' | 'conversions'

const METRIC_LABELS: Record<DonutMetric, string> = {
  cost: '비용',
  impressions: '노출수',
  clicks: '클릭수',
  conversions: '전환수',
}

const PLATFORM_COLORS: Record<Platform, string> = {
  Google: '#4285f4',   // Google Blue
  Meta:   '#a855f7',   // Purple — Google Blue와 명확히 구별
  Naver:  '#03c75a',   // Naver Green
}

export function usePlatformDonutData() {
  const { campaigns, dailyStats, isLoading } = useFilteredData()
  const { platforms, togglePlatform } = useFilterStore()
  const [activeMetric, setActiveMetric] = useState<DonutMetric>('cost')

  const chartData = useMemo(() => {
    const platformStats: Record<Platform, number> = { Google: 0, Meta: 0, Naver: 0 }
    const campaignPlatformMap = new Map(campaigns.map((c) => [c.id, c.platform]))

    dailyStats.forEach((s) => {
      const platform = campaignPlatformMap.get(s.campaignId)
      if (!platform) return
      platformStats[platform] += s[activeMetric]
    })

    const total = Object.values(platformStats).reduce((sum, v) => sum + v, 0)

    return (Object.entries(platformStats) as [Platform, number][])
      .filter(([, value]) => value > 0)
      .map(([platform, value]) => ({
        platform,
        value,
        percent: total > 0 ? (value / total) * 100 : 0,
        color: PLATFORM_COLORS[platform],
        isActive: platforms.includes(platform),
      }))
  }, [campaigns, dailyStats, activeMetric, platforms])

  const handlePieClick = (platform: Platform) => {
    togglePlatform(platform)
  }

  return {
    chartData,
    activeMetric,
    setActiveMetric,
    metricLabels: METRIC_LABELS,
    platformColors: PLATFORM_COLORS,
    handlePieClick,
    isLoading,
  }
}
