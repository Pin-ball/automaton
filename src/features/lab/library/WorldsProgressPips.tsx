import type { WorldsProgress } from '@src/game/labLocks.ts'
import { cn } from '@src/ui/cn.ts'
import { useTranslation } from 'react-i18next'

type WorldsProgressPipsProps = { progress: WorldsProgress }

export function WorldsProgressPips({ progress: { done, total } }: WorldsProgressPipsProps) {
  const { t } = useTranslation()
  const worldNumbers = Array.from({ length: total }, (_, index) => index + 1)

  return (
    <span className="text-foreground-muted flex items-center gap-1.5 font-mono text-base leading-none">
      <span className="flex gap-0.5" aria-hidden>
        {worldNumbers.map((worldNumber) => (
          <i
            key={worldNumber}
            className={cn(
              'size-2',
              worldNumber <= done ? 'bg-yellow' : 'bg-panel-inset inset-ring-border inset-ring-1',
            )}
          />
        ))}
      </span>
      {t('lab.library.worldsLeft', { count: total - done })}
    </span>
  )
}
