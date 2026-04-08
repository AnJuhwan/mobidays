import { apiClient } from './client'
import type { RawDailyStat } from '@/entities/campaign/model/types'

export async function fetchDailyStats(): Promise<RawDailyStat[]> {
  const { data } = await apiClient.get<RawDailyStat[]>('/daily_stats')
  return data
}
