'use client'

import { useFilterStore } from '@/shared/store/filterStore'
import { cn } from '@/lib/utils'
import type { CampaignStatus } from '@/entities/campaign'

const STATUS_OPTIONS: { value: CampaignStatus; label: string; color: string; activeColor: string }[] = [
  { value: 'active', label: '진행중',   color: 'border-emerald-200 text-emerald-600 hover:bg-emerald-50', activeColor: 'bg-emerald-500 border-emerald-500 text-white hover:bg-emerald-600' },
  { value: 'paused', label: '일시중지', color: 'border-orange-200  text-orange-500  hover:bg-orange-50',  activeColor: 'bg-orange-400  border-orange-400  text-white hover:bg-orange-500' },
  { value: 'ended',  label: '종료',     color: 'border-slate-200   text-slate-500   hover:bg-slate-50',   activeColor: 'bg-slate-400   border-slate-400   text-white hover:bg-slate-500'  },
]

export function StatusFilter() {
  const { statuses, toggleStatus } = useFilterStore()

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground whitespace-nowrap">상태</span>
      <div className="flex gap-1">
        {STATUS_OPTIONS.map(({ value, label, color, activeColor }) => {
          const active = statuses.includes(value)
          return (
            <button
              key={value}
              onClick={() => toggleStatus(value)}
              className={cn(
                'h-7 px-2.5 rounded-md text-xs font-medium border transition-colors',
                active ? activeColor : color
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
