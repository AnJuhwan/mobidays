import { useQuery } from '@tanstack/react-query'
import { fetchCampaigns } from '@/shared/api/campaigns'
import { fetchDailyStats } from '@/shared/api/dailyStats'
import { normalizeCampaign, normalizeDailyStat } from '@/entities/campaign'

export function useCampaigns() {
  return useQuery({
    queryKey: ['campaigns'],
    queryFn: async () => {
      const raw = await fetchCampaigns()
      return raw.map(normalizeCampaign)
    },
    staleTime: 0,
  })
}

export function useDailyStats() {
  return useQuery({
    queryKey: ['daily_stats'],
    queryFn: async () => {
      const raw = await fetchDailyStats()
      return raw.map(normalizeDailyStat)
    },
    staleTime: 0,
  })
}
