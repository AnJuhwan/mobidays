'use client'

import { useState } from 'react'
import { useCampaignTable, type SortKey, type CampaignRow, PAGE_SIZE_OPTIONS, type PageSizeOption } from '../model/useCampaignTable'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import { formatKRW, formatPercent, formatNumber } from '@/shared/lib/format'
import { formatDateDisplay } from '@/shared/lib/date'
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner'
import { cn } from '@/lib/utils'
import { exportToCsv } from '@/shared/lib/exportCsv'
import type { CampaignStatus } from '@/entities/campaign'
import type { SortDir } from '../model/useCampaignTable'

const STATUS_LABELS: Record<CampaignStatus, string> = {
  active: '진행중',
  paused: '일시중지',
  ended: '종료',
}

const BULK_STATUS_OPTIONS: { value: CampaignStatus; label: string }[] = [
  { value: 'active', label: '진행중' },
  { value: 'paused', label: '일시중지' },
  { value: 'ended', label: '종료' },
]

/** 정렬 아이콘: null=해제, asc=↑, desc=↓ */
function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active || dir === null) {
    return <span className="ml-1 text-[10px] text-muted-foreground/40">↕</span>
  }
  return (
    <span className="ml-1 text-[10px] text-primary">
      {dir === 'asc' ? '↑' : '↓'}
    </span>
  )
}

interface SortableHeaderProps {
  label: string
  colKey: SortKey
  currentKey: SortKey
  dir: SortDir
  onSort: (key: SortKey) => void
  className?: string
}

function SortableHeader({ label, colKey, currentKey, dir, onSort, className }: SortableHeaderProps) {
  return (
    <th
      className={cn(
        'px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider',
        'cursor-pointer select-none hover:bg-muted/60 transition-colors whitespace-nowrap',
        className
      )}
      onClick={() => onSort(colKey)}
    >
      {label}
      <SortIcon active={currentKey === colKey} dir={dir} />
    </th>
  )
}

