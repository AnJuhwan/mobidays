'use client'

import { DateRangeFilter } from './DateRangeFilter'
import { StatusFilter } from './StatusFilter'
import { PlatformFilter } from './PlatformFilter'
import { useFilterStore } from '@/shared/store/filterStore'

export function GlobalFilter() {
  const reset = useFilterStore((s) => s.reset)

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
      {/* 헤더 */}
      <div className="px-4 py-2.5 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591L15 12.75V19.5a.75.75 0 0 1-.39.658l-3 1.5a.75.75 0 0 1-1.11-.658v-9L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
          </svg>
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">필터</span>
        </div>
        <button
          onClick={reset}
          className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
          초기화
        </button>
      </div>

      {/* 필터 영역 — 모바일: 세로 스택 / 데스크탑: 가로 */}
      <div className="px-4 py-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-2.5">
        <DateRangeFilter />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-x-5 sm:gap-y-2.5">
          <StatusFilter />
          <PlatformFilter />
        </div>
      </div>
    </div>
  )
}
