import { PLANET_COLORS } from '@src/features/map/mapColors.ts'
import type { WorldId } from '@src/game/worlds.ts'
import type { ScreenPoint } from '@src/ui/screen.ts'
import type { Wave } from '@src/ui/waveMotion.ts'

export function worldWave(worldId: WorldId, origin: ScreenPoint): Wave {
  return { origin, tint: PLANET_COLORS[worldId].accent }
}
