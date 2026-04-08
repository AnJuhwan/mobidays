'use client'

import * as React from 'react'
import { Label } from 'radix-ui'
import { cn } from '@/shared/lib/utils'

function LabelRoot({ className, ...props }: React.ComponentProps<typeof Label.Root>) {
  return (
    <Label.Root
      data-slot="label"
      className={cn(
        'flex items-center gap-2 text-sm font-medium leading-none select-none',
        'peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}

export { LabelRoot as Label }
