import { create } from 'zustand'
import type { CampaignStatus, Platform } from '@/entities/campaign'
import { getCurrentMonthRange } from '@/shared/lib/date'

export interface FilterState {
  dateFrom: string
  dateTo: string
  statuses: CampaignStatus[]
  platforms: Platform[]
  setDateRange: (from: string, to: string) => void
  toggleStatus: (status: CampaignStatus) => void
  togglePlatform: (platform: Platform) => void
  setPlatforms: (platforms: Platform[]) => void
  reset: () => void
}

const ALL_STATUSES: CampaignStatus[] = ['active', 'paused', 'ended']
const ALL_PLATFORMS: Platform[]      = ['Google', 'Meta', 'Naver']

function getInitialState() {
  const { from, to } = getCurrentMonthRange()
  return {
    dateFrom: from,
    dateTo: to,
    statuses: [...ALL_STATUSES] as CampaignStatus[],
    platforms: [...ALL_PLATFORMS] as Platform[],
  }
}

export const useFilterStore = create<FilterState>((set) => ({
  ...getInitialState(),
  setDateRange: (from, to) => set({ dateFrom: from, dateTo: to }),
  toggleStatus: (status) =>
    set((s) => ({
      statuses: s.statuses.includes(status)
        ? s.statuses.filter((x) => x !== status)
        : [...s.statuses, status],
    })),
  togglePlatform: (platform) =>
    set((s) => ({
      platforms: s.platforms.includes(platform)
        ? s.platforms.filter((x) => x !== platform)
        : [...s.platforms, platform],
    })),
  setPlatforms: (platforms) => set({ platforms }),
  reset: () => set(getInitialState()),
}))

export { ALL_STATUSES, ALL_PLATFORMS }
