import { useMemo, useState, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useFilteredData } from '@/shared/hooks/useFilteredData'
import { patchCampaignStatus } from '@/shared/api/campaigns'
import { calcCTR, calcCPC, calcROAS } from '@/shared/lib/metrics'
import type { Campaign, DailyStat, CampaignStatus } from '@/entities/campaign'

export type SortKey = 'startDate' | 'budget' | 'ctr' | 'cpc' | 'roas'
export type SortDir = 'asc' | 'desc'

export interface CampaignRow extends Campaign {
  totalCost: number
  ctr: number
  cpc: number
  roas: number
}

const PAGE_SIZE = 10

export function useCampaignTable() {
  const queryClient = useQueryClient()
  const { campaigns, dailyStats, isLoading } = useFilteredData()

  const [searchQuery, setSearchQuery] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('startDate')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [bulkStatus, setBulkStatus] = useState<CampaignStatus>('active')
  const [isUpdating, setIsUpdating] = useState(false)

  const rows: CampaignRow[] = useMemo(() => {
    const statsByCampaign = new Map<string, DailyStat[]>()
    dailyStats.forEach((s) => {
      const list = statsByCampaign.get(s.campaignId) ?? []
      list.push(s)
      statsByCampaign.set(s.campaignId, list)
    })

    return campaigns.map((c) => {
      const stats = statsByCampaign.get(c.id) ?? []
      const agg = stats.reduce(
        (acc, s) => ({
          impressions: acc.impressions + s.impressions,
          clicks: acc.clicks + s.clicks,
          conversions: acc.conversions + s.conversions,
          cost: acc.cost + s.cost,
          conversionsValue: acc.conversionsValue + s.conversionsValue,
        }),
        { impressions: 0, clicks: 0, conversions: 0, cost: 0, conversionsValue: 0 }
      )
      return {
        ...c,
        totalCost: agg.cost,
        ctr: calcCTR(agg),
        cpc: calcCPC(agg),
        roas: calcROAS(agg),
      }
    })
  }, [campaigns, dailyStats])

  const searched = useMemo(() => {
    if (!searchQuery.trim()) return rows
    const q = searchQuery.toLowerCase()
    return rows.filter((r) => r.name.toLowerCase().includes(q))
  }, [rows, searchQuery])

  const sorted = useMemo(() => {
    return [...searched].sort((a, b) => {
      let va: number, vb: number
      switch (sortKey) {
        case 'startDate':
          va = new Date(a.startDate || '').getTime()
          vb = new Date(b.startDate || '').getTime()
          break
        case 'budget':
          va = a.totalCost
          vb = b.totalCost
          break
        case 'ctr':
          va = a.ctr; vb = b.ctr; break
        case 'cpc':
          va = a.cpc; vb = b.cpc; break
        case 'roas':
          va = a.roas; vb = b.roas; break
        default:
          return 0
      }
      return sortDir === 'asc' ? va - vb : vb - va
    })
  }, [searched, sortKey, sortDir])

  const totalCount = searched.length
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleSort = useCallback(
    (key: SortKey) => {
      if (sortKey === key) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
      } else {
        setSortKey(key)
        setSortDir('desc')
      }
      setPage(1)
    },
    [sortKey]
  )

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const toggleSelectAll = useCallback(() => {
    setSelectedIds((prev) =>
      prev.size === paginated.length ? new Set() : new Set(paginated.map((r) => r.id))
    )
  }, [paginated])

  const applyBulkStatus = useCallback(async () => {
    if (selectedIds.size === 0) return
    setIsUpdating(true)
    try {
      await Promise.all([...selectedIds].map((id) => patchCampaignStatus(id, bulkStatus)))
      await queryClient.invalidateQueries({ queryKey: ['campaigns'] })
      setSelectedIds(new Set())
    } finally {
      setIsUpdating(false)
    }
  }, [selectedIds, bulkStatus, queryClient])

  const handleSearch = useCallback((q: string) => {
    setSearchQuery(q)
    setPage(1)
  }, [])

  return {
    rows: paginated,
    totalCount,
    totalPages,
    page,
    setPage,
    sortKey,
    sortDir,
    handleSort,
    selectedIds,
    toggleSelect,
    toggleSelectAll,
    bulkStatus,
    setBulkStatus,
    applyBulkStatus,
    isUpdating,
    searchQuery,
    handleSearch,
    isLoading,
    allCount: rows.length,
  }
}
