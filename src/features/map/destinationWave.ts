import { LAB_COLORS, PLANET_COLORS } from '@src/features/map/mapColors.ts'
import type { Destination } from '@src/game/destination.ts'
import type { ScreenPoint } from '@src/ui/screen.ts'
import type { Wave } from '@src/ui/waveMotion.ts'

export function destinationWave(destination: Destination, origin: ScreenPoint): Wave {
  const tint = destination === 'lab' ? LAB_COLORS.accent : PLANET_COLORS[destination].accent

  return { origin, tint }
}
