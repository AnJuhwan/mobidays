'use client'

import * as React from 'react'
import { DayPicker, type DayPickerProps } from 'react-day-picker'
import { ko } from 'date-fns/locale'
import { cn } from '@/shared/lib/utils'
import { buttonVariants } from '@/shared/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export type CalendarProps = DayPickerProps

// 현재 연도 기준 -10 ~ +3년 범위
const THIS_YEAR = new Date().getFullYear()
const START_MONTH = new Date(THIS_YEAR - 10, 0)
const END_MONTH   = new Date(THIS_YEAR + 3, 11)

export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      locale={ko}
      showOutsideDays={showOutsideDays}
      // 연/월 드롭다운 — 화살표는 헤더에 같이 배치
      captionLayout="dropdown"
      startMonth={START_MONTH}
      endMonth={END_MONTH}
      className={cn('p-3', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row gap-4',
        month: 'flex flex-col gap-3',

        // 헤더: 화살표 ← [드롭다운] →  한 줄로
        month_caption: 'flex items-center justify-between h-9 px-1 gap-1',
        caption_label: 'hidden', // dropdown 모드에서 기본 텍스트 라벨 숨김

        // 드롭다운 컨테이너 (년 + 월 select 감싸는 div)
        dropdowns: 'flex items-center gap-1 flex-1 justify-center',

        // 각 드롭다운 wrapper
        dropdown: 'relative',

        // select 요소 스타일
        dropdown_root:
          'text-sm font-semibold text-foreground bg-transparent ' +
          'border border-border rounded-md px-2 py-1 ' +
          'cursor-pointer appearance-none ' +
          'hover:bg-accent transition-colors outline-none ' +
          'focus-visible:ring-2 focus-visible:ring-ring',

        // 네비게이션 버튼 (← →) — 헤더 좌우에 배치
        nav: 'flex items-center gap-1',
        button_previous: cn(
          buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
        ),
        button_next: cn(
          buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
        ),

        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday:
          'text-muted-foreground w-9 h-8 flex items-center justify-center text-[0.75rem] font-medium',
        week: 'flex w-full mt-1',
        day: cn(
          'relative p-0 text-center focus-within:relative focus-within:z-20',
          'h-9 w-9'
        ),
        day_button: cn(
          'h-9 w-9 rounded-md text-sm font-normal transition-colors',
          'hover:bg-accent hover:text-accent-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          'aria-selected:opacity-100'
        ),
        range_start: 'day-range-start rounded-l-md',
        range_end: 'day-range-end rounded-r-md',
        selected:
          '[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary [&>button]:hover:text-primary-foreground',
        range_middle:
          '[&>button]:bg-accent [&>button]:text-accent-foreground [&>button]:rounded-none',
        today:
          '[&>button]:bg-accent [&>button]:text-accent-foreground [&>button]:font-semibold',
        outside:
          '[&>button]:text-muted-foreground/40 [&>button]:aria-selected:bg-accent/50 [&>button]:aria-selected:text-muted-foreground',
        disabled:
          '[&>button]:text-muted-foreground/40 [&>button]:pointer-events-none',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === 'left'
            ? <ChevronLeft className="h-4 w-4" />
            : <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  )
}
