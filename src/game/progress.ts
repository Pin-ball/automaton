import type { AchievementId, WorldId } from '@src/game/worlds.ts'
import { achievementIds, worlds } from '@src/game/worlds.ts'
import { z } from 'zod'
import type { StateStorage } from 'zustand/middleware'
import { createJSONStorage, persist } from 'zustand/middleware'
import { createStore } from 'zustand/vanilla'

const PROGRESS_VERSION = 2

export const MAX_STARS = 3

export const LAB_UNLOCK_WORLD_ID: WorldId = 'firstLight'

const WORLD_IDS = worlds.map(({ id }) => id)

const FIRST_WORLD_ID: WorldId = worlds[0].id

const worldProgressSchema = z.object({
  stars: z.number().int().min(1).max(MAX_STARS),
  bestSeconds: z.number().nonnegative(),
})

const progressDataSchema = z.object({
  worlds: z.partialRecord(z.enum(WORLD_IDS), worldProgressSchema),
  achievements: z.array(z.enum(achievementIds)).readonly(),
  openedWorldIds: z.array(z.enum(WORLD_IDS)).readonly().catch([FIRST_WORLD_ID]),
  areChallengesOpen: z.boolean().catch(false),
  shipWorldId: z.enum(WORLD_IDS).nullable().catch(null),
  hasSeenLabTour: z.boolean().catch(false),
})

export type ProgressData = z.infer<typeof progressDataSchema>

export type WorldState = { kind: 'locked' } | { kind: 'open' } | { kind: 'cleared'; stars: number }

export type ClearedRun = {
  seconds: number
  stars: number
  isNewRecord: boolean
  bestSeconds: number
}

type ProgressActions = {
  earnAchievement: (id: AchievementId) => void
  recordWorldCleared: (id: WorldId, seconds: number) => ClearedRun
  setWorldState: (id: WorldId, state: WorldState) => void
  setChallengesOpen: (isOpen: boolean) => void
  dockShip: (id: WorldId) => void
  finishLabTour: () => void
  reset: () => void
}

export type ProgressState = ProgressData & ProgressActions

const EMPTY_PROGRESS: ProgressData = {
  worlds: {},
  achievements: [],
  openedWorldIds: [FIRST_WORLD_ID],
  areChallengesOpen: false,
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

export function isWorldUnlocked({ openedWorldIds }: ProgressData, id: WorldId): boolean {
  return openedWorldIds.includes(id)
}

export function worldState(progress: ProgressData, id: WorldId): WorldState {
  const cleared = progress.worlds[id]
  if (cleared) return { kind: 'cleared', stars: cleared.stars }

  return isWorldUnlocked(progress, id) ? { kind: 'open' } : { kind: 'locked' }
}

export function isLabUnlocked(progress: ProgressData): boolean {
  return isWorldCleared(progress, LAB_UNLOCK_WORLD_ID)
}

function referenceSecondsOf(id: WorldId): number {
  const definition = worlds.find((world) => world.id === id)
  if (!definition) throw new RangeError(`Unknown world: ${id}`)

  return definition.referenceSeconds
}

function withEntry<Entry>(entries: readonly Entry[], entry: Entry): readonly Entry[] {
  return entries.includes(entry) ? entries : [...entries, entry]
}

function worldIdsOpenedByClearing(id: WorldId): WorldId[] {
  const next = WORLD_IDS[WORLD_IDS.indexOf(id) + 1]

  return next ? [id, next] : [id]
}

function cheatSecondsFor(id: WorldId, stars: number): number {
  return referenceSecondsOf(id) * (MAX_STARS + 1 - stars)
}

function isSameWorldState(current: WorldState, chosen: WorldState): boolean {
  if (current.kind === 'cleared' && chosen.kind === 'cleared') return current.stars === chosen.stars

  return current.kind === chosen.kind
}

function withWorldState(data: ProgressData, id: WorldId, state: WorldState): ProgressData {
  if (isSameWorldState(worldState(data, id), state)) return data

  const { [id]: _removed, ...otherWorlds } = data.worlds
  const otherOpenedIds = data.openedWorldIds.filter((openedId) => openedId !== id)

  switch (state.kind) {
    case 'locked':
      return { ...data, worlds: otherWorlds, openedWorldIds: otherOpenedIds }
    case 'open':
      return { ...data, worlds: otherWorlds, openedWorldIds: [...otherOpenedIds, id] }
    case 'cleared':
      return {
        ...data,
        worlds: {
          ...otherWorlds,
          [id]: { stars: state.stars, bestSeconds: cheatSecondsFor(id, state.stars) },
        },
        openedWorldIds: [...otherOpenedIds, id],
      }
  }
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
  if (stars === MAX_STARS) achievements = withEntry(achievements, 'referenceTimeBeaten')
  if (WORLD_IDS.every((worldId) => worldId in cleared)) {
    achievements = withEntry(achievements, 'allWorldsCleared')
  }
  if (WORLD_IDS.every((worldId) => cleared[worldId]?.stars === MAX_STARS)) {
    achievements = withEntry(achievements, 'allStarsEarned')
  }
  const openedWorldIds = worldIdsOpenedByClearing(id).reduce(withEntry, data.openedWorldIds)

  return { ...data, worlds: cleared, achievements, openedWorldIds }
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
          set(({ achievements }) => ({ achievements: withEntry(achievements, id) })),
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
        setWorldState: (id, state) => set((data) => withWorldState(data, id, state)),
        setChallengesOpen: (isOpen) => set({ areChallengesOpen: isOpen }),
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
          openedWorldIds,
          areChallengesOpen,
          shipWorldId,
          hasSeenLabTour,
        }) => ({
          worlds: cleared,
          achievements,
          openedWorldIds,
          areChallengesOpen,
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
