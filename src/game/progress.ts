import type { AchievementId, WorldId } from '@src/game/worlds.ts'
import { achievementIds, worlds } from '@src/game/worlds.ts'
import { z } from 'zod'
import type { StateStorage } from 'zustand/middleware'
import { createJSONStorage, persist } from 'zustand/middleware'
import { createStore } from 'zustand/vanilla'

const PROGRESS_VERSION = 1

const MAX_STARS = 3

export const LAB_UNLOCK_WORLD_ID: WorldId = 'firstLight'

const WORLD_IDS = worlds.map(({ id }) => id)

const worldProgressSchema = z.object({
  stars: z.number().int().min(1).max(MAX_STARS),
  bestSeconds: z.number().nonnegative(),
})

const progressDataSchema = z.object({
  worlds: z.partialRecord(z.enum(WORLD_IDS), worldProgressSchema),
  achievements: z.array(z.enum(achievementIds)).readonly(),
  areAllWorldsUnlocked: z.boolean().catch(false),
  shipWorldId: z.enum(WORLD_IDS).nullable().catch(null),
  hasSeenLabTour: z.boolean().catch(false),
})

export type ProgressData = z.infer<typeof progressDataSchema>

export type ClearedRun = {
  seconds: number
  stars: number
  isNewRecord: boolean
  bestSeconds: number
}

type ProgressActions = {
  earnAchievement: (id: AchievementId) => void
  recordWorldCleared: (id: WorldId, seconds: number) => ClearedRun
  unlockAllWorlds: () => void
  dockShip: (id: WorldId) => void
  finishLabTour: () => void
  reset: () => void
}

export type ProgressState = ProgressData & ProgressActions

const EMPTY_PROGRESS: ProgressData = {
  worlds: {},
  achievements: [],
  areAllWorldsUnlocked: false,
  shipWorldId: null,
  hasSeenLabTour: false,
}

export function starsFor(seconds: number, referenceSeconds: number): number {
  if (seconds <= referenceSeconds) return MAX_STARS

  return seconds <= 2 * referenceSeconds ? 2 : 1
}

export function isWorldCleared({ worlds: cleared }: ProgressData, id: WorldId): boolean {
  return id in cleared
}

export function isWorldUnlocked(progress: ProgressData, id: WorldId): boolean {
  if (progress.areAllWorldsUnlocked) return true

  const index = WORLD_IDS.indexOf(id)
  const previous = WORLD_IDS[index - 1]

  return index === 0 || (previous !== undefined && isWorldCleared(progress, previous))
}

export function isLabUnlocked(progress: ProgressData): boolean {
  return progress.areAllWorldsUnlocked || isWorldCleared(progress, LAB_UNLOCK_WORLD_ID)
}

function referenceSecondsOf(id: WorldId): number {
  const definition = worlds.find((world) => world.id === id)
  if (!definition) throw new RangeError(`Unknown world: ${id}`)

  return definition.referenceSeconds
}

function withAchievement(achievements: readonly AchievementId[], id: AchievementId) {
  return achievements.includes(id) ? achievements : [...achievements, id]
}

function clearedProgress(
  data: ProgressData,
  id: WorldId,
  seconds: number,
  stars: number,
): ProgressData {
  const previous = data.worlds[id]
  const progress = {
    stars: Math.max(stars, previous?.stars ?? 0),
    bestSeconds: Math.min(seconds, previous?.bestSeconds ?? seconds),
  }
  const cleared = { ...data.worlds, [id]: progress }

  let { achievements } = data
  if (stars === MAX_STARS) achievements = withAchievement(achievements, 'referenceTimeBeaten')
  if (WORLD_IDS.every((worldId) => worldId in cleared)) {
    achievements = withAchievement(achievements, 'allWorldsCleared')
  }
  if (WORLD_IDS.every((worldId) => cleared[worldId]?.stars === MAX_STARS)) {
    achievements = withAchievement(achievements, 'allStarsEarned')
  }

  return { ...data, worlds: cleared, achievements }
}

function safeStorage(storage: () => StateStorage): StateStorage {
  return {
    getItem: (name) => {
      try {
        return storage().getItem(name)
      } catch {
        return null
      }
    },
    setItem: (name, value) => {
      try {
        storage().setItem(name, value)
      } catch {}
    },
    removeItem: (name) => {
      try {
        storage().removeItem(name)
      } catch {}
    },
  }
}

export function createProgressStore(storage: () => StateStorage) {
  return createStore<ProgressState>()(
    persist(
      (set, get) => ({
        ...EMPTY_PROGRESS,
        earnAchievement: (id) =>
          set(({ achievements }) => ({ achievements: withAchievement(achievements, id) })),
        recordWorldCleared: (id, seconds) => {
          const previousBestSeconds = get().worlds[id]?.bestSeconds
          const stars = starsFor(seconds, referenceSecondsOf(id))

          set((state) => clearedProgress(state, id, seconds, stars))

          return {
            seconds,
            stars,
            isNewRecord: previousBestSeconds === undefined || seconds < previousBestSeconds,
            bestSeconds: Math.min(seconds, previousBestSeconds ?? seconds),
          }
        },
        unlockAllWorlds: () => set({ areAllWorldsUnlocked: true }),
        dockShip: (id) => set({ shipWorldId: id }),
        finishLabTour: () => set({ hasSeenLabTour: true }),
        reset: () => set(EMPTY_PROGRESS),
      }),
      {
        name: 'automaton:progress',
        version: PROGRESS_VERSION,
        storage: createJSONStorage(() => safeStorage(storage)),
        partialize: ({
          worlds: cleared,
          achievements,
          areAllWorldsUnlocked,
          shipWorldId,
          hasSeenLabTour,
        }) => ({
          worlds: cleared,
          achievements,
          areAllWorldsUnlocked,
          shipWorldId,
          hasSeenLabTour,
        }),
        migrate: () => EMPTY_PROGRESS,
        merge: (persisted, current) => {
          const parsed = progressDataSchema.safeParse(persisted)
          return parsed.success ? { ...current, ...parsed.data } : current
        },
      },
    ),
  )
}

export const progressStore = createProgressStore(() => localStorage)
