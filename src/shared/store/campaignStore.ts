import { create } from 'zustand'
import type { Campaign, CampaignStatus } from '@/entities/campaign'

interface CampaignStore {
  /** Newly registered campaigns (in-memory only, resets on refresh) */
  added: Campaign[]
  /** Status overrides for existing API campaigns { [id]: newStatus } */
  statusOverrides: Record<string, CampaignStatus>
  /** Cost (집행금액) per added campaign id */
  addedCosts: Record<string, number>
  addCampaign: (c: Campaign, cost: number) => void
  overrideStatus: (id: string, status: CampaignStatus) => void
  overrideManyStatuses: (ids: string[], status: CampaignStatus) => void
}

export const useCampaignStore = create<CampaignStore>((set) => ({
  added: [],
  statusOverrides: {},
  addedCosts: {},
  addCampaign: (c, cost) =>
    set((s) => ({
      added: [c, ...s.added],
      addedCosts: cost > 0 ? { ...s.addedCosts, [c.id]: cost } : s.addedCosts,
    })),
  overrideStatus: (id, status) =>
    set((s) => ({ statusOverrides: { ...s.statusOverrides, [id]: status } })),
  overrideManyStatuses: (ids, status) =>
    set((s) => ({
      statusOverrides: ids.reduce(
        (acc, id) => ({ ...acc, [id]: status }),
        { ...s.statusOverrides }
      ),
    })),
}))
