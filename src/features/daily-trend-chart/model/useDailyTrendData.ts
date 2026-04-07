import { useMemo, useState } from 'react'
import { useFilteredData } from '@/shared/hooks/useFilteredData'
import { format } from 'date-fns'

export type TrendMetric = 'impressions' | 'clicks'

const METRIC_LABELS: Record<TrendMetric, string> = {
  impressions: '노출수',
  clicks: '클릭수',
}

export function useDailyTrendData() {
  const { dailyStats, isLoading, isError } = useFilteredData()
  const [activeMetrics, setActiveMetrics] = useState<Set<TrendMetric>>(
    new Set(['impressions', 'clicks'])
  )

  const toggleMetric = (metric: TrendMetric) => {
    setActiveMetrics((prev) => {
      if (prev.has(metric) && prev.size === 1) return prev // min 1 required
      const next = new Set(prev)
      if (next.has(metric)) {
        next.delete(metric)
      } else {
        next.add(metric)
      }
      return next
    })
  }

  const chartData = useMemo(() => {
    const grouped: Record<string, { impressions: number; clicks: number }> = {}
    dailyStats.forEach((s) => {
      if (!grouped[s.date]) grouped[s.date] = { impressions: 0, clicks: 0 }
      grouped[s.date].impressions += s.impressions
      grouped[s.date].clicks += s.clicks
    })
    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, vals]) => ({
        date: format(new Date(date + 'T00:00:00'), 'MM/dd'),
        ...vals,
      }))
  }, [dailyStats])

  return { chartData, activeMetrics, toggleMetric, metricLabels: METRIC_LABELS, isLoading, isError }
}
