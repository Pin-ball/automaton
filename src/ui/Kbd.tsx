import { cn } from '@src/ui/cn.ts'
import type { ComponentProps } from 'react'

export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      className={cn(
        'pixel-corners-sm bg-control text-foreground-muted inset-ring-border font-pixel px-1.5 py-px text-xs font-semibold inset-ring',
        className,
      )}
      {...props}
    />
  )
}
