'use client'

import { useEffect } from 'react'
import { useCampaignRegister } from '../model/useCampaignRegister'
import type { Platform } from '@/entities/campaign'

const PLATFORM_OPTIONS: Platform[] = ['Google', 'Meta', 'Naver']

interface Props {
  open: boolean
  onClose: () => void
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1 text-xs text-red-500">{message}</p>
}

export function CampaignRegisterModal({ open, onClose }: Props) {
  const { form, errors, setField, submit, reset, isSubmitting } = useCampaignRegister(onClose)

  useEffect(() => {
    if (!open) reset()
  }, [open, reset])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900">캠페인 등록</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {/* 캠페인명 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              캠페인명 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="2자 ~ 100자"
              className={`w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.name ? 'border-red-400' : 'border-gray-300'
              }`}
            />
            <FieldError message={errors.name} />
          </div>

          {/* 광고 매체 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              광고 매체 <span className="text-red-500">*</span>
            </label>
            <select
              value={form.platform}
              onChange={(e) => setField('platform', e.target.value as Platform)}
              className={`w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.platform ? 'border-red-400' : 'border-gray-300'
              }`}
            >
              <option value="">선택해주세요</option>
              {PLATFORM_OPTIONS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <FieldError message={errors.platform} />
          </div>

          {/* 예산 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              예산 (원) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={form.budget}
              onChange={(e) => setField('budget', e.target.value)}
              placeholder="100 ~ 1,000,000,000"
              min={100}
              max={1_000_000_000}
              className={`w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.budget ? 'border-red-400' : 'border-gray-300'
              }`}
            />
            <FieldError message={errors.budget} />
          </div>

          {/* 집행 금액 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              집행 금액 (원) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={form.cost}
              onChange={(e) => setField('cost', e.target.value)}
              placeholder="0 ~ 예산 이하"
              min={0}
              max={1_000_000_000}
              className={`w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.cost ? 'border-red-400' : 'border-gray-300'
              }`}
            />
            <FieldError message={errors.cost} />
          </div>

          {/* 시작일 / 종료일 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                시작일 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setField('startDate', e.target.value)}
                className={`w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.startDate ? 'border-red-400' : 'border-gray-300'
                }`}
              />
              <FieldError message={errors.startDate} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                종료일 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.endDate}
                min={form.startDate || undefined}
                onChange={(e) => setField('endDate', e.target.value)}
                className={`w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.endDate ? 'border-red-400' : 'border-gray-300'
                }`}
              />
              <FieldError message={errors.endDate} />
            </div>
          </div>

          {/* 상태 고정 안내 */}
          <div className="bg-gray-50 rounded-md px-3 py-2 text-sm text-gray-500">
            상태: <span className="text-green-600 font-medium">진행중 (자동 설정)</span>
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-md hover:bg-gray-50 transition-colors"
          >
            취소
          </button>
          <button
            onClick={submit}
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? '등록 중...' : '등록'}
          </button>
        </div>
      </div>
    </div>
  )
}
