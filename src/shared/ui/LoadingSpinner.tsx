import { cn } from '@/shared/lib/utils'

interface LoadingSpinnerProps {
  height?: string
  color?: string
}

export function LoadingSpinner({ height = 'h-64', color = 'border-t-blue-500' }: LoadingSpinnerProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 text-muted-foreground', height)}>
      <div className={cn('w-6 h-6 border-2 border-muted rounded-full animate-spin', color)} />
      <p className="text-xs">로딩 중...</p>
    </div>
  )
}
