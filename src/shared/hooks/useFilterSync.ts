'use client'

import { useEffect, useRef } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { useFilterStore, ALL_STATUSES, ALL_PLATFORMS } from '@/shared/store/filterStore'
import type { CampaignStatus, Platform } from '@/entities/campaign'

/**
 * URL query params ↔ filterStore 양방향 동기화
 *
 * 지원 파라미터:
 *   from, to        : 날짜 (yyyy-MM-dd)
 *   status          : 쉼표 구분 (active,paused,ended) — 없으면 전체
 *   platform        : 쉼표 구분 (Google,Meta,Naver) — 없으면 전체
 */
export function useFilterSync() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { dateFrom, dateTo, statuses, platforms, setDateRange, toggleStatus, togglePlatform } = useFilterStore()

  // URL → store (최초 마운트 1회만)
  const initialized = useRef(false)
  useEffect(() => {
    if (initialized.current) return
    initialized.current = true

    const from = searchParams.get('from')
    const to = searchParams.get('to')
    const statusParam = searchParams.get('status')
    const platformParam = searchParams.get('platform')

    // 파라미터가 하나도 없으면 store 기본값(당월 + 전체선택)을 URL에 반영하고 종료
    const hasAnyParam = from || to || statusParam !== null || platformParam !== null
    if (!hasAnyParam) return



    // 날짜 — from/to 가 없으면 store 기본값(당월) 유지
    const newFrom = from ?? dateFrom
    const newTo   = to   ?? dateTo
    if (newFrom !== dateFrom || newTo !== dateTo) {
      setDateRange(newFrom, newTo)
    }

    // 상태 — 파라미터 있으면 명시된 값으로, 없으면 전체(ALL_STATUSES) 유지
    if (statusParam !== null) {
      const desired = statusParam
        ? statusParam.split(',').filter((s): s is CampaignStatus => ALL_STATUSES.includes(s as CampaignStatus))
        : [...ALL_STATUSES]  // status= 빈 값이면 전체

      const current = useFilterStore.getState().statuses
      const currentSet = new Set(current)
      const same = current.length === desired.length && desired.every((s) => currentSet.has(s))
      if (!same) {
        const desiredSet = new Set(desired)
        const toAdd    = desired.filter((s) => !currentSet.has(s))
        const toRemove = [...currentSet].filter((s) => !desiredSet.has(s))
        toAdd.forEach(toggleStatus)
        toRemove.forEach(toggleStatus)
      }
    }

    // 플랫폼 — 파라미터 있으면 명시된 값으로, 없으면 전체(ALL_PLATFORMS) 유지
    if (platformParam !== null) {
      const desired = platformParam
        ? platformParam.split(',').filter((p): p is Platform => ALL_PLATFORMS.includes(p as Platform))
        : [...ALL_PLATFORMS]

      const current = useFilterStore.getState().platforms
      const currentSet = new Set(current)
      const same = current.length === desired.length && desired.every((p) => currentSet.has(p))
      if (!same) {
        const desiredSet = new Set(desired)
        const toAdd    = desired.filter((p) => !currentSet.has(p))
        const toRemove = [...currentSet].filter((p) => !desiredSet.has(p))
        toAdd.forEach(togglePlatform)
        toRemove.forEach(togglePlatform)
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // store → URL (필터 변경 시마다 — 날짜는 항상 포함해 공유 URL에 기본값 노출)
  useEffect(() => {
    if (!initialized.current) return

    const params = new URLSearchParams()
    // 날짜는 항상 기록 (파라미터 없이 접속해도 당월이 URL에 반영됨)
    if (dateFrom) params.set('from', dateFrom)
    if (dateTo)   params.set('to',   dateTo)
    // 전체 선택 상태면 파라미터 생략 (URL 간결하게)
    if (statuses.length > 0 && statuses.length < ALL_STATUSES.length)
      params.set('status', statuses.join(','))
    if (platforms.length > 0 && platforms.length < ALL_PLATFORMS.length)
      params.set('platform', platforms.join(','))

    const newSearch = params.toString()
    const currentSearch = searchParams.toString()
    if (newSearch !== currentSearch) {
      router.replace(`${pathname}?${newSearch}`, { scroll: false })
    }
  }, [dateFrom, dateTo, statuses, platforms, router, pathname, searchParams])
}
