'use client'

import { useFilterStore } from '@/shared/store/filterStore'

export function DateRangeFilter() {
  const { dateFrom, dateTo, setDateRange } = useFilterStore()

  return (
    <div className="flex items-center gap-2">
      <label className="text-sm font-medium text-gray-700 whitespace-nowrap">집행 기간</label>
      <input
        type="date"
        value={dateFrom}
        max={dateTo}
        onChange={(e) => setDateRange(e.target.value, dateTo)}
        className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <span className="text-gray-400">~</span>
      <input
        type="date"
        value={dateTo}
        min={dateFrom}
        onChange={(e) => setDateRange(dateFrom, e.target.value)}
        className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  )
}
