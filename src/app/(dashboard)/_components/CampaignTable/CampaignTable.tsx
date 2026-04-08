'use client'

import { useState } from 'react'
import { useCampaignTable, type SortKey, type CampaignRow, PAGE_SIZE_OPTIONS, type PageSizeOption } from './useCampaignTable'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Checkbox } from '@/shared/ui/checkbox'
import {
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/shared/ui/select'
import { formatKRW, formatPercent, formatNumber } from '@/shared/lib/format'
import { formatDateDisplay } from '@/shared/lib/date'
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner'
import { cn } from '@/shared/lib/utils'
import { exportToCsv } from '@/shared/lib/exportCsv'
import type { CampaignStatus } from '@/entities/campaign'
import type { SortDir } from './useCampaignTable'

// ── 컬럼 정의 ────────────────────────────────────────────────────────────────
const COL_WIDTHS: Record<string, number> = {
  check: 56, name: 200, status: 108, platform: 90,
  startDate: 160, budget: 130, ctr: 80, cpc: 90, roas: 90,
}
// check 열은 항상 sticky (pinnedCols와 무관) — left 계산에는 반드시 포함
const COL_ORDER = ['check', 'name', 'status', 'platform', 'startDate', 'budget', 'ctr', 'cpc', 'roas']

/**
 * sticky left 오프셋:
 * - check 열은 항상 고정이므로 모든 컬럼의 기준 오프셋에 포함
 * - pinnedCols에 있는 컬럼도 포함
 */
function getPinnedLeft(colKey: string, pinnedCols: Set<string>): number {
  let left = 0
  for (const k of COL_ORDER) {
    if (k === colKey) break
    if (k === 'check' || pinnedCols.has(k)) left += COL_WIDTHS[k]
  }
  return left
}

// ── z-index 계층 ─────────────────────────────────────────────────────────────
// z-[11]: sticky tbody td (pinned col / check col) — 일반 td 위
// z-[20]: thead 전체 — 수직 스크롤 시 tbody 위
// z-[30]: sticky thead th (pinned col header) — 교차점, 최상위

// ── 공통 상수 ─────────────────────────────────────────────────────────────────
const STATUS_LABELS: Record<CampaignStatus, string> = {
  active: '진행중', paused: '일시중지', ended: '종료',
}
const BULK_STATUS_OPTIONS: { value: CampaignStatus; label: string }[] = [
  { value: 'active', label: '진행중' },
  { value: 'paused', label: '일시중지' },
  { value: 'ended', label: '종료' },
]

// ── 핀 버튼 ──────────────────────────────────────────────────────────────────
function PinButton({ pinned, onToggle }: { pinned: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onToggle() }}
      className={cn(
        'opacity-0 group-hover:opacity-100 transition-opacity rounded p-0.5 ml-1 shrink-0',
        pinned && 'opacity-100 text-primary'
      )}
      title={pinned ? '고정 해제' : '열 고정'}
    >
      <svg className="w-3 h-3" fill={pinned ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
      </svg>
    </button>
  )
}

// ── 정렬 아이콘 ───────────────────────────────────────────────────────────────
function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active || dir === null) return <span className="ml-1 text-[10px] text-muted-foreground/40">↕</span>
  return <span className="ml-1 text-[10px] text-primary">{dir === 'asc' ? '↑' : '↓'}</span>
}

// ── th 헬퍼 ──────────────────────────────────────────────────────────────────
/** pinned=true → sticky + 진한 bg + z-[30] / false → 일반 bg + z(thead에 의존) */
function thCls(pinned: boolean) {
  return cn(
    'px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap transition-colors group',
    pinned
      ? 'sticky z-[30] bg-muted shadow-[2px_0_6px_-2px_rgba(0,0,0,0.18)]'
      : 'bg-muted/40'
  )
}

/** sticky td: solid bg + z-[11] so scrolling tds don't bleed through */
function tdStickyStyle(left: number): React.CSSProperties {
  return { left, position: 'sticky', zIndex: 11 }
}

// ── 정렬 가능 헤더 ────────────────────────────────────────────────────────────
interface SortableHeaderProps {
  label: string
  colKey: SortKey
  currentKey: SortKey | null
  dir: SortDir
  onSort: (key: SortKey) => void
  pinKey: string
  pinnedCols: Set<string>
  onTogglePin: (col: string) => void
}

