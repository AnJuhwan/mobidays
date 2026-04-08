export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    // pb-safe: iOS 홈 인디케이터 영역 확보
    <div className="min-h-dvh bg-slate-50 pb-[env(safe-area-inset-bottom)]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-border shadow-xs supports-backdrop-filter:bg-white/80">
        {/* pt-safe: 노치/다이나믹 아일랜드 영역 확보 */}
        <div className="pt-[env(safe-area-inset-top)]">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 h-12 sm:h-14 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
                </svg>
              </div>
              <span className="font-semibold text-foreground text-sm">캠페인 대시보드</span>
            </div>
            <CurrentDate />
          </div>
        </div>
      </header>
      {children}
    </div>
  )
}

function CurrentDate() {
  const now = new Date()
  const formatted = now.toLocaleDateString('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric', weekday: 'short',
  })
  return <span className="text-xs text-muted-foreground">{formatted}</span>
}
