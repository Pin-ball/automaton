import { Button } from '@src/ui/Button.tsx'
import { PixelIcon } from '@src/ui/PixelIcon.tsx'
import type { PixelIconName } from '@src/ui/pixelIcons.ts'
import type { TooltipContent } from '@src/ui/Tooltip.tsx'
import { useTooltip } from '@src/ui/Tooltip.tsx'

type IconButtonProps = {
  icon: PixelIconName
  tooltip: TooltipContent
  variant?: 'secondary' | 'ghost'
  isDisabled?: boolean
  onClick: () => void
}

export function IconButton({
  icon,
  tooltip,
  variant = 'secondary',
  isDisabled = false,
  onClick,
}: IconButtonProps) {
  const tooltipProps = useTooltip(tooltip, { isDisabled })

  return (
    <Button variant={variant} size="icon" disabled={isDisabled} onClick={onClick} {...tooltipProps}>
      <PixelIcon name={icon} className="size-3.5" />
    </Button>
  )
}