function SortableHeader({ label, colKey, currentKey, dir, onSort, pinKey, pinnedCols, onTogglePin }: SortableHeaderProps) {
  const pinned = pinnedCols.has(pinKey)
  const left   = getPinnedLeft(pinKey, pinnedCols)
  return (
    <th
      className={cn(thCls(pinned), 'text-right cursor-pointer select-none hover:bg-muted/60')}
      style={{ minWidth: COL_WIDTHS[pinKey], ...(pinned ? { left } : {}) }}
      onClick={() => onSort(colKey)}
    >
      <div className="flex items-center justify-end gap-0.5">
        {label}
        <SortIcon active={currentKey === colKey} dir={dir} />
        <PinButton pinned={pinned} onToggle={() => onTogglePin(pinKey)} />
      </div>
    </th>
  )
}

// ── 메인 컴포넌트 ─────────────────────────────────────────────────────────────
export function CampaignTable({ onRegister }: { onRegister: () => void }) {
  const {
    rows, totalCount, totalPages, page, handlePageChange,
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
    const exportRows = selectedIds.size > 0 ? rows.filter((r) => selectedIds.has(r.id)) : rows
    exportToCsv('캠페인_데이터', [
      { header: '캠페인명',     accessor: (r: CampaignRow) => r.name },
      { header: '상태',        accessor: (r: CampaignRow) => STATUS_LABELS[r.status] },
      { header: '매체',        accessor: (r: CampaignRow) => r.platform },
      { header: '시작일',      accessor: (r: CampaignRow) => r.startDate ?? '-' },
      { header: '종료일',      accessor: (r: CampaignRow) => r.endDate ?? '-' },
      { header: '집행금액(원)', accessor: (r: CampaignRow) => r.totalCost },
      { header: 'CTR(%)',      accessor: (r: CampaignRow) => r.ctr.toFixed(2) },
      { header: 'CPC(원)',     accessor: (r: CampaignRow) => Math.round(r.cpc) },
      { header: 'ROAS(%)',     accessor: (r: CampaignRow) => r.roas.toFixed(0) },
    ], exportRows)
  }

  // check 열 left는 항상 0
  const checkLeft = 0
  // 각 pinnable 컬럼의 left
  const nameLeft     = getPinnedLeft('name',      pinnedCols)
  const statusLeft   = getPinnedLeft('status',    pinnedCols)
  const platformLeft = getPinnedLeft('platform',  pinnedCols)

  return (
    <div className="bg-card rounded-xl border border-border shadow-xs overflow-hidden">

      {/* ── 헤더 툴바 ── */}
      <div className="px-4 sm:px-6 py-3 border-b border-border flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
        {/* 1행: 제목 + 버튼들 */}
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground whitespace-nowrap">캠페인 관리</h2>
          <span className="text-xs text-muted-foreground whitespace-nowrap">{(page - 1) * pageSize + rows.length}/{totalCount}건</span>
          <div className="ml-auto flex items-center gap-1.5 sm:hidden">
            <SelectRoot value={String(pageSize)} onValueChange={(v) => handlePageSize(Number(v) as PageSizeOption)}>
              <SelectTrigger className="h-7 w-16 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {PAGE_SIZE_OPTIONS.map((n) => <SelectItem key={n} value={String(n)}>{n}개</SelectItem>)}
              </SelectContent>
            </SelectRoot>
            <Button size="sm" onClick={onRegister} className="whitespace-nowrap h-7 px-2.5 text-xs">등록</Button>
            <Button size="sm" variant="outline" onClick={handleExport} className="h-7 w-7 p-0">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
            </Button>
          </div>
        </div>
        {/* 2행: 검색 */}
        <div className="flex-1 min-w-0">
          <Input placeholder="캠페인명 검색" value={searchQuery} onChange={(e) => handleSearch(e.target.value)} className="h-8 w-full" />
        </div>
        {/* 데스크탑 전용 버튼 */}
        <div className="hidden sm:flex sm:items-center sm:gap-2 sm:ml-auto">
          <SelectRoot value={String(pageSize)} onValueChange={(v) => handlePageSize(Number(v) as PageSizeOption)}>
            <SelectTrigger className="h-8 w-20 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {PAGE_SIZE_OPTIONS.map((n) => <SelectItem key={n} value={String(n)}>{n}개</SelectItem>)}
            </SelectContent>
          </SelectRoot>
          <Button size="sm" onClick={onRegister} className="whitespace-nowrap">캠페인 등록</Button>
          <Button size="sm" variant="outline" onClick={handleExport} className="whitespace-nowrap gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            {selectedIds.size > 0 ? `선택 ${selectedIds.size}건` : '전체'} 내보내기
          </Button>
        </div>
      </div>

      {/* ── 일괄 변경 바 ── */}
      {selectedIds.size > 0 && (
        <div className="px-4 sm:px-6 py-2.5 bg-primary/5 border-b border-primary/10 flex flex-wrap items-center gap-3">
          <span className="text-sm text-primary font-medium whitespace-nowrap">{selectedIds.size}개 선택됨</span>
          <SelectRoot value={bulkStatus} onValueChange={(v) => setBulkStatus(v as CampaignStatus)}>
            <SelectTrigger className="h-8 w-28"><SelectValue /></SelectTrigger>
            <SelectContent>
              {BULK_STATUS_OPTIONS.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
            </SelectContent>
          </SelectRoot>
          <Button size="sm" onClick={applyBulkStatus} disabled={isUpdating}>
            {isUpdating ? '적용 중...' : '일괄 변경'}
          </Button>
        </div>
      )}

      {/* ── 테이블 ── */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-180">
          {/*
            thead: sticky top-0 z-[20] — 수직 스크롤 시 body 위
            pinned th: z-[30] (thCls 내부) — 수평+수직 교차점 최상위
          */}
          <thead className="sticky top-0 z-[20]">
            <tr>
              {/* check — 항상 sticky, z-[30]으로 교차점도 커버 */}
              <th
                className={cn(thCls(true), 'text-center')}
                style={{ left: checkLeft, width: COL_WIDTHS.check, minWidth: COL_WIDTHS.check }}
              >
                <Checkbox checked={rows.length > 0 && rows.every((r) => selectedIds.has(r.id))} onCheckedChange={toggleSelectAll} />
              </th>

              {/* 캠페인명 */}
              <th
                className={cn(thCls(pinnedCols.has('name')), 'text-left')}
                style={{ minWidth: COL_WIDTHS.name, ...(pinnedCols.has('name') ? { left: nameLeft } : {}) }}
              >
                <div className="flex items-center gap-1">
                  캠페인명
                  <PinButton pinned={pinnedCols.has('name')} onToggle={() => togglePin('name')} />
                </div>
              </th>

              {/* 상태 */}
              <th
                className={cn(thCls(pinnedCols.has('status')), 'text-left')}
                style={{ minWidth: COL_WIDTHS.status, ...(pinnedCols.has('status') ? { left: statusLeft } : {}) }}
              >
                <div className="flex items-center gap-1">
                  상태
                  <PinButton pinned={pinnedCols.has('status')} onToggle={() => togglePin('status')} />
                </div>
              </th>

              {/* 매체 */}
              <th
                className={cn(thCls(pinnedCols.has('platform')), 'text-left')}
                style={{ minWidth: COL_WIDTHS.platform, ...(pinnedCols.has('platform') ? { left: platformLeft } : {}) }}
              >
                <div className="flex items-center gap-1">
                  매체
                  <PinButton pinned={pinnedCols.has('platform')} onToggle={() => togglePin('platform')} />
                </div>
              </th>

              <SortableHeader label="집행기간" colKey="startDate" currentKey={sortKey} dir={sortDir} onSort={handleSort} pinKey="startDate" pinnedCols={pinnedCols} onTogglePin={togglePin} />
              <SortableHeader label="집행금액" colKey="budget"    currentKey={sortKey} dir={sortDir} onSort={handleSort} pinKey="budget"    pinnedCols={pinnedCols} onTogglePin={togglePin} />
              <SortableHeader label="CTR"      colKey="ctr"       currentKey={sortKey} dir={sortDir} onSort={handleSort} pinKey="ctr"       pinnedCols={pinnedCols} onTogglePin={togglePin} />
              <SortableHeader label="CPC"      colKey="cpc"       currentKey={sortKey} dir={sortDir} onSort={handleSort} pinKey="cpc"       pinnedCols={pinnedCols} onTogglePin={togglePin} />
              <SortableHeader label="ROAS"     colKey="roas"      currentKey={sortKey} dir={sortDir} onSort={handleSort} pinKey="roas"      pinnedCols={pinnedCols} onTogglePin={togglePin} />
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr><td colSpan={9}><LoadingSpinner height="h-40" /></td></tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-muted-foreground text-sm">
                  조건에 맞는 캠페인이 없습니다
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="hover:bg-muted/30 transition-colors">

                  {/* check — 항상 sticky, solid bg */}
                  <td
                    className="px-4 py-3 bg-card"
                    style={tdStickyStyle(checkLeft)}
                  >
                    <Checkbox checked={selectedIds.has(row.id)} onCheckedChange={() => toggleSelect(row.id)} />
                  </td>

                  {/* 캠페인명 */}
                  <td
                    className="px-4 py-3 bg-card max-w-50"
                    style={pinnedCols.has('name') ? tdStickyStyle(nameLeft) : undefined}
                  >
                    <span className="font-medium text-foreground block truncate" title={row.name}>{row.name}</span>
                  </td>

                  {/* 상태 */}
                  <td
                    className="px-4 py-3 bg-card whitespace-nowrap"
                    style={pinnedCols.has('status') ? tdStickyStyle(statusLeft) : undefined}
                  >
                    <Badge variant={row.status}>{STATUS_LABELS[row.status]}</Badge>
                  </td>

                  {/* 매체 */}
                  <td
                    className="px-4 py-3 bg-card text-muted-foreground whitespace-nowrap"
                    style={pinnedCols.has('platform') ? tdStickyStyle(platformLeft) : undefined}
                  >
                    {row.platform}
                  </td>

                  {/* 집행기간 */}
                  <td
                    className="px-4 py-3 bg-card text-right text-muted-foreground whitespace-nowrap tabular-nums text-xs"
                    style={pinnedCols.has('startDate') ? tdStickyStyle(getPinnedLeft('startDate', pinnedCols)) : undefined}
                  >
                    {formatDateDisplay(row.startDate)}&nbsp;~&nbsp;{formatDateDisplay(row.endDate)}
                  </td>

                  {/* 집행금액 */}
                  <td
                    className="px-4 py-3 bg-card text-right text-foreground tabular-nums whitespace-nowrap"
                    style={pinnedCols.has('budget') ? tdStickyStyle(getPinnedLeft('budget', pinnedCols)) : undefined}
                  >
                    {row.totalCost > 0 ? formatKRW(row.totalCost) : '-'}
                  </td>

                  {/* CTR */}
                  <td
                    className="px-4 py-3 bg-card text-right text-foreground tabular-nums whitespace-nowrap"
                    style={pinnedCols.has('ctr') ? tdStickyStyle(getPinnedLeft('ctr', pinnedCols)) : undefined}
                  >
                    {row.ctr > 0 ? formatPercent(row.ctr) : '-'}
                  </td>

                  {/* CPC */}
                  <td
                    className="px-4 py-3 bg-card text-right text-foreground tabular-nums whitespace-nowrap"
                    style={pinnedCols.has('cpc') ? tdStickyStyle(getPinnedLeft('cpc', pinnedCols)) : undefined}
                  >
                    {row.cpc > 0 ? formatNumber(Math.round(row.cpc)) + '원' : '-'}
                  </td>

                  {/* ROAS */}
                  <td
                    className="px-4 py-3 bg-card text-right text-foreground tabular-nums whitespace-nowrap"
                    style={pinnedCols.has('roas') ? tdStickyStyle(getPinnedLeft('roas', pinnedCols)) : undefined}
                  >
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
          <Button variant="ghost" size="icon-sm" onClick={() => handlePageChange(1)} disabled={page === 1} title="첫 페이지">«</Button>
          <Button variant="ghost" size="icon-sm" onClick={() => handlePageChange(Math.max(1, page - 1))} disabled={page === 1}>‹</Button>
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
                <Button key={p} variant={page === p ? 'default' : 'ghost'} size="icon-sm" onClick={() => handlePageChange(p as number)}>{p}</Button>
              )
            )}
          <Button variant="ghost" size="icon-sm" onClick={() => handlePageChange(Math.min(totalPages, page + 1))} disabled={page === totalPages}>›</Button>
          <Button variant="ghost" size="icon-sm" onClick={() => handlePageChange(totalPages)} disabled={page === totalPages} title="마지막 페이지">»</Button>
        </div>
      )}
    </div>
  )
}
