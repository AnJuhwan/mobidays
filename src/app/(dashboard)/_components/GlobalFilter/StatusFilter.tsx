'use client'

import { useFilterStore } from '@/shared/store/filterStore'
import type { CampaignStatus } from '@/entities/campaign'

const STATUS_OPTIONS: { value: CampaignStatus; label: string }[] = [
  { value: 'active', label: '진행중' },
  { value: 'paused', label: '일시중지' },
  { value: 'ended', label: '종료' },
]

export function StatusFilter() {
  const { statuses, toggleStatus } = useFilterStore()

  return (
    <div className="flex items-center gap-2">
      <label className="text-sm font-medium text-gray-700 whitespace-nowrap">상태</label>
      <div className="flex gap-1">
        {STATUS_OPTIONS.map(({ value, label }) => {
          const isActive = statuses.includes(value)
          return (
            <button
              key={value}
              onClick={() => toggleStatus(value)}
              className={`px-3 py-1.5 rounded-md text-sm border transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
