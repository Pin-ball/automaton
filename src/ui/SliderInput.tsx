import { cn } from '@src/ui/cn.ts'
import type { ComponentProps } from 'react'

type SliderInputProps = Omit<ComponentProps<'input'>, 'type' | 'onChange' | 'value'> & {
  value: number
  onValueChange: (value: number) => void
}

export function SliderInput({ value, onValueChange, className, ...props }: SliderInputProps) {
  return (
    <input
      type="range"
      value={value}
      className={cn('pixel-slider w-full min-w-0', className)}
      onChange={(event) => onValueChange(Number(event.currentTarget.valueAsNumber.toPrecision(12)))}
      {...props}
    />
  )
}
