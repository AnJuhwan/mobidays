'use client'

import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { ko } from 'date-fns/locale'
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

function DateButton({
  value,
  placeholder,
  open,
  onOpenChange,
  children,
}: {
  value: string
  placeholder: string
  open: boolean
  onOpenChange: (o: boolean) => void
  children: React.ReactNode
}) {
  const date = toDate(value)
  return (
    <PopoverRoot open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            'h-8 gap-1.5 text-left font-normal min-w-32',
            !date && 'text-muted-foreground'
          )}
        >
          <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <span className="text-xs">
            {date ? format(date, 'yyyy.MM.dd', { locale: ko }) : placeholder}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        {children}
      </PopoverContent>
    </PopoverRoot>
  )
}

export function DateRangeFilter() {
  const { dateFrom, dateTo, setDateRange } = useFilterStore()
  const [fromOpen, setFromOpen] = useState(false)
  const [toOpen, setToOpen] = useState(false)

  const fromDate = toDate(dateFrom)
  const toDate_ = toDate(dateTo)

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs text-muted-foreground whitespace-nowrap">집행 기간</span>

      <DateButton value={dateFrom} placeholder="시작일" open={fromOpen} onOpenChange={setFromOpen}>
        <Calendar
          mode="single"
          selected={fromDate}
          defaultMonth={fromDate}
          onSelect={(d) => {
            setDateRange(d ? format(d, 'yyyy-MM-dd') : '', dateTo)
            setFromOpen(false)
          }}
          disabled={(d) => (toDate_ ? d > toDate_ : false)}
        />
      </DateButton>

      <span className="text-muted-foreground text-sm">~</span>

      <DateButton value={dateTo} placeholder="종료일" open={toOpen} onOpenChange={setToOpen}>
        <Calendar
          mode="single"
          selected={toDate_}
          defaultMonth={toDate_}
          onSelect={(d) => {
            setDateRange(dateFrom, d ? format(d, 'yyyy-MM-dd') : '')
            setToOpen(false)
          }}
          disabled={(d) => (fromDate ? d < fromDate : false)}
        />
      </DateButton>
    </div>
  )
}
