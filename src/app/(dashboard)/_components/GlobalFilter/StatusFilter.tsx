'use client'

import { useFilterStore } from '../../_store/filterStore'
import { cn } from '@/shared/lib/utils'
import type { CampaignStatus } from '@/entities/campaign'

const STATUS_OPTIONS: { value: CampaignStatus; label: string; inactiveColor: string; activeColor: string }[] = [
  { value: 'active', label: '진행중',   inactiveColor: 'border-emerald-200 text-emerald-600 hover:bg-emerald-50', activeColor: 'bg-emerald-500 border-emerald-500 text-white' },
  { value: 'paused', label: '일시중지', inactiveColor: 'border-orange-200  text-orange-500  hover:bg-orange-50',  activeColor: 'bg-orange-400  border-orange-400  text-white'  },
  { value: 'ended',  label: '종료',     inactiveColor: 'border-slate-200   text-slate-400   hover:bg-slate-50',   activeColor: 'bg-slate-400   border-slate-400   text-white'   },
]

export function StatusFilter() {
  const { statuses, toggleStatus } = useFilterStore()

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <span className="text-xs text-gray-500 whitespace-nowrap shrink-0">상태</span>
      <div className="flex gap-1 flex-wrap">
        {STATUS_OPTIONS.map(({ value, label, inactiveColor, activeColor }) => (
          <button
            key={value}
            onClick={() => toggleStatus(value)}
            className={cn(
              'h-7 px-2.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap',
              statuses.includes(value) ? activeColor : inactiveColor
            )}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
