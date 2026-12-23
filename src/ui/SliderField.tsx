import type { ComponentProps, ReactNode } from 'react'

type SliderFieldProps = Pick<
  ComponentProps<'div'>,
  'onPointerEnter' | 'onPointerLeave' | 'onFocus' | 'onBlur'
> & {
  label: string
  value: ReactNode
  children: ReactNode
}

export function SliderField({ label, value, children, ...props }: SliderFieldProps) {
  return (
    <div className="flex flex-col gap-1" {...props}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-foreground-muted">{label}</span>
        <span className="text-foreground font-mono text-lg leading-none">{value}</span>
      </div>
      <div className="flex gap-3">{children}</div>
    </div>
  )
}
