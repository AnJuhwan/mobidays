export interface AggregatedStats {
  impressions: number
  clicks: number
  conversions: number
  cost: number
  conversionsValue: number
}

export function calcCTR(stats: AggregatedStats): number {
  if (stats.impressions === 0) return 0
  return (stats.clicks / stats.impressions) * 100
}

export function calcCPC(stats: AggregatedStats): number {
  if (stats.clicks === 0) return 0
  return stats.cost / stats.clicks
}

export function calcROAS(stats: AggregatedStats): number {
  if (stats.cost === 0) return 0
  return (stats.conversionsValue / stats.cost) * 100
}

export function aggregateStats(statsList: AggregatedStats[]): AggregatedStats {
  return statsList.reduce(
    (acc, s) => ({
      impressions: acc.impressions + s.impressions,
      clicks: acc.clicks + s.clicks,
      conversions: acc.conversions + s.conversions,
      cost: acc.cost + s.cost,
      conversionsValue: acc.conversionsValue + s.conversionsValue,
    }),
    { impressions: 0, clicks: 0, conversions: 0, cost: 0, conversionsValue: 0 }
  )
}
