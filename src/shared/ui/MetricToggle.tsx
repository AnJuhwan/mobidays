'use client'

import { Button } from '@/shared/ui/button'
import { cn } from '@/shared/lib/utils'

interface MetricOption<T extends string> {
  value: T
  label: string
  color?: string
}

interface MetricToggleProps<T extends string> {
  options: MetricOption<T>[]
  value: T | Set<T>
  onChange: (value: T) => void
  multiple?: boolean
  className?: string
}

export function MetricToggle<T extends string>({
  options,
  value,
  onChange,
  multiple = false,
  className,
}: MetricToggleProps<T>) {
  const isActive = (opt: T) =>
    multiple ? (value as Set<T>).has(opt) : value === opt

  return (
    <div className={cn('flex gap-1', className)}>
      {options.map(({ value: opt, label, color }) => {
        const active = isActive(opt)
        return (
          <Button
            key={opt}
            onClick={() => onChange(opt)}
            variant={active ? 'default' : 'outline'}
            size="xs"
            className={cn(
              'rounded-full border transition-colors',
              active && color && 'border-transparent text-white',
              !active && 'text-muted-foreground'
            )}
            style={active && color ? { backgroundColor: color, borderColor: color } : undefined}
          >
            {multiple && (
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: active ? 'white' : color }}
              />
            )}
            {label}
          </Button>
        )
      })}
    </div>
  )
}
