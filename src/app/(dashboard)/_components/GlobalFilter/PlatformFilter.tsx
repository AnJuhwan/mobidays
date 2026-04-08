'use client'

import { useFilterStore } from '@/shared/store/filterStore'
import { cn } from '@/lib/utils'
import type { Platform } from '@/entities/campaign'

const PLATFORM_OPTIONS: { value: Platform; label: string }[] = [
  { value: 'Google', label: 'Google' },
  { value: 'Meta',   label: 'Meta'   },
  { value: 'Naver',  label: 'Naver'  },
]

export function PlatformFilter() {
  const { platforms, togglePlatform } = useFilterStore()

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground whitespace-nowrap">매체</span>
      <div className="flex gap-1">
        {PLATFORM_OPTIONS.map(({ value, label }) => {
          const active = platforms.includes(value)
          return (
            <button
              key={value}
              onClick={() => togglePlatform(value)}
              className={cn(
                'h-7 px-2.5 rounded-md text-xs font-medium border transition-colors',
                active
                  ? 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
                  : 'border-gray-200 text-gray-500 hover:bg-gray-50'
              )}
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
