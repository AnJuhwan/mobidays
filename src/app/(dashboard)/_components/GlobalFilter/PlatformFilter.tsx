'use client'

import { useFilterStore } from '@/shared/store/filterStore'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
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
      <Label className="text-muted-foreground whitespace-nowrap text-xs">매체</Label>
      <div className="flex gap-1">
        {PLATFORM_OPTIONS.map(({ value, label }) => (
          <Button
            key={value}
            size="sm"
            variant={platforms.length === 0 || platforms.includes(value) ? 'default' : 'outline'}
            onClick={() => togglePlatform(value)}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  )
}
