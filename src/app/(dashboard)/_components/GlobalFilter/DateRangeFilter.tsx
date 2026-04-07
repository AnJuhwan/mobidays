'use client'

import { useFilterStore } from '@/shared/store/filterStore'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function DateRangeFilter() {
  const { dateFrom, dateTo, setDateRange } = useFilterStore()

  return (
    <div className="flex items-center gap-2">
      <Label className="text-muted-foreground whitespace-nowrap text-xs">집행 기간</Label>
      <Input
        type="date"
        value={dateFrom}
        max={dateTo}
        onChange={(e) => setDateRange(e.target.value, dateTo)}
        className="h-8 w-36"
      />
      <span className="text-muted-foreground text-sm">~</span>
      <Input
        type="date"
        value={dateTo}
        min={dateFrom}
        onChange={(e) => setDateRange(dateFrom, e.target.value)}
        className="h-8 w-36"
      />
    </div>
  )
}
