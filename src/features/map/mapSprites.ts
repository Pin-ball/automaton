import { ACTIVE_RING_COLORS, PLANET_COLORS } from '@src/features/map/mapColors.ts'
import type { Marker } from '@src/features/map/mapMarkers.ts'
import { isMarkerUnlocked } from '@src/features/map/mapMarkers.ts'
import { paintEmptyPlanet, paintPlanet, paintRing } from '@src/features/map/spritePainters.ts'

const CHALLENGE_SEED_OFFSET = 100

const sprites = new Map<string, HTMLCanvasElement>()

function dashedOutlineSprite(radius: number): HTMLCanvasElement {
  return cachedSprite(`dashed:${radius}`, () => paintEmptyPlanet(radius, 'dashed'))
}

function cachedSprite(key: string, create: () => HTMLCanvasElement): HTMLCanvasElement {
  const cached = sprites.get(key)
  if (cached) return cached

  const sprite = create()
  sprites.set(key, sprite)

  return sprite
}

export function markerSprite(marker: Marker): HTMLCanvasElement {
  const { radius } = marker.spot

  switch (marker.kind) {
    case 'world': {
      const { stop, worldIndex } = marker
      if (!stop.isUnlocked)
        return cachedSprite(`solid:${radius}`, () => paintEmptyPlanet(radius, 'solid'))

      return cachedSprite(`${marker.key}:${radius}`, () =>
        paintPlanet(PLANET_COLORS[stop.world.id], worldIndex + 1, radius),
      )
    }
    case 'comingSoon':
      return dashedOutlineSprite(radius)
    case 'challenge': {
      const { worldStop, challengeIndex } = marker
      if (!worldStop.isCleared) return dashedOutlineSprite(radius)

      return cachedSprite(`${marker.key}:${radius}`, () =>
        paintPlanet(
          PLANET_COLORS[worldStop.world.id],
          CHALLENGE_SEED_OFFSET + challengeIndex,
          radius,
        ),
      )
    }
  }
}

export function activeRingSprite(marker: Marker): HTMLCanvasElement {
  const { radius } = marker.spot
  const color = isMarkerUnlocked(marker) ? ACTIVE_RING_COLORS.unlocked : ACTIVE_RING_COLORS.locked

  return cachedSprite(`ring:${radius}:${color}`, () => paintRing(radius, color))
}
