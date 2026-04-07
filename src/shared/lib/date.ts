import { startOfMonth, endOfMonth, format, isWithinInterval, parseISO, isValid } from 'date-fns'

export function getCurrentMonthRange(): { from: string; to: string } {
  const now = new Date()
  return {
    from: format(startOfMonth(now), 'yyyy-MM-dd'),
    to: format(endOfMonth(now), 'yyyy-MM-dd'),
  }
}

export function safeParseDate(dateStr: string | null | undefined): Date | null {
  if (!dateStr) return null
  try {
    const d = parseISO(dateStr)
    return isValid(d) ? d : null
  } catch {
    return null
  }
}

export function formatDateDisplay(dateStr: string | null | undefined): string {
  if (!dateStr) return '-'
  const d = safeParseDate(dateStr)
  if (!d) return '-'
  return format(d, 'yyyy.MM.dd')
}

export function isDateInRange(date: string, from: string, to: string): boolean {
  const d = safeParseDate(date)
  const f = safeParseDate(from)
  const t = safeParseDate(to)
  if (!d || !f || !t) return false
  return isWithinInterval(d, { start: f, end: t })
}
