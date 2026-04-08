import { apiClient } from './client'
import type { RawCampaign } from '@/entities/campaign/model/types'

export async function fetchCampaigns(): Promise<RawCampaign[]> {
  const { data } = await apiClient.get<RawCampaign[]>('/campaigns')
  return data
}

export async function createCampaign(campaign: RawCampaign): Promise<RawCampaign> {
  const { data } = await apiClient.post<RawCampaign>('/campaigns', campaign)
  return data
}

export async function patchCampaignStatus(id: string, status: string): Promise<RawCampaign> {
  const { data } = await apiClient.patch<RawCampaign>(`/campaigns/${id}`, { status })
  return data
}
