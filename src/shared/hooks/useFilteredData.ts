import { useMemo } from 'react'
import { useCampaigns, useDailyStats } from './useCampaigns'
import { useFilterStore } from '@/shared/store/filterStore'
import { isDateInRange } from '@/shared/lib/date'
import type { Campaign, DailyStat } from '@/entities/campaign'

export interface FilteredData {
  campaigns: Campaign[]
  dailyStats: DailyStat[]
  isLoading: boolean
  isError: boolean
}

export function useFilteredData(): FilteredData {
  const { data: campaigns = [], isLoading: cLoading, isError: cError } = useCampaigns()
  const { data: dailyStats = [], isLoading: sLoading, isError: sError } = useDailyStats()
  const { dateFrom, dateTo, statuses, platforms } = useFilterStore()

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      // Platform filter
      if (platforms.length > 0 && !platforms.includes(c.platform)) return false
      // Status filter
      if (statuses.length > 0 && !statuses.includes(c.status)) return false
      // Date range: campaign must overlap with the selected range
      const start = c.startDate || dateFrom
      const end = c.endDate || dateTo
      const campaignStart = start <= dateTo
      const campaignEnd = end >= dateFrom
      return campaignStart && campaignEnd
    })
  }, [campaigns, dateFrom, dateTo, statuses, platforms])

  const filteredCampaignIds = useMemo(
    () => new Set(filteredCampaigns.map((c) => c.id)),
    [filteredCampaigns]
  )

  const filteredDailyStats = useMemo(() => {
    return dailyStats.filter(
      (s) => filteredCampaignIds.has(s.campaignId) && isDateInRange(s.date, dateFrom, dateTo)
    )
  }, [dailyStats, filteredCampaignIds, dateFrom, dateTo])

  return {
    campaigns: filteredCampaigns,
    dailyStats: filteredDailyStats,
    isLoading: cLoading || sLoading,
    isError: cError || sError,
  }
}
