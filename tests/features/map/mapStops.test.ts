import { dockedStopIndex, worldStops } from '@src/features/map/mapStops.ts'
import { describe, expect, it } from 'vitest'

describe('map stops', () => {
  it('opens the first world only on a fresh save, with the ship docked there', () => {
    const stops = worldStops({ worlds: {}, achievements: [], areAllWorldsUnlocked: false })

    expect(stops.map((stop) => stop.isUnlocked)).toEqual([true, false, false, false, false])
    expect(dockedStopIndex(stops)).toBe(0)
  })

  it('opens the world after each cleared one and docks the ship at the furthest', () => {
    const stops = worldStops({
      worlds: {
        firstLight: { stars: 3, bestSeconds: 80 },
        gliderYard: { stars: 1, bestSeconds: 200 },
      },
      achievements: [],
      areAllWorldsUnlocked: false,
    })

    expect(stops.map((stop) => stop.isUnlocked)).toEqual([true, true, true, false, false])
    expect(stops[0]).toMatchObject({ isCleared: true, stars: 3, bestSeconds: 80 })
    expect(dockedStopIndex(stops)).toBe(2)
  })

  it('opens every world once the unlock cheat is on, with the ship at the last one', () => {
    const stops = worldStops({ worlds: {}, achievements: [], areAllWorldsUnlocked: true })

    expect(stops.every((stop) => stop.isUnlocked)).toBe(true)
    expect(dockedStopIndex(stops)).toBe(stops.length - 1)
  })
})
