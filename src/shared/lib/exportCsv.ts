/**
 * UTF-8 BOM CSV export — Excel에서 한글 깨짐 없이 열림 (Safari/Chrome/Edge 모두 지원)
 */
export interface CsvColumn<T> {
  header: string
  accessor: (row: T) => string | number
}

export function exportToCsv<T>(filename: string, columns: CsvColumn<T>[], data: T[]): void {
  const header = columns.map((c) => `"${c.header}"`).join(',')
  const rows = data.map((row) =>
    columns
      .map((c) => {
        const val = c.accessor(row)
        // 쉼표/큰따옴표 포함 값 이스케이프
        const str = String(val).replace(/"/g, '""')
        return `"${str}"`
      })
      .join(',')
  )

  const csvContent = [header, ...rows].join('\n')
  // UTF-8 BOM (0xEF,0xBB,0xBF) — Excel이 UTF-8로 인식하도록
  const bom = '\uFEFF'
  const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' })

  // Safari/Edge/Chrome 모두 호환
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.csv`
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
