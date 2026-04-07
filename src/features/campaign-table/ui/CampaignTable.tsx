'use client'

import { useCampaignTable, type SortKey } from '../model/useCampaignTable'
import { formatKRW, formatPercent, formatNumber } from '@/shared/lib/format'
import { formatDateDisplay } from '@/shared/lib/date'
import type { CampaignStatus } from '@/entities/campaign'

const STATUS_LABELS: Record<CampaignStatus, string> = {
  active: '진행중',
  paused: '일시중지',
  ended: '종료',
}

const STATUS_BADGE: Record<CampaignStatus, string> = {
  active: 'bg-green-100 text-green-700',
  paused: 'bg-yellow-100 text-yellow-700',
  ended: 'bg-gray-100 text-gray-500',
}

const BULK_STATUS_OPTIONS: { value: CampaignStatus; label: string }[] = [
  { value: 'active', label: '진행중' },
  { value: 'paused', label: '일시중지' },
  { value: 'ended', label: '종료' },
]

function SortIcon({ active, dir }: { active: boolean; dir: 'asc' | 'desc' }) {
  return (
    <span className={`ml-1 text-xs ${active ? 'text-blue-600' : 'text-gray-300'}`}>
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
      className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
      onClick={() => onSort(sortKey)}
    >
      {label}
      <SortIcon active={currentKey === sortKey} dir={dir} />
    </th>
  )
}

export function CampaignTable({ onRegister }: { onRegister: () => void }) {
  const {
    rows,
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
    allCount,
  } = useCampaignTable()

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 flex flex-wrap items-center gap-3">
        <h2 className="text-base font-semibold text-gray-900">캠페인 관리</h2>
        <div className="flex-1 min-w-[200px]">
          <input
            type="text"
            placeholder="캠페인명 검색"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <span className="text-sm text-gray-500">
          {totalCount} / {allCount}건
        </span>
        <button
          onClick={onRegister}
          className="ml-auto px-4 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
        >
          캠페인 등록
        </button>
      </div>

      {/* Bulk action bar */}
      {selectedIds.size > 0 && (
        <div className="px-6 py-2 bg-blue-50 border-b border-blue-100 flex items-center gap-3">
          <span className="text-sm text-blue-700 font-medium">{selectedIds.size}개 선택됨</span>
          <select
            value={bulkStatus}
            onChange={(e) => setBulkStatus(e.target.value as CampaignStatus)}
            className="border border-blue-300 rounded-md px-2 py-1 text-sm bg-white focus:outline-none"
          >
            {BULK_STATUS_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <button
            onClick={applyBulkStatus}
            disabled={isUpdating}
            className="px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isUpdating ? '적용 중...' : '일괄 변경'}
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={rows.length > 0 && selectedIds.size === rows.length}
                  onChange={toggleSelectAll}
                  className="rounded"
                />
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                캠페인명
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                상태
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                매체
              </th>
              <SortableHeader label="집행기간" sortKey="startDate" currentKey={sortKey} dir={sortDir} onSort={handleSort} />
              <SortableHeader label="집행금액" sortKey="budget" currentKey={sortKey} dir={sortDir} onSort={handleSort} />
              <SortableHeader label="CTR" sortKey="ctr" currentKey={sortKey} dir={sortDir} onSort={handleSort} />
              <SortableHeader label="CPC" sortKey="cpc" currentKey={sortKey} dir={sortDir} onSort={handleSort} />
              <SortableHeader label="ROAS" sortKey="roas" currentKey={sortKey} dir={sortDir} onSort={handleSort} />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-400">
                  로딩 중...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-400">
                  조건에 맞는 캠페인이 없습니다
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(row.id)}
                      onChange={() => toggleSelect(row.id)}
                      className="rounded"
                    />
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900 max-w-[200px] truncate">
                    {row.name}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[row.status]}`}>
                      {STATUS_LABELS[row.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{row.platform}</td>
                  <td className="px-4 py-3 text-right text-gray-600 whitespace-nowrap">
                    {formatDateDisplay(row.startDate)} ~ {formatDateDisplay(row.endDate)}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-900">
                    {row.totalCost > 0 ? formatKRW(row.totalCost) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-900">
                    {row.ctr > 0 ? formatPercent(row.ctr) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-900">
                    {row.cpc > 0 ? formatNumber(Math.round(row.cpc)) + '원' : '-'}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-900">
                    {row.roas > 0 ? formatPercent(row.roas, 0) : '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-6 py-3 border-t border-gray-200 flex items-center justify-center gap-1">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-2 py-1 rounded text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-100"
          >
            ‹
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
            .reduce<(number | '...')[]>((acc, p, idx, arr) => {
              if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push('...')
              acc.push(p)
              return acc
            }, [])
            .map((p, idx) =>
              p === '...' ? (
                <span key={`e${idx}`} className="px-2 py-1 text-gray-400">…</span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p as number)}
                  className={`px-3 py-1 rounded text-sm ${
                    page === p
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {p}
                </button>
              )
            )}
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="px-2 py-1 rounded text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-100"
          >
            ›
          </button>
        </div>
      )}
    </div>
  )
}
