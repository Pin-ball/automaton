import type { ProgressData } from '@src/game/progress.ts'
import { isWorldUnlocked } from '@src/game/progress.ts'
import type { GameWorld, WorldId } from '@src/game/worlds.ts'
import { worlds } from '@src/game/worlds.ts'

export type WorldStop = {
  world: GameWorld
  openingWorld: GameWorld | null
  isUnlocked: boolean
  isCleared: boolean
  stars: number
  bestSeconds: number | null
}

export function worldStops(progress: ProgressData): WorldStop[] {
  return worlds.map((world, index) => {
    const worldProgress = progress.worlds[world.id]
    const previousWorld = worlds[index - 1]

    return {
      world,
      openingWorld:
        previousWorld && progress.worlds[previousWorld.id] === undefined ? previousWorld : null,
      isUnlocked: isWorldUnlocked(progress, world.id),
      isCleared: worldProgress !== undefined,
      stars: worldProgress?.stars ?? 0,
      bestSeconds: worldProgress?.bestSeconds ?? null,
    }
  })
}

export function stopIndexOf(stops: readonly WorldStop[], worldId: WorldId | null): number {
  return stops.findIndex((stop) => stop.world.id === worldId)
}

export function dockedStopIndex(stops: readonly WorldStop[], shipWorldId: WorldId | null): number {
  const shipIndex = stopIndexOf(stops, shipWorldId)
  if (stops[shipIndex]?.isUnlocked) return shipIndex

  return Math.max(
    0,
    stops.findLastIndex((stop) => stop.isUnlocked),
  )
}
