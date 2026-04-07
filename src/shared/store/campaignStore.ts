import { create } from 'zustand'
import type { Campaign, CampaignStatus } from '@/entities/campaign'

interface CampaignStore {
  /** Newly registered campaigns (in-memory only, resets on refresh) */
  added: Campaign[]
  /** Status overrides for existing API campaigns { [id]: newStatus } */
  statusOverrides: Record<string, CampaignStatus>
  addCampaign: (c: Campaign) => void
  overrideStatus: (id: string, status: CampaignStatus) => void
  overrideManyStatuses: (ids: string[], status: CampaignStatus) => void
}

export const useCampaignStore = create<CampaignStore>((set) => ({
  added: [],
  statusOverrides: {},
  addCampaign: (c) => set((s) => ({ added: [...s.added, c] })),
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
