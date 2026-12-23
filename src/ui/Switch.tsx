import { cn } from '@src/ui/cn.ts'
import type { ReactNode } from 'react'
import { useId } from 'react'

type SwitchProps = {
  isOn: boolean
  label: ReactNode
  description?: ReactNode
  icon?: ReactNode
  className?: string
  onToggle: () => void
}

export function Switch({ isOn, label, description, icon, className, onToggle }: SwitchProps) {
  const descriptionId = useId()

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        'group flex w-full cursor-pointer items-center justify-between gap-3 text-left',
        className,
      )}
      onClick={onToggle}
    >
      {icon}
      <span className="flex flex-1 flex-col gap-1">
        <span className="text-foreground flex items-center gap-2 text-sm font-semibold">
          {label}
        </span>
        {description && (
          <span id={descriptionId} className="text-foreground-dim text-xs leading-snug">
            {description}
          </span>
        )}
      </span>
      <span
        className={cn(
          'pixel-corners-sm group-focus-visible:shadow-button-secondary-focus flex h-5 w-9 shrink-0 p-1 transition-colors',
          isOn
            ? 'bg-yellow justify-end'
            : 'bg-control inset-ring-border justify-start inset-ring-2',
        )}
      >
        <span className={cn('h-full w-3', isOn ? 'bg-yellow-foreground' : 'bg-foreground-dim')} />
      </span>
    </button>
  )
}
