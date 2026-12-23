import {
  ACTIVE_RING_COLORS,
  LAB_COLORS,
  LOCKED_LAB_COLORS,
  PLANET_COLORS,
} from '@src/features/map/mapColors.ts'
import type { Marker } from '@src/features/map/mapMarkers.ts'
import { isMarkerUnlocked } from '@src/features/map/mapMarkers.ts'
import { planetSpriteAt } from '@src/features/map/planetSprite.ts'
import type { SpriteAt } from '@src/features/map/spritePainters.ts'
import { paintEmptyPlanet, paintLabStation, paintRing } from '@src/features/map/spritePainters.ts'
import type { WorldId } from '@src/game/worlds.ts'

const CHALLENGE_SEED_OFFSET = 100

const sprites = new Map<string, SpriteAt>()

const rings = new Map<string, HTMLCanvasElement>()

function cached<Value>(cache: Map<string, Value>, key: string, create: () => Value): Value {
  const value = cache.get(key)
  if (value !== undefined) return value

  const created = create()
  cache.set(key, created)

  return created
}

function emptyPlanetSpriteAt(radius: number, outline: 'solid' | 'dashed'): SpriteAt {
  return cached(sprites, `${outline}:${radius}`, () => {
    const canvas = paintEmptyPlanet(radius, outline)

    return () => canvas
  })
}

export function worldPlanetSpriteAt(id: WorldId, worldIndex: number, radius: number): SpriteAt {
  return cached(sprites, `${id}:${radius}`, () =>
    planetSpriteAt(PLANET_COLORS[id], worldIndex + 1, radius),
  )
}

export function markerSpriteAt(marker: Marker): SpriteAt {
  const { radius } = marker.spot

  switch (marker.kind) {
    case 'world': {
      const { stop, worldIndex } = marker
      if (!stop.isUnlocked) return emptyPlanetSpriteAt(radius, 'solid')

      return worldPlanetSpriteAt(stop.world.id, worldIndex, radius)
    }
    case 'comingSoon':
      return emptyPlanetSpriteAt(radius, 'dashed')
    case 'challenge': {
      const { worldStop, challengeIndex } = marker
      if (!worldStop.isCleared) return emptyPlanetSpriteAt(radius, 'dashed')

      return cached(sprites, `${marker.key}:${radius}`, () =>
        planetSpriteAt(
          PLANET_COLORS[worldStop.world.id],
          CHALLENGE_SEED_OFFSET + challengeIndex,
          radius,
        ),
      )
    }
    case 'lab': {
      const { isUnlocked } = marker

      return cached(sprites, `lab:${isUnlocked}:${radius}`, () => {
        const canvas = paintLabStation(radius, isUnlocked ? LAB_COLORS : LOCKED_LAB_COLORS)

        return () => canvas
      })
    }
  }
}

export function activeRingSprite(marker: Marker): HTMLCanvasElement {
  const { radius } = marker.spot
  const color = isMarkerUnlocked(marker) ? ACTIVE_RING_COLORS.unlocked : ACTIVE_RING_COLORS.locked

  return cached(rings, `${radius}:${color}`, () => paintRing(radius, color))
}
