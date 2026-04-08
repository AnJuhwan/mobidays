'use client'

import { useEffect, useRef } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { useFilterStore } from '@/shared/store/filterStore'
import type { CampaignStatus, Platform } from '@/entities/campaign'

const ALL_STATUSES: CampaignStatus[] = ['active', 'paused', 'ended']
const ALL_PLATFORMS: Platform[] = ['Google', 'Meta', 'Naver']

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

    // 파라미터가 하나도 없으면 store 기본값(당월)을 URL에 반영하고 종료
    const hasAnyParam = from || to || statusParam !== null || platformParam !== null
    if (!hasAnyParam) return

    // 날짜 — from/to 가 없으면 store 기본값(당월) 유지
    const newFrom = from ?? dateFrom
    const newTo   = to   ?? dateTo
    if (newFrom !== dateFrom || newTo !== dateTo) {
      setDateRange(newFrom, newTo)
    }

    // 상태 — 파라미터 있으면 명시된 값만 선택 (없으면 전체 = 빈 배열 유지)
    if (statusParam !== null) {
      const desired = statusParam
        ? statusParam.split(',').filter((s): s is CampaignStatus => ALL_STATUSES.includes(s as CampaignStatus))
        : []

      const current = useFilterStore.getState().statuses
      // 현재 store와 다른 경우에만 적용
      const currentSet = new Set(current)
      const desiredSet = new Set(desired)
      const same = current.length === desired.length && desired.every((s) => currentSet.has(s))
      if (!same) {
        // store를 reset하지 않고 toggle로 맞춤
        const toAdd = desired.filter((s) => !currentSet.has(s))
        const toRemove = [...currentSet].filter((s) => !desiredSet.has(s))
        toAdd.forEach(toggleStatus)
        toRemove.forEach(toggleStatus)
      }
    }

    // 플랫폼
    if (platformParam !== null) {
      const desired = platformParam
        ? platformParam.split(',').filter((p): p is Platform => ALL_PLATFORMS.includes(p as Platform))
        : []

      const current = useFilterStore.getState().platforms
      const currentSet = new Set(current)
      const desiredSet = new Set(desired)
      const same = current.length === desired.length && desired.every((p) => currentSet.has(p))
      if (!same) {
        const toAdd = desired.filter((p) => !currentSet.has(p))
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
    if (statuses.length > 0)  params.set('status',   statuses.join(','))
    if (platforms.length > 0) params.set('platform', platforms.join(','))

    const newSearch = params.toString()
    const currentSearch = searchParams.toString()
    if (newSearch !== currentSearch) {
      router.replace(`${pathname}?${newSearch}`, { scroll: false })
    }
  }, [dateFrom, dateTo, statuses, platforms, router, pathname, searchParams])
}
