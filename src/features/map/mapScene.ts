import type { RouteState } from '@src/features/map/mapColors.ts'
import { LAB_COLORS, PLANET_COLORS } from '@src/features/map/mapColors.ts'
import type { Spot } from '@src/features/map/mapLayout.ts'
import { SLOT_COUNT, shipPosition, slotSpot } from '@src/features/map/mapLayout.ts'
import type { Marker } from '@src/features/map/mapMarkers.ts'
import { activeRingSprite, markerSpriteAt } from '@src/features/map/mapSprites.ts'
import type { WorldStop } from '@src/features/map/mapStops.ts'
import type { SpriteAt } from '@src/features/map/spritePainters.ts'
import type { ScreenPoint, ScreenSize } from '@src/ui/screen.ts'

export type MapScene = {
  viewport: ScreenSize
  slotSpots: readonly Spot[]
  routes: readonly RouteState[]
  branches: readonly { from: Spot; to: Spot; color: string | null }[]
  sprites: readonly { spot: Spot; spriteAt: SpriteAt; ring: HTMLCanvasElement | null }[]
  ship: ScreenPoint
}

function routeStates(stops: readonly WorldStop[]): RouteState[] {
  return Array.from({ length: SLOT_COUNT - 1 }, (_, index) => {
    const next = stops[index + 1]
    if (!next) return 'comingSoon'

    return next.isUnlocked ? 'unlocked' : 'locked'
  })
}

export function mapScene(
  stops: readonly WorldStop[],
  markers: readonly Marker[],
  viewport: ScreenSize,
  activeKey: string | null,
  dockedIndex: number,
): MapScene {
  return {
    viewport,
    slotSpots: Array.from({ length: SLOT_COUNT }, (_, index) => slotSpot(index, viewport)),
    routes: routeStates(stops),
    branches: markers.flatMap((marker) => {
      if (marker.kind === 'lab') {
        return [
          {
            from: marker.worldSpot,
            to: marker.spot,
            color: marker.isUnlocked ? LAB_COLORS.accent : null,
          },
        ]
      }

      if (marker.kind !== 'challenge') return []

      const color = marker.worldStop.isCleared
        ? PLANET_COLORS[marker.worldStop.world.id].accent
        : null

      return [{ from: marker.worldSpot, to: marker.spot, color }]
    }),
    sprites: markers.map((marker) => ({
      spot: marker.spot,
      spriteAt: markerSpriteAt(marker),
      ring: marker.key === activeKey ? activeRingSprite(marker) : null,
    })),
    ship: shipPosition(slotSpot(dockedIndex, viewport)),
  }
}
