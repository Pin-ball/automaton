import { cn } from '@src/ui/cn.ts'
import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'
import type { ComponentProps, ReactNode } from 'react'

const panelVariants = cva('relative', {
  variants: {
    variant: {
      framed: 'pixel-corners-md bg-panel shadow-panel-framed',
      flat: 'bg-panel shadow-panel-flat',
      inset: 'pixel-corners-md bg-panel-inset shadow-panel-inset',
    },
    isHighlighted: {
      true: 'shadow-panel-highlighted animate-blink',
    },
  },
  defaultVariants: { variant: 'framed', isHighlighted: false },
})

type PanelProps = ComponentProps<'section'> & VariantProps<typeof panelVariants>

export function Panel({ variant, isHighlighted, className, ...props }: PanelProps) {
  return <section className={cn(panelVariants({ variant, isHighlighted }), className)} {...props} />
}

type PanelTitleProps = ComponentProps<'h3'> & { icon?: ReactNode; aside?: ReactNode }

export function PanelTitle({ icon, aside, className, children, ...props }: PanelTitleProps) {
  return (
    <h3
      className={cn(
        'text-foreground-muted tracking-caps flex items-center justify-between gap-3 text-xs font-bold uppercase',
        className,
      )}
      {...props}
    >
      <span className="flex items-center gap-2.5">
        {icon && <span className="text-yellow flex size-2.5 [&>svg]:size-full">{icon}</span>}
        {children}
      </span>
      {aside}
    </h3>
  )
}