export function CampaignTable({ onRegister }: { onRegister: () => void }) {
  const {
    rows, totalCount, totalPages, page, setPage,
    pageSize, handlePageSize,
    sortKey, sortDir, handleSort,
    selectedIds, toggleSelect, toggleSelectAll,
    bulkStatus, setBulkStatus, applyBulkStatus, isUpdating,
    searchQuery, handleSearch,
    isLoading,
  } = useCampaignTable()

  const [pinnedCols, setPinnedCols] = useState<Set<string>>(new Set(['name']))

  const togglePin = (col: string) => {
    setPinnedCols((prev) => {
      const next = new Set(prev)
      if (next.has(col)) { next.delete(col) } else { next.add(col) }
      return next
    })
  }

  const handleExport = () => {
    const exportRows = selectedIds.size > 0
      ? rows.filter((r) => selectedIds.has(r.id))
      : rows

    exportToCsv('캠페인_데이터', [
      { header: '캠페인명', accessor: (r: CampaignRow) => r.name },
      { header: '상태', accessor: (r: CampaignRow) => STATUS_LABELS[r.status] },
      { header: '매체', accessor: (r: CampaignRow) => r.platform },
      { header: '시작일', accessor: (r: CampaignRow) => r.startDate ?? '-' },
      { header: '종료일', accessor: (r: CampaignRow) => r.endDate ?? '-' },
      { header: '집행금액(원)', accessor: (r: CampaignRow) => r.totalCost },
      { header: 'CTR(%)', accessor: (r: CampaignRow) => r.ctr.toFixed(2) },
      { header: 'CPC(원)', accessor: (r: CampaignRow) => Math.round(r.cpc) },
      { header: 'ROAS(%)', accessor: (r: CampaignRow) => r.roas.toFixed(0) },
    ], exportRows)
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-xs overflow-hidden">

      {/* ── 헤더 ── */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-border flex flex-wrap items-center gap-3">
        <h2 className="text-sm font-semibold text-foreground whitespace-nowrap">캠페인 관리</h2>

        {/* 검색 */}
        <div className="flex-1 min-w-36">
          <Input
            placeholder="캠페인명 검색 (초성/자음 조합 가능)"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="h-8"
          />
        </div>

        {/* 건수 표시: 현재 페이지 표시 건수 / 필터 결과 전체 */}
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {rows.length} / {totalCount}건
        </span>

        {/* 페이지당 표시 건수 */}
        <SelectRoot
          value={String(pageSize)}
          onValueChange={(v) => handlePageSize(Number(v) as PageSizeOption)}
        >
          <SelectTrigger className="h-8 w-20 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZE_OPTIONS.map((n) => (
              <SelectItem key={n} value={String(n)}>{n}개</SelectItem>
            ))}
          </SelectContent>
        </SelectRoot>

        <Button size="sm" onClick={onRegister} className="whitespace-nowrap ml-auto">
          캠페인 등록
        </Button>
        <Button size="sm" variant="outline" onClick={handleExport} className="whitespace-nowrap gap-1.5">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          {selectedIds.size > 0 ? `선택 ${selectedIds.size}건` : '전체'} 내보내기
        </Button>
      </div>

      {/* ── 일괄 변경 바 ── */}
      {selectedIds.size > 0 && (
        <div className="px-4 sm:px-6 py-2.5 bg-primary/5 border-b border-primary/10 flex flex-wrap items-center gap-3">
          <span className="text-sm text-primary font-medium whitespace-nowrap">{selectedIds.size}개 선택됨</span>
          <SelectRoot value={bulkStatus} onValueChange={(v) => setBulkStatus(v as CampaignStatus)}>
            <SelectTrigger className="h-8 w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BULK_STATUS_OPTIONS.map(({ value, label }) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </SelectRoot>
          <Button size="sm" onClick={applyBulkStatus} disabled={isUpdating}>
            {isUpdating ? '적용 중...' : '일괄 변경'}
          </Button>
        </div>
      )}

      {/* ── 테이블 ── */}
      {/* overflow-x-auto: 모바일 가로 스크롤 */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-180">
          {/* sticky 헤더 — 테이블 스크롤 시 컬럼명 고정 */}
          <thead className="bg-muted/40 sticky top-0 z-10">
            <tr>
              <th className="px-4 py-3 w-10 bg-muted/40">
                <Checkbox
                  checked={rows.length > 0 && selectedIds.size === rows.length}
                  onCheckedChange={toggleSelectAll}
                />
              </th>
              {/* 캠페인명 — 좌측 고정 */}
              <th
                className={cn(
                  'px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap bg-muted/40 group',
                  pinnedCols.has('name') && 'sticky left-10 z-20 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)]'
                )}
              >
                <div className="flex items-center gap-1">
                  캠페인명
                  <button
                    onClick={() => togglePin('name')}
                    className={cn(
                      'opacity-0 group-hover:opacity-100 transition-opacity rounded p-0.5',
                      pinnedCols.has('name') && 'opacity-100 text-primary'
                    )}
                    title={pinnedCols.has('name') ? '고정 해제' : '열 고정'}
                  >
                    <svg className="w-3 h-3" fill={pinnedCols.has('name') ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                    </svg>
                  </button>
                </div>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap bg-muted/40">
                상태
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap bg-muted/40">
                매체
              </th>
              <SortableHeader label="집행기간" colKey="startDate" currentKey={sortKey} dir={sortDir} onSort={handleSort} className="bg-muted/40" />
              <SortableHeader label="집행금액" colKey="budget"    currentKey={sortKey} dir={sortDir} onSort={handleSort} className="bg-muted/40" />
              <SortableHeader label="CTR"      colKey="ctr"       currentKey={sortKey} dir={sortDir} onSort={handleSort} className="bg-muted/40" />
              <SortableHeader label="CPC"      colKey="cpc"       currentKey={sortKey} dir={sortDir} onSort={handleSort} className="bg-muted/40" />
              <SortableHeader label="ROAS"     colKey="roas"      currentKey={sortKey} dir={sortDir} onSort={handleSort} className="bg-muted/40" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr>
                <td colSpan={9}><LoadingSpinner height="h-40" /></td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-muted-foreground text-sm">
                  조건에 맞는 캠페인이 없습니다
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <Checkbox
                      checked={selectedIds.has(row.id)}
                      onCheckedChange={() => toggleSelect(row.id)}
                    />
                  </td>
                  {/* 캠페인명 — 줄 안 깨지고 말줄임 */}
                  <td className={cn(
                    'px-4 py-3 max-w-50 bg-card',
                    pinnedCols.has('name') && 'sticky left-10 z-10 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)]'
                  )}>
                    <span className="font-medium text-foreground block truncate" title={row.name}>
                      {row.name}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Badge variant={row.status}>{STATUS_LABELS[row.status]}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{row.platform}</td>
                  {/* 집행기간 — 날짜 깨짐 방지 */}
                  <td className="px-4 py-3 text-right text-muted-foreground whitespace-nowrap tabular-nums text-xs">
                    {formatDateDisplay(row.startDate)}&nbsp;~&nbsp;{formatDateDisplay(row.endDate)}
                  </td>
                  <td className="px-4 py-3 text-right text-foreground tabular-nums whitespace-nowrap">
                    {row.totalCost > 0 ? formatKRW(row.totalCost) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right text-foreground tabular-nums whitespace-nowrap">
                    {row.ctr > 0 ? formatPercent(row.ctr) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right text-foreground tabular-nums whitespace-nowrap">
                    {row.cpc > 0 ? formatNumber(Math.round(row.cpc)) + '원' : '-'}
                  </td>
                  <td className="px-4 py-3 text-right text-foreground tabular-nums whitespace-nowrap">
                    {row.roas > 0 ? formatPercent(row.roas, 0) : '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── 페이지네이션 ── */}
      {totalPages > 1 && (
        <div className="px-4 sm:px-6 py-3 border-t border-border flex items-center justify-center gap-1 flex-wrap">
          <Button
            variant="ghost" size="icon-sm"
            onClick={() => setPage(1)}
            disabled={page === 1}
            title="첫 페이지"
          >
            «
          </Button>
          <Button
            variant="ghost" size="icon-sm"
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
          >
            ‹
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
            .reduce<(number | '...')[]>((acc, p, idx, arr) => {
              if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push('...')
              acc.push(p)
              return acc
            }, [])
            .map((p, idx) =>
              p === '...' ? (
                <span key={`e${idx}`} className="px-1 text-muted-foreground text-sm">…</span>
              ) : (
                <Button
                  key={p}
                  variant={page === p ? 'default' : 'ghost'}
                  size="icon-sm"
                  onClick={() => setPage(p as number)}
                >
                  {p}
                </Button>
              )
            )}
          <Button
            variant="ghost" size="icon-sm"
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
          >
            ›
          </Button>
          <Button
            variant="ghost" size="icon-sm"
            onClick={() => setPage(totalPages)}
            disabled={page === totalPages}
            title="마지막 페이지"
          >
            »
          </Button>
        </div>
      )}
    </div>
  )
}
