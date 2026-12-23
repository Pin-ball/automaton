import { MAX_STARS } from '@src/game/progress.ts'
import { cn } from '@src/ui/cn.ts'

const SLOTS = ['first', 'second', 'third'] as const

type StarsProps = {
  count: number
  size?: number
  label: string
  className?: string
}

export function Stars({ count, size = 14, label, className }: StarsProps) {
  const isFull = count >= MAX_STARS

  return (
    <span
      role="img"
      aria-label={label}
      className={cn('inline-flex items-center', className)}
      style={{ gap: size / 3 }}
    >
      {SLOTS.map((slot, index) => (
        <i
          key={slot}
          className={cn(
            index < count ? 'bg-yellow' : 'bg-shade inset-ring-border inset-ring-2',
            isFull && 'animate-glow',
          )}
          style={{
            width: size,
            height: size,
            boxShadow:
              index < count ? `inset 0 ${-size / 5}px 0 var(--color-yellow-shade)` : undefined,
            animationDelay: isFull ? `${index * 0.2}s` : undefined,
          }}
        />
      ))}
    </span>
  )
}
