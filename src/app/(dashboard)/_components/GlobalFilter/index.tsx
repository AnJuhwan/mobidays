'use client'

import { DateRangeFilter } from './DateRangeFilter'
import { StatusFilter } from './StatusFilter'
import { PlatformFilter } from './PlatformFilter'
import { useFilterStore } from '@/shared/store/filterStore'

export function GlobalFilter() {
  const reset = useFilterStore((s) => s.reset)

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-4">
        <DateRangeFilter />
        <StatusFilter />
        <PlatformFilter />
        <button
          onClick={reset}
          className="ml-auto px-4 py-1.5 rounded-md text-sm border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 transition-colors"
        >
          초기화
        </button>
      </div>
    </div>
  )
}
