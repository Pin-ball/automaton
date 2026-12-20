import type { Spot } from '@src/features/map/mapLayout.ts'
import { challengeSpot, SLOT_COUNT, slotSpot } from '@src/features/map/mapLayout.ts'
import type { WorldStop } from '@src/features/map/mapStops.ts'
import type { Challenge } from '@src/game/worlds.ts'
import { challenges } from '@src/game/worlds.ts'
import type { ScreenSize } from '@src/ui/screen.ts'

export type Marker =
  | { kind: 'world'; key: string; spot: Spot; stop: WorldStop; worldIndex: number }
  | { kind: 'comingSoon'; key: string; spot: Spot }
  | {
      kind: 'challenge'
      key: string
      spot: Spot
      challenge: Challenge
      challengeIndex: number
      worldStop: WorldStop
      worldSpot: Spot
    }

export function mapMarkers(stops: readonly WorldStop[], viewport: ScreenSize): Marker[] {
  const worldMarkers = stops.map(
    (stop, worldIndex): Marker => ({
      kind: 'world',
      key: stop.world.id,
      spot: slotSpot(worldIndex, viewport),
      stop,
      worldIndex,
    }),
  )
  const comingSoonMarkers = Array.from(
    { length: SLOT_COUNT - stops.length },
    (_, offset): Marker => ({
      kind: 'comingSoon',
      key: `comingSoon${offset}`,
      spot: slotSpot(stops.length + offset, viewport),
    }),
  )
  const challengeMarkers = challenges.flatMap((challenge, challengeIndex): Marker[] => {
    const worldIndex = stops.findIndex(({ world }) => world.id === challenge.worldId)
    const worldStop = stops[worldIndex]
    if (!worldStop) return []

    const worldSpot = slotSpot(worldIndex, viewport)
    const spot = challengeSpot(challenge.id, worldSpot, viewport)

    return [
      {
        kind: 'challenge',
        key: challenge.id,
        spot,
        challenge,
        challengeIndex,
        worldStop,
        worldSpot,
      },
    ]
  })

  return [...worldMarkers, ...comingSoonMarkers, ...challengeMarkers].sort(
    (first, second) => first.spot.x - second.spot.x,
  )
}

export function isMarkerUnlocked(marker: Marker): boolean {
  return marker.kind === 'world' && marker.stop.isUnlocked
}
