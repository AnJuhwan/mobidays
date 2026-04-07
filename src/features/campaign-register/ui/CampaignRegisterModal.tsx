'use client'

import { useEffect } from 'react'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import type { Platform } from '@/entities/campaign'

const PLATFORM_OPTIONS: Platform[] = ['Google', 'Meta', 'Naver']

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1 text-xs text-destructive">{message}</p>
}

interface Props {
  open: boolean
  onClose: () => void
}

export function CampaignRegisterModal({ open, onClose }: Props) {
  const { form, errors, setField, submit, reset, isSubmitting } = useCampaignRegister(onClose)

  // iOS Safari 포함 모든 브라우저에서 모달 열릴 때 스크롤 잠금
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
            <Input
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="2자 ~ 100자"
              aria-invalid={!!errors.name}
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
            <Input
              type="number"
              inputMode="numeric"
              value={form.budget}
              onChange={(e) => setField('budget', e.target.value)}
              placeholder="100 ~ 1,000,000,000"
              min={100}
              max={1_000_000_000}
              aria-invalid={!!errors.budget}
            />
            <FieldError message={errors.budget} />
          </div>

          {/* 집행 금액 */}
          <div className="space-y-1.5">
            <Label>집행 금액 (원) <span className="text-destructive">*</span></Label>
            <Input
              type="number"
              inputMode="numeric"
              value={form.cost}
              onChange={(e) => setField('cost', e.target.value)}
              placeholder="0 ~ 예산 이하"
              min={0}
              max={1_000_000_000}
              aria-invalid={!!errors.cost}
            />
            <FieldError message={errors.cost} />
          </div>

          {/* 시작일 / 종료일 */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>시작일 <span className="text-destructive">*</span></Label>
              <Input
                type="date"
                value={form.startDate}
                onChange={(e) => setField('startDate', e.target.value)}
                aria-invalid={!!errors.startDate}
              />
              <FieldError message={errors.startDate} />
            </div>
            <div className="space-y-1.5">
              <Label>종료일 <span className="text-destructive">*</span></Label>
              <Input
                type="date"
                value={form.endDate}
                min={form.startDate || undefined}
                onChange={(e) => setField('endDate', e.target.value)}
                aria-invalid={!!errors.endDate}
              />
              <FieldError message={errors.endDate} />
            </div>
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
