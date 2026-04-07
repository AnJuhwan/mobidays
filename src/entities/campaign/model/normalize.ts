import type { RawCampaign, RawDailyStat, Campaign, DailyStat, Platform, CampaignStatus } from './types'

function normalizePlatform(raw: string | null | undefined): Platform {
  if (!raw) return 'Google'
  const lower = raw.toLowerCase().trim()
  if (lower === 'google') return 'Google'
  if (lower === 'meta' || lower === 'facebook') return 'Meta'
  if (lower === 'naver' || lower === '네이버') return 'Naver'
  return 'Google'
}

function normalizeStatus(raw: string | null | undefined): CampaignStatus {
  if (!raw) return 'active'
  const lower = raw.toLowerCase().trim()
  if (lower === 'active' || lower === 'running') return 'active'
  if (lower === 'paused' || lower === 'stopped') return 'paused'
  if (lower === 'ended') return 'ended'
  return 'active'
}

function normalizeBudget(raw: number | string | null | undefined): number {
  if (raw === null || raw === undefined) return 0
  if (typeof raw === 'number') return raw
  const parsed = parseInt(raw.replace(/[^0-9]/g, ''), 10)
  return isNaN(parsed) ? 0 : parsed
}

function normalizeDate(raw: string | null | undefined): string | null {
  if (!raw) return null
  // Handle "2026/04/12" → "2026-04-12"
  return raw.replace(/\//g, '-')
}

export function normalizeCampaign(raw: RawCampaign): Campaign {
  return {
    id: raw.id,
    name: raw.name ?? `(이름 없음) ${raw.id}`,
    platform: normalizePlatform(raw.platform),
    status: normalizeStatus(raw.status),
    budget: normalizeBudget(raw.budget),
    startDate: normalizeDate(raw.startDate) ?? '',
    endDate: normalizeDate(raw.endDate),
  }
}

export function normalizeDailyStat(raw: RawDailyStat): DailyStat {
  return {
    id: raw.id,
    campaignId: raw.campaignId,
    date: normalizeDate(raw.date) ?? raw.date,
    impressions: raw.impressions ?? 0,
    clicks: raw.clicks ?? 0,
    conversions: raw.conversions ?? 0,
    cost: raw.cost ?? 0,
    conversionsValue: raw.conversionsValue ?? 0,
  }
}
