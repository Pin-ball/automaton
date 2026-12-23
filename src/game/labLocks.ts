import type { ProgressData } from '@src/game/progress.ts'
import { isWorldCleared } from '@src/game/progress.ts'
import type { ChallengeId, WorldId } from '@src/game/worlds.ts'
import { worldNumber, worlds } from '@src/game/worlds.ts'

export type LabOrigin =
  | { kind: 'world'; worldId: WorldId }
  | { kind: 'classic' }
  | { kind: 'challenge'; challengeId: ChallengeId }

export type LabLock = Exclude<LabOrigin, { kind: 'classic' }>

export type WorldsProgress = { done: number; total: number }

export const CLASSIC_ORIGIN: LabOrigin = { kind: 'classic' }

export function worldOrigin(worldId: WorldId): LabOrigin {
  return { kind: 'world', worldId }
}

export function challengeOrigin(challengeId: ChallengeId): LabOrigin {
  return { kind: 'challenge', challengeId }
}

export function labLock({ origin }: { origin: LabOrigin }, progress: ProgressData): LabLock | null {
  if (origin.kind === 'classic') return null
  if (origin.kind === 'world' && isWorldCleared(progress, origin.worldId)) return null
  if (origin.kind === 'challenge' && progress.areChallengesOpen) return null

  return origin
}

export function worldsProgress(worldId: WorldId, progress: ProgressData): WorldsProgress {
  const needed = worlds.slice(0, worldNumber(worldId))
  const done = needed.filter(({ id }) => isWorldCleared(progress, id)).length

  return { done, total: needed.length }
}
