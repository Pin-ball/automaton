import {
  createProgressStore,
  isLabUnlocked,
  isWorldUnlocked,
  worldState,
} from '@src/game/progress.ts'
import { worlds } from '@src/game/worlds.ts'
import { describe, expect, it } from 'vitest'
import type { StateStorage } from 'zustand/middleware'

function memoryStorage(initial: Record<string, string> = {}): StateStorage {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (name) => values.get(name) ?? null,
    setItem: (name, value) => {
      values.set(name, value)
    },
    removeItem: (name) => {
      values.delete(name)
    },
  }
}

describe('progress', () => {
  it('scores each world by its reference time, unlocks the next and awards the totals', () => {
    const store = createProgressStore(() => memoryStorage())
    const { recordWorldCleared } = store.getState()

    recordWorldCleared('firstLight', 100)
    expect(recordWorldCleared('firstLight', 300)).toEqual({
      seconds: 300,
      stars: 1,
      isNewRecord: false,
      bestSeconds: 100,
    })
    expect(store.getState().worlds.firstLight).toEqual({ stars: 3, bestSeconds: 100 })
    expect(isWorldUnlocked(store.getState(), 'gliderYard')).toBe(true)
    expect(isWorldUnlocked(store.getState(), 'wideEyes')).toBe(false)

    recordWorldCleared('gliderYard', 140)
    expect(store.getState().worlds.gliderYard?.stars).toBe(2)
    for (const { id, referenceSeconds } of worlds) recordWorldCleared(id, referenceSeconds)

    expect(store.getState().achievements).toEqual([
      'referenceTimeBeaten',
      'allWorldsCleared',
      'allStarsEarned',
    ])
  })

  it('opens the lab once the first world is cleared', () => {
    const store = createProgressStore(() => memoryStorage())

    expect(isLabUnlocked(store.getState())).toBe(false)

    store.getState().recordWorldCleared('firstLight', 100)

    expect(isLabUnlocked(store.getState())).toBe(true)
  })

  it('sets each world locked, open or cleared on its own, without touching its neighbours', () => {
    const store = createProgressStore(() => memoryStorage())
    const { setWorldState } = store.getState()

    setWorldState('softLands', { kind: 'cleared', stars: 2 })
    setWorldState('firstLight', { kind: 'locked' })
    setWorldState('wideEyes', { kind: 'open' })

    expect(worlds.map(({ id }) => worldState(store.getState(), id))).toEqual([
      { kind: 'locked' },
      { kind: 'locked' },
      { kind: 'open' },
      { kind: 'cleared', stars: 2 },
      { kind: 'locked' },
    ])
    const softLands = worlds.find(({ id }) => id === 'softLands')
    expect(store.getState().worlds.softLands?.bestSeconds).toBe(
      2 * (softLands?.referenceSeconds ?? 0),
    )
    expect(store.getState().achievements).toEqual([])

    setWorldState('softLands', { kind: 'open' })
    expect(store.getState().worlds.softLands).toBeUndefined()
  })

  it('keeps a real best time when the world is set to the state it already has', () => {
    const store = createProgressStore(() => memoryStorage())
    store.getState().recordWorldCleared('firstLight', 10)

    store.getState().setWorldState('firstLight', { kind: 'cleared', stars: 3 })

    expect(store.getState().worlds.firstLight?.bestSeconds).toBe(10)
  })

  it('reloads saved progress and starts over from an unknown or broken save', () => {
    const storage = memoryStorage()
    createProgressStore(() => storage)
      .getState()
      .recordWorldCleared('firstLight', 90)

    expect(createProgressStore(() => storage).getState().worlds.firstLight?.stars).toBe(3)
    const oldVersion = memoryStorage({
      'automaton:progress': JSON.stringify({ state: { levels: [1] }, version: 0 }),
    })
    expect(createProgressStore(() => oldVersion).getState().worlds).toEqual({})
    const broken = memoryStorage({
      'automaton:progress': JSON.stringify({
        state: { worlds: { firstLight: { stars: 9 } } },
        version: 2,
      }),
    })
    expect(createProgressStore(() => broken).getState().worlds).toEqual({})
  })

  it('fills missing or broken fields of a save with their defaults and resets it', () => {
    const save = memoryStorage({
      'automaton:progress': JSON.stringify({
        state: {
          worlds: { firstLight: { stars: 2, bestSeconds: 80 } },
          achievements: [],
          areChallengesOpen: 'yes',
          shipWorldId: 'removedWorld',
        },
        version: 2,
      }),
    })
    const store = createProgressStore(() => save)

    expect(store.getState()).toMatchObject({
      worlds: { firstLight: { stars: 2 } },
      openedWorldIds: ['firstLight'],
      areChallengesOpen: false,
      shipWorldId: null,
      hasSeenLabTour: false,
    })

    store.getState().setWorldState('wideEyes', { kind: 'open' })
    store.getState().reset()
    expect(isWorldUnlocked(store.getState(), 'wideEyes')).toBe(false)
  })

  it('remembers where the ship docked across reloads', () => {
    const storage = memoryStorage()

    createProgressStore(() => storage)
      .getState()
      .dockShip('firstLight')

    expect(createProgressStore(() => storage).getState().shipWorldId).toBe('firstLight')
  })

  it('remembers that the lab tour was seen across reloads', () => {
    const storage = memoryStorage()

    createProgressStore(() => storage)
      .getState()
      .finishLabTour()

    expect(createProgressStore(() => storage).getState().hasSeenLabTour).toBe(true)
  })
})
