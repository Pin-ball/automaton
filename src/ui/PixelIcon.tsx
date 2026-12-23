import { cn } from '@src/ui/cn.ts'
import type { PixelIconName } from '@src/ui/pixelIcons.ts'
import { PIXEL_ICONS, pixelIconPath } from '@src/ui/pixelIcons.ts'

type PixelIconProps = { name: PixelIconName; className?: string }

export function PixelIcon({ name, className }: PixelIconProps) {
  const rows = PIXEL_ICONS[name]
  const width = rows[0]?.length ?? 0

  return (
    <svg
      viewBox={`0 0 ${width} ${rows.length}`}
      className={cn('size-4.5', className)}
      shapeRendering="crispEdges"
      aria-hidden
    >
      <path fill="currentColor" d={pixelIconPath(rows)} />
    </svg>
  )
}
