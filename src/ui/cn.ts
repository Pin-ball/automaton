import type { ClassValue } from 'clsx'
import { clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['display'],
      shadow: [
        'panel-framed',
        'panel-highlighted',
        'panel-flat',
        'panel-inset',
        'button',
        'button-pressed',
        'button-focus',
        'button-secondary',
        'button-secondary-pressed',
        'button-secondary-focus',
        'button-disabled',
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
