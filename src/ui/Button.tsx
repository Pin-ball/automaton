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
          'bg-yellow text-yellow-foreground shadow-button hover:bg-yellow-hover pressed:shadow-button-pressed focus-visible:shadow-button-focus disabled:pressed:shadow-button-disabled',
        secondary:
          'bg-control text-foreground shadow-button-secondary hover:bg-control-hover pressed:shadow-button-secondary-pressed focus-visible:shadow-button-secondary-focus disabled:pressed:shadow-button-disabled',
        ghost:
          'text-foreground hover:bg-control pressed:bg-control pressed:shadow-button-secondary-pressed focus-visible:shadow-button-secondary-focus',
      },
      size: {
        sm: 'pixel-corners-sm pressed:pt-2 pressed:pb-1 disabled:pressed:py-1.5 h-7 px-2.5 py-1.5 text-sm',
        md: 'pixel-corners-md pressed:pt-3.25 pressed:pb-2.25 disabled:pressed:py-2.75 h-11.5 px-4 py-2.75 text-base',
        lg: 'pixel-corners-md pressed:pt-4 pressed:pb-3 disabled:pressed:py-3.5 h-14 px-6.5 py-3.5 text-lg',
        icon: 'pixel-corners-sm size-9.5 p-0',
        iconLarge: 'pixel-corners-sm size-11 p-0',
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
