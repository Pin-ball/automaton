import type { ProgressData } from '@src/game/progress.ts'
import { isWorldUnlocked } from '@src/game/progress.ts'
import type { GameWorld } from '@src/game/worlds.ts'
import { worlds } from '@src/game/worlds.ts'

export type WorldStop = {
  world: GameWorld
  previousWorld: GameWorld | null
  isUnlocked: boolean
  isCleared: boolean
  stars: number
  bestSeconds: number | null
}

export function worldStops(progress: ProgressData): WorldStop[] {
  return worlds.map((world, index) => {
    const worldProgress = progress.worlds[world.id]

    return {
      world,
      previousWorld: worlds[index - 1] ?? null,
      isUnlocked: isWorldUnlocked(progress, world.id),
      isCleared: worldProgress !== undefined,
      stars: worldProgress?.stars ?? 0,
      bestSeconds: worldProgress?.bestSeconds ?? null,
    }
  })
}

export function dockedStopIndex(stops: readonly WorldStop[]): number {
  return Math.max(
    0,
    stops.findLastIndex((stop) => stop.isUnlocked),
  )
}
