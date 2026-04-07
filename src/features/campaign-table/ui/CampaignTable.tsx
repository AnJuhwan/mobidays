'use client'

import { useCampaignTable, type SortKey } from '../model/useCampaignTable'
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
import type { CampaignStatus } from '@/entities/campaign'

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

function SortIcon({ active, dir }: { active: boolean; dir: 'asc' | 'desc' }) {
  return (
    <span className={`ml-1 text-xs ${active ? 'text-primary' : 'text-muted-foreground/40'}`}>
      {!active ? '↕' : dir === 'asc' ? '↑' : '↓'}
    </span>
  )
}

interface SortableHeaderProps {
  label: string
  sortKey: SortKey
  currentKey: SortKey
  dir: 'asc' | 'desc'
  onSort: (key: SortKey) => void
}

function SortableHeader({ label, sortKey, currentKey, dir, onSort }: SortableHeaderProps) {
  return (
    <th
      className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:bg-muted/50 select-none whitespace-nowrap"
      onClick={() => onSort(sortKey)}
    >
      {label}
      <SortIcon active={currentKey === sortKey} dir={dir} />
    </th>
  )
}

export function CampaignTable({ onRegister }: { onRegister: () => void }) {
  const {
    rows, totalCount, totalPages, page, setPage,
    sortKey, sortDir, handleSort,
    selectedIds, toggleSelect, toggleSelectAll,
    bulkStatus, setBulkStatus, applyBulkStatus, isUpdating,
    searchQuery, handleSearch,
    isLoading, allCount,
  } = useCampaignTable()

  return (
    <div className="bg-card rounded-xl border border-border shadow-xs">
      {/* 헤더 */}
      <div className="px-4 sm:px-6 py-4 border-b border-border flex flex-wrap items-center gap-3">
        <h2 className="text-sm font-semibold text-foreground">캠페인 관리</h2>
        <div className="flex-1 min-w-40">
          <Input
            placeholder="캠페인명 검색"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="h-8"
          />
        </div>
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {totalCount} / {allCount}건
        </span>
        <Button size="sm" onClick={onRegister} className="ml-auto whitespace-nowrap">
          캠페인 등록
        </Button>
      </div>

      {/* 일괄 변경 바 */}
      {selectedIds.size > 0 && (
        <div className="px-4 sm:px-6 py-2.5 bg-primary/5 border-b border-primary/10 flex flex-wrap items-center gap-3">
          <span className="text-sm text-primary font-medium">{selectedIds.size}개 선택됨</span>
          <SelectRoot value={bulkStatus} onValueChange={(v) => setBulkStatus(v as CampaignStatus)}>
            <SelectTrigger className="h-8 w-32">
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

      {/* 테이블 — 모바일에서 가로 스크롤 */}
      <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
        <table className="w-full text-sm min-w-180">
          <thead className="bg-muted/40">
            <tr>
              <th className="px-4 py-3 w-10">
                <Checkbox
                  checked={rows.length > 0 && selectedIds.size === rows.length}
                  onCheckedChange={toggleSelectAll}
                />
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                캠페인명
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                상태
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                매체
              </th>
              <SortableHeader label="집행기간" sortKey="startDate" currentKey={sortKey} dir={sortDir} onSort={handleSort} />
              <SortableHeader label="집행금액" sortKey="budget" currentKey={sortKey} dir={sortDir} onSort={handleSort} />
              <SortableHeader label="CTR" sortKey="ctr" currentKey={sortKey} dir={sortDir} onSort={handleSort} />
              <SortableHeader label="CPC" sortKey="cpc" currentKey={sortKey} dir={sortDir} onSort={handleSort} />
              <SortableHeader label="ROAS" sortKey="roas" currentKey={sortKey} dir={sortDir} onSort={handleSort} />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr>
                <td colSpan={9}>
                  <LoadingSpinner height="h-40" />
                </td>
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
                  <td className="px-4 py-3 font-medium text-foreground max-w-50 truncate">
                    {row.name}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={row.status}>{STATUS_LABELS[row.status]}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{row.platform}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground whitespace-nowrap tabular-nums">
                    {formatDateDisplay(row.startDate)} ~ {formatDateDisplay(row.endDate)}
                  </td>
                  <td className="px-4 py-3 text-right text-foreground tabular-nums">
                    {row.totalCost > 0 ? formatKRW(row.totalCost) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right text-foreground tabular-nums">
                    {row.ctr > 0 ? formatPercent(row.ctr) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right text-foreground tabular-nums">
                    {row.cpc > 0 ? formatNumber(Math.round(row.cpc)) + '원' : '-'}
                  </td>
                  <td className="px-4 py-3 text-right text-foreground tabular-nums">
                    {row.roas > 0 ? formatPercent(row.roas, 0) : '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <div className="px-4 sm:px-6 py-3 border-t border-border flex items-center justify-center gap-1">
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
                <span key={`e${idx}`} className="px-2 text-muted-foreground text-sm">…</span>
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
        </div>
      )}
    </div>
  )
}
