'use client'

import { useFilterStore } from '@/shared/store/filterStore'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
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
      <Label className="text-muted-foreground whitespace-nowrap text-xs">상태</Label>
      <div className="flex gap-1">
        {STATUS_OPTIONS.map(({ value, label }) => (
          <Button
            key={value}
            size="sm"
            variant={statuses.length === 0 || statuses.includes(value) ? 'default' : 'outline'}
            onClick={() => toggleStatus(value)}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  )
}
