'use client'

import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { ko } from 'date-fns/locale'
import type { DateRange } from 'react-day-picker'
import { useFilterStore } from '@/shared/store/filterStore'
import { Calendar } from '@/components/ui/calendar'
import { PopoverRoot, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { CalendarIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

function toDate(str: string): Date | undefined {
  if (!str) return undefined
  try { return parseISO(str) } catch { return undefined }
}

export function DateRangeFilter() {
  const { dateFrom, dateTo, setDateRange } = useFilterStore()
  const [open, setOpen] = useState(false)

  const selected: DateRange = {
    from: toDate(dateFrom),
    to: toDate(dateTo),
  }

  function handleSelect(range: DateRange | undefined) {
    const from = range?.from ? format(range.from, 'yyyy-MM-dd') : ''
    const to = range?.to ? format(range.to, 'yyyy-MM-dd') : ''
    setDateRange(from, to)
    if (range?.from && range?.to) setOpen(false)
  }

  const label =
    selected.from && selected.to
      ? `${format(selected.from, 'yyyy.MM.dd', { locale: ko })} ~ ${format(selected.to, 'yyyy.MM.dd', { locale: ko })}`
      : selected.from
      ? format(selected.from, 'yyyy.MM.dd', { locale: ko })
      : '기간 선택'

  return (
    <PopoverRoot open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            'h-8 justify-start gap-2 text-left font-normal min-w-52',
            !selected.from && 'text-muted-foreground'
          )}
        >
          <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate text-xs">{label}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          selected={selected}
          onSelect={handleSelect}
          numberOfMonths={2}
          defaultMonth={selected.from}
        />
      </PopoverContent>
    </PopoverRoot>
  )
}
