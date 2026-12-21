import { createProgressStore, isWorldUnlocked } from '@src/game/progress.ts'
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
        version: 1,
      }),
    })
    expect(createProgressStore(() => broken).getState().worlds).toEqual({})
  })

  it('keeps an older save without the unlock flag or ship, ignores a broken flag or ship and resets it', () => {
    const olderSave = memoryStorage({
      'automaton:progress': JSON.stringify({
        state: { worlds: { firstLight: { stars: 2, bestSeconds: 80 } }, achievements: [] },
        version: 1,
      }),
    })
    const store = createProgressStore(() => olderSave)

    expect(store.getState().worlds.firstLight?.stars).toBe(2)
    expect(store.getState().areAllWorldsUnlocked).toBe(false)
    expect(store.getState().shipWorldId).toBeNull()

    const brokenFlag = memoryStorage({
      'automaton:progress': JSON.stringify({
        state: {
          worlds: { firstLight: { stars: 2, bestSeconds: 80 } },
          achievements: [],
          areAllWorldsUnlocked: 'yes',
          shipWorldId: 'removedWorld',
        },
        version: 1,
      }),
    })
    expect(createProgressStore(() => brokenFlag).getState()).toMatchObject({
      worlds: { firstLight: { stars: 2 } },
      shipWorldId: null,
    })

    store.getState().unlockAllWorlds()
    expect(isWorldUnlocked(store.getState(), 'wideEyes')).toBe(true)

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
})
