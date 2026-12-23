import { cn } from '@src/ui/cn.ts'
import type { ReactNode } from 'react'

type Choice<TValue> = { value: TValue; label: string; content: ReactNode }

type ChoiceGridProps<TValue> = {
  choices: readonly Choice<TValue>[]
  selected: TValue
  columns: 2 | 3 | 4
  onChoose: (value: TValue) => void
}

const GRID_COLUMNS = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' } as const

export function ChoiceGrid<TValue extends string | number>({
  choices,
  selected,
  columns,
  onChoose,
}: ChoiceGridProps<TValue>) {
  return (
    <div className={cn('grid gap-1', GRID_COLUMNS[columns])}>
      {choices.map(({ value, label, content }) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          aria-pressed={value === selected}
          className={cn(
            'pixel-corners-sm grid min-h-8.5 cursor-pointer place-items-center gap-1 px-1 py-1.5',
            value === selected
              ? 'bg-yellow text-yellow-foreground inset-ring-yellow-shade inset-ring-2'
              : 'bg-panel-inset text-foreground-muted inset-ring-border hover:inset-ring-foreground-dim inset-ring-2',
          )}
          onClick={() => onChoose(value)}
        >
          {content}
        </button>
      ))}
    </div>
  )
}
