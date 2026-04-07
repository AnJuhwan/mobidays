'use client'

import { useFilterStore } from '@/shared/store/filterStore'
import type { Platform } from '@/entities/campaign'

const PLATFORM_OPTIONS: { value: Platform; label: string }[] = [
  { value: 'Google', label: 'Google' },
  { value: 'Meta', label: 'Meta' },
  { value: 'Naver', label: 'Naver' },
]

export function PlatformFilter() {
  const { platforms, togglePlatform } = useFilterStore()

  return (
    <div className="flex items-center gap-2">
      <label className="text-sm font-medium text-gray-700 whitespace-nowrap">매체</label>
      <div className="flex gap-1">
        {PLATFORM_OPTIONS.map(({ value, label }) => {
          const isActive = platforms.includes(value)
          return (
            <button
              key={value}
              onClick={() => togglePlatform(value)}
              className={`px-3 py-1.5 rounded-md text-sm border transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-600'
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
