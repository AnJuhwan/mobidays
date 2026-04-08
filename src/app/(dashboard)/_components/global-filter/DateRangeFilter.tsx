'use client'

import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { ko } from 'date-fns/locale'
import { useFilterStore } from '@/shared/store/filterStore'
import { Calendar } from '@/components/ui/calendar'
import { PopoverRoot, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { CalendarIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

function toDate(str: string): Date | undefined {
  if (!str) return undefined
  try { return parseISO(str) } catch { return undefined }
}

interface DateButtonProps {
  value: string
  placeholder: string
  open: boolean
  onOpenChange: (o: boolean) => void
  children: React.ReactNode
}

function DateButton({ value, placeholder, open, onOpenChange, children }: DateButtonProps) {
  const date = toDate(value)
  return (
    <PopoverRoot open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            'flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-medium transition-colors',
            'min-w-0 flex-1 sm:flex-none sm:min-w-28',
            date
              ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
              : 'border-gray-200 bg-white text-gray-400 hover:bg-gray-50'
          )}
        >
          <CalendarIcon className="h-3.5 w-3.5 shrink-0 opacity-60" />
          <span className="truncate">
            {date ? format(date, 'yy.MM.dd', { locale: ko }) : placeholder}
          </span>
        </button>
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
  const toDate_  = toDate(dateTo)

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs text-gray-500 whitespace-nowrap shrink-0">기간</span>
      <div className="flex items-center gap-1 flex-1 sm:flex-none">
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
        <span className="text-gray-300 text-xs">~</span>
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
    </div>
  )
}
