import { useState, useCallback } from 'react'
import { useCampaignStore } from '@/shared/store/campaignStore'
import { generateId } from '@/shared/lib/format'
import type { Platform, CampaignStatus } from '@/entities/campaign'

export interface RegisterForm {
  name: string
  platform: Platform | ''
  budget: string
  cost: string
  startDate: string
  endDate: string
}

export interface FormErrors {
  name?: string
  platform?: string
  budget?: string
  cost?: string
  startDate?: string
  endDate?: string
}

const INITIAL_FORM: RegisterForm = {
  name: '',
  platform: '',
  budget: '',
  cost: '',
  startDate: '',
  endDate: '',
}

function validateForm(form: RegisterForm): FormErrors {
  const errors: FormErrors = {}

  if (!form.name.trim()) {
    errors.name = '캠페인명을 입력해주세요'
  } else if (form.name.trim().length < 2) {
    errors.name = '최소 2자 이상 입력해주세요'
  } else if (form.name.trim().length > 100) {
    errors.name = '100자 이하로 입력해주세요'
  }

  if (!form.platform) {
    errors.platform = '광고 매체를 선택해주세요'
  }

  const budget = parseInt(form.budget, 10)
  if (!form.budget) {
    errors.budget = '예산을 입력해주세요'
  } else if (isNaN(budget) || !Number.isInteger(budget)) {
    errors.budget = '정수로 입력해주세요'
  } else if (budget < 100) {
    errors.budget = '최소 100원 이상이어야 합니다'
  } else if (budget > 1_000_000_000) {
    errors.budget = '10억 원을 초과할 수 없습니다'
  }

  const cost = parseInt(form.cost, 10)
  if (form.cost === '') {
    errors.cost = '집행 금액을 입력해주세요'
  } else if (isNaN(cost) || !Number.isInteger(cost)) {
    errors.cost = '정수로 입력해주세요'
  } else if (cost < 0) {
    errors.cost = '0원 이상이어야 합니다'
  } else if (cost > 1_000_000_000) {
    errors.cost = '10억 원을 초과할 수 없습니다'
  } else if (!isNaN(budget) && cost > budget) {
    errors.cost = '예산을 초과할 수 없습니다'
  }

  if (!form.startDate) {
    errors.startDate = '시작일을 선택해주세요'
  }

  if (!form.endDate) {
    errors.endDate = '종료일을 선택해주세요'
  } else if (form.startDate && form.endDate <= form.startDate) {
    errors.endDate = '종료일은 시작일 이후여야 합니다'
  }

  return errors
}

export function useCampaignRegister(onSuccess: () => void) {
  const addCampaign = useCampaignStore((s) => s.addCampaign)
  const [form, setForm] = useState<RegisterForm>(INITIAL_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const setField = useCallback(<K extends keyof RegisterForm>(key: K, value: RegisterForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }, [])

  const submit = useCallback(() => {
    const validationErrors = validateForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    try {
      const prefix = form.platform === 'Google' ? 'GGL' : form.platform === 'Meta' ? 'META' : 'NAV'
      addCampaign(
        {
          id: generateId(prefix),
          name: form.name.trim(),
          platform: form.platform as Platform,
          status: 'active' as CampaignStatus,
          budget: parseInt(form.budget, 10),
          startDate: form.startDate,
          endDate: form.endDate,
        },
        parseInt(form.cost, 10) || 0
      )
      setForm(INITIAL_FORM)
      setErrors({})
      onSuccess()
    } finally {
      setIsSubmitting(false)
    }
  }, [form, addCampaign, onSuccess])

  const reset = useCallback(() => {
    setForm(INITIAL_FORM)
    setErrors({})
  }, [])

  return { form, errors, setField, submit, reset, isSubmitting }
}
