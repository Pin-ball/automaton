import type { CoachTarget } from '@src/features/coach/coachTarget.ts'
import { coachTargetProps } from '@src/features/coach/coachTarget.ts'
import { Button } from '@src/ui/Button.tsx'
import { cn } from '@src/ui/cn.ts'
import type { TooltipContent } from '@src/ui/Tooltip.tsx'
import { useTooltip } from '@src/ui/Tooltip.tsx'
import type { MouseEvent, ReactNode } from 'react'

type RailButtonProps = {
  tooltip: TooltipContent
  coachTarget?: CoachTarget
  isPrimary?: boolean
  isPressed?: boolean
  isSelected?: boolean
  isOptionsOpen?: boolean
  isDisabled?: boolean
  onClick: (event: MouseEvent<HTMLButtonElement>) => void
  onOptionsOpen?: (anchor: HTMLButtonElement) => void
  children: ReactNode
}

export function RailButton({
  tooltip,
  coachTarget,
  isPrimary = false,
  isPressed = false,
  isSelected,
  isOptionsOpen = false,
  isDisabled = false,
  onClick,
  onOptionsOpen,
  children,
}: RailButtonProps) {
  const tooltipProps = useTooltip(tooltip, { isDisabled: isOptionsOpen })
  const hasOptions = onOptionsOpen !== undefined

  return (
    <Button
      variant={isPrimary ? 'primary' : 'ghost'}
      size="iconLarge"
      className={cn(
        'relative',
        isSelected && 'bg-control text-yellow',
        hasOptions &&
          'after:absolute after:right-1 after:bottom-1 after:size-1 after:bg-current after:opacity-60 after:[clip-path:polygon(100%_0,100%_100%,0_100%)]',
      )}
      data-pressed={isPressed || undefined}
      aria-pressed={isSelected}
      aria-haspopup={hasOptions ? 'dialog' : undefined}
      aria-expanded={hasOptions ? isOptionsOpen : undefined}
      disabled={isDisabled}
      onClick={onClick}
      onContextMenu={(event) => {
        if (!onOptionsOpen) return

        event.preventDefault()
        onOptionsOpen(event.currentTarget)
      }}
      {...tooltipProps}
      {...(coachTarget && coachTargetProps(coachTarget))}
    >
      {children}
    </Button>
  )
}
