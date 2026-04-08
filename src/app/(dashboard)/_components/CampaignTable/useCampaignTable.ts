import { useState, useCallback } from 'react'
import { disassemble, getChoseong } from 'es-hangul'
import { useFilteredData } from '../../_hooks/useFilteredData'
import { useCampaignStore } from '../../_store/campaignStore'
import { calcCTR, calcCPC, calcROAS } from '@/shared/lib/metrics'
import type { Campaign, DailyStat, CampaignStatus } from '@/entities/campaign'

export type SortKey = 'startDate' | 'budget' | 'ctr' | 'cpc' | 'roas'
export type SortDir = 'asc' | 'desc' | null   // null = 정렬 없음

export interface CampaignRow extends Campaign {
  totalCost: number
  ctr: number
  cpc: number
  roas: number
}

export const PAGE_SIZE_OPTIONS = [10, 30, 50, 100] as const
export type PageSizeOption = (typeof PAGE_SIZE_OPTIONS)[number]

/** 초성/완성형 혼합 한글 검색 (es-hangul) */
function matchHangul(text: string, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  // 초성만 입력된 경우 (ㄱ-ㅎ)
  if (/^[ㄱ-ㅎ]+$/.test(q)) {
    return getChoseong(text).includes(q)
  }
  // 완성형 + 중간 조합 — disassemble 비교
  return disassemble(text.toLowerCase()).includes(disassemble(q))
}

function buildRows(campaigns: Campaign[], dailyStats: DailyStat[]): CampaignRow[] {
  const statsByCampaign = new Map<string, DailyStat[]>()
  for (const s of dailyStats) {
    const list = statsByCampaign.get(s.campaignId) ?? []
    list.push(s)
    statsByCampaign.set(s.campaignId, list)
  }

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
}

function applySearch(rows: CampaignRow[], query: string): CampaignRow[] {
  if (!query.trim()) return rows
  return rows.filter((r) => matchHangul(r.name, query))
}

function applySort(rows: CampaignRow[], key: SortKey | null, dir: SortDir): CampaignRow[] {
  if (!dir || !key) return rows
  return [...rows].sort((a, b) => {
    let va: number, vb: number
    switch (key) {
      case 'startDate':
        va = new Date(a.startDate || '').getTime()
        vb = new Date(b.startDate || '').getTime()
        break
      case 'budget': va = a.totalCost; vb = b.totalCost; break
      case 'ctr':    va = a.ctr;       vb = b.ctr;       break
      case 'cpc':    va = a.cpc;       vb = b.cpc;       break
      case 'roas':   va = a.roas;      vb = b.roas;      break
      default: return 0
    }
    return dir === 'asc' ? va - vb : vb - va
  })
}

export function useCampaignTable() {
  const overrideManyStatuses = useCampaignStore((s) => s.overrideManyStatuses)
  const { campaigns, dailyStats, isLoading } = useFilteredData()

  const [searchQuery, setSearchQuery] = useState('')
  const [sortKey, setSortKey] = useState<SortKey | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<PageSizeOption>(10)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [bulkStatus, setBulkStatus] = useState<CampaignStatus>('active')
  const [isUpdating, setIsUpdating] = useState(false)

  // react-compiler가 자동 메모이제이션 처리 → useMemo 제거
  const rows = buildRows(campaigns, dailyStats)
  const searched = applySearch(rows, searchQuery)
  const sorted = applySort(searched, sortKey as SortKey | null, sortDir)

  const totalCount = searched.length
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginated = sorted.slice((safePage - 1) * pageSize, safePage * pageSize)

  // 정렬: 다른 컬럼 클릭 → desc 시작 / 같은 컬럼 반복: desc → asc → null(해제)
  const handleSort = useCallback((key: SortKey) => {
    if (sortKey !== key) {
      setSortKey(key)
      setSortDir('desc')
    } else {
      if (sortDir === 'desc') { setSortDir('asc') }
      else if (sortDir === 'asc') { setSortDir(null); setSortKey(null) }
      else { setSortDir('desc'); setSortKey(key) }
    }
    setPage(1)
  }, [sortKey, sortDir])

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) { next.delete(id) } else { next.add(id) }
      return next
    })
  }, [])

  const toggleSelectAll = useCallback(() => {
    const allSelected = paginated.every((r) => selectedIds.has(r.id))
    setSelectedIds(allSelected ? new Set() : new Set(paginated.map((r) => r.id)))
  }, [paginated, selectedIds])

  const applyBulkStatus = useCallback(async () => {
    if (selectedIds.size === 0) return
    setIsUpdating(true)
    try {
      overrideManyStatuses([...selectedIds], bulkStatus)
      setSelectedIds(new Set())
    } finally {
      setIsUpdating(false)
    }
  }, [selectedIds, bulkStatus, overrideManyStatuses])

  const handleSearch = useCallback((q: string) => {
    setSearchQuery(q)
    setPage(1)
  }, [])

  const handlePageSize = useCallback((size: PageSizeOption) => {
    setPageSize(size)
    setPage(1)
    setSelectedIds(new Set())
  }, [])

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage)
    setSelectedIds(new Set())
  }, [])

  return {
    rows: paginated,
    totalCount,
    pageCount: paginated.length,
    totalPages,
    page,
    handlePageChange,
    pageSize,
    handlePageSize,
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
