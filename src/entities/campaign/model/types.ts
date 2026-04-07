// Raw types matching db.json (may contain dirty data)
export interface RawCampaign {
  id: string
  name: string | null
  platform: string
  status: string
  budget: number | string | null
  startDate: string | null
  endDate: string | null
}

export interface RawDailyStat {
  id: string
  campaignId: string
  date: string
  impressions: number
  clicks: number
  conversions: number
  cost: number
  conversionsValue: number | null
}

// Normalized types (guaranteed safe values)
export type Platform = 'Google' | 'Meta' | 'Naver'
export type CampaignStatus = 'active' | 'paused' | 'ended'

export interface Campaign {
  id: string
  name: string
  platform: Platform
  status: CampaignStatus
  budget: number
  startDate: string
  endDate: string | null
}

export interface DailyStat {
  id: string
  campaignId: string
  date: string
  impressions: number
  clicks: number
  conversions: number
  cost: number
  conversionsValue: number
}
