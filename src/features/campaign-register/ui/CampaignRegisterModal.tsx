'use client'

import { useEffect, useRef, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { useCampaignRegister } from '../model/useCampaignRegister'
import { useScrollLock } from '@/shared/hooks/useScrollLock'
import {
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogBody,
  DialogClose,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { PopoverRoot, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { CalendarIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Platform } from '@/entities/campaign'

const PLATFORM_OPTIONS: Platform[] = ['Google', 'Meta', 'Naver']

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1 text-xs text-destructive">{message}</p>
}

// ── CurrencyInput: comma 포맷 + 커서 위치 유지 ──────────────────────────────
interface CurrencyInputProps extends Omit<React.ComponentProps<'input'>, 'onChange' | 'value' | 'type'> {
  value: string        // raw digits only
  onChange: (raw: string) => void
}

function CurrencyInput({ value, onChange, className, ...props }: CurrencyInputProps) {
  const ref = useRef<HTMLInputElement>(null)
  const formatted = value ? Number(value).toLocaleString('ko-KR') : ''

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = e.currentTarget
    const cursorPos = el.selectionStart ?? 0

    // Count digits before cursor in the current (pre-update) value
    const digitsBeforeCursor = el.value.slice(0, cursorPos).replace(/[^\d]/g, '').length
    const rawNew = el.value.replace(/[^\d]/g, '')

    onChange(rawNew)

    // Restore cursor after React re-render
    requestAnimationFrame(() => {
      if (!ref.current) return
      const newFormatted = rawNew ? Number(rawNew).toLocaleString('ko-KR') : ''
      let digitCount = 0
      let newCursor = newFormatted.length
      for (let i = 0; i < newFormatted.length; i++) {
        if (/\d/.test(newFormatted[i])) digitCount++
        if (digitCount === digitsBeforeCursor) {
          newCursor = i + 1
          break
        }
      }
      ref.current.setSelectionRange(newCursor, newCursor)
    })
  }

  return (
    <input
      ref={ref}
      type="text"
      inputMode="numeric"
      value={formatted}
      onChange={handleChange}
      data-slot="input"
      className={cn(
        'flex h-9 w-full rounded-lg border border-input bg-background px-3 py-1 shadow-xs transition-[color,box-shadow] outline-none',
        'placeholder:text-muted-foreground',
        'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
        'aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20',
        'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
        'text-[16px] sm:text-sm',
        className
      )}
      {...props}
    />
  )
}

// ── DatePickerField: 단일 날짜 선택 팝오버 ──────────────────────────────────
interface DatePickerFieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  error?: string
  disabledDate?: (d: Date) => boolean
  required?: boolean
}

function DatePickerField({ label, value, onChange, error, disabledDate, required }: DatePickerFieldProps) {
  const [open, setOpen] = useState(false)
  const date = value ? parseISO(value) : undefined

  return (
    <div className="space-y-1.5">
      <Label>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <PopoverRoot open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              'w-full h-9 justify-start gap-2 text-left font-normal text-[16px] sm:text-sm',
              !value && 'text-muted-foreground'
            )}
            aria-invalid={!!error}
          >
            <CalendarIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
            {value ? format(parseISO(value), 'yyyy.MM.dd') : '날짜 선택'}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            defaultMonth={date}
            onSelect={(d) => {
              onChange(d ? format(d, 'yyyy-MM-dd') : '')
              setOpen(false)
            }}
            disabled={disabledDate}
          />
        </PopoverContent>
      </PopoverRoot>
      <FieldError message={error} />
    </div>
  )
}

// ── Main Modal ───────────────────────────────────────────────────────────────
interface Props {
  open: boolean
  onClose: () => void
}

export function CampaignRegisterModal({ open, onClose }: Props) {
  const { form, errors, setField, submit, reset, isSubmitting } = useCampaignRegister(onClose)

  useScrollLock(open)

  useEffect(() => {
    if (!open) reset()
  }, [open, reset])

  return (
    <DialogRoot open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="w-[calc(100%-2rem)] sm:w-full">
        <DialogHeader>
          <DialogTitle>캠페인 등록</DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon-sm" aria-label="닫기">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </Button>
          </DialogClose>
        </DialogHeader>

        <DialogBody>
          {/* 캠페인명 */}
          <div className="space-y-1.5">
            <Label>캠페인명 <span className="text-destructive">*</span></Label>
            <input
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="2자 ~ 100자"
              aria-invalid={!!errors.name}
              data-slot="input"
              className={cn(
                'flex h-9 w-full rounded-lg border border-input bg-background px-3 py-1 shadow-xs transition-[color,box-shadow] outline-none',
                'placeholder:text-muted-foreground',
                'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
                'aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20',
                'text-[16px] sm:text-sm'
              )}
            />
            <FieldError message={errors.name} />
          </div>

          {/* 광고 매체 */}
          <div className="space-y-1.5">
            <Label>광고 매체 <span className="text-destructive">*</span></Label>
            <SelectRoot
              value={form.platform}
              onValueChange={(v) => setField('platform', v as Platform)}
            >
              <SelectTrigger aria-invalid={!!errors.platform} className="w-full">
                <SelectValue placeholder="선택해주세요" />
              </SelectTrigger>
              <SelectContent>
                {PLATFORM_OPTIONS.map((p) => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </SelectRoot>
            <FieldError message={errors.platform} />
          </div>

          {/* 예산 */}
          <div className="space-y-1.5">
            <Label>예산 (원) <span className="text-destructive">*</span></Label>
            <CurrencyInput
              value={form.budget}
              onChange={(v) => setField('budget', v)}
              placeholder="100 ~ 1,000,000,000"
              aria-invalid={!!errors.budget}
            />
            <FieldError message={errors.budget} />
          </div>

          {/* 집행 금액 */}
          <div className="space-y-1.5">
            <Label>집행 금액 (원) <span className="text-destructive">*</span></Label>
            <CurrencyInput
              value={form.cost}
              onChange={(v) => setField('cost', v)}
              placeholder="0 ~ 예산 이하"
              aria-invalid={!!errors.cost}
            />
            <FieldError message={errors.cost} />
          </div>

          {/* 시작일 / 종료일 */}
          <div className="grid grid-cols-2 gap-3">
            <DatePickerField
              label="시작일"
              value={form.startDate}
              onChange={(v) => setField('startDate', v)}
              error={errors.startDate}
              required
            />
            <DatePickerField
              label="종료일"
              value={form.endDate}
              onChange={(v) => setField('endDate', v)}
              error={errors.endDate}
              required
              disabledDate={(d) =>
                form.startDate ? d <= parseISO(form.startDate) : false
              }
            />
          </div>

          {/* 상태 고정 안내 */}
          <div className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
            상태: <span className="text-emerald-600 font-medium">진행중 (자동 설정)</span>
          </div>
        </DialogBody>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="flex-1">취소</Button>
          <Button onClick={submit} disabled={isSubmitting} className="flex-1">
            {isSubmitting ? '등록 중...' : '등록'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  )
}
