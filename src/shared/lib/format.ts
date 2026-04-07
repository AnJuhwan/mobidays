export function formatKRW(value: number): string {
  return value.toLocaleString('ko-KR') + '원'
}

export function formatPercent(value: number, digits = 2): string {
  return value.toFixed(digits) + '%'
}

export function formatNumber(value: number): string {
  return value.toLocaleString('ko-KR')
}

export function generateId(prefix: string): string {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).slice(2, 5).toUpperCase()
  return `${prefix}-${timestamp}${random}`
}
