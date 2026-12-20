import { cn } from '@src/ui/cn.ts'
import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'
import type { ComponentProps } from 'react'

export const buttonVariants = cva(
  'disabled:bg-panel disabled:text-foreground-dim disabled:shadow-button-disabled inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 font-semibold whitespace-nowrap select-none focus-visible:outline-none disabled:cursor-default',
  {
    variants: {
      variant: {
        primary:
          'bg-yellow text-yellow-foreground shadow-button hover:bg-yellow-hover active:shadow-button-pressed focus-visible:shadow-button-focus disabled:active:shadow-button-disabled',
        secondary:
          'bg-control text-foreground shadow-button-secondary hover:bg-control-hover active:shadow-button-secondary-pressed focus-visible:shadow-button-secondary-focus disabled:active:shadow-button-disabled',
      },
      size: {
        md: 'pixel-corners-md px-4 py-2.75 text-base active:pt-3.25 active:pb-2.25 disabled:active:py-2.75',
        lg: 'pixel-corners-md px-6.5 py-3.5 text-lg active:pt-4 active:pb-3 disabled:active:py-3.5',
        icon: 'pixel-corners-sm size-9.5 p-0',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

type ButtonProps = ComponentProps<'button'> & VariantProps<typeof buttonVariants>

export function Button({ variant, size, className, type = 'button', ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
}
