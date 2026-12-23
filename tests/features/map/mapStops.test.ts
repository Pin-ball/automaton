import { dockedStopIndex, worldStops } from '@src/features/map/mapStops.ts'
import { describe, expect, it } from 'vitest'

const EMPTY = {
  worlds: {},
  achievements: [],
  areAllWorldsUnlocked: false,
  shipWorldId: null,
  hasSeenLabTour: false,
}

describe('map stops', () => {
  it('opens the first world only on a fresh save, with the ship docked there', () => {
    const stops = worldStops(EMPTY)

    expect(stops.map((stop) => stop.isUnlocked)).toEqual([true, false, false, false, false])
    expect(dockedStopIndex(stops, null)).toBe(0)
  })

  it('opens the world after each cleared one and docks the ship at the furthest', () => {
    const stops = worldStops({
      ...EMPTY,
      worlds: {
        firstLight: { stars: 3, bestSeconds: 80 },
        gliderYard: { stars: 1, bestSeconds: 200 },
      },
    })

    expect(stops.map((stop) => stop.isUnlocked)).toEqual([true, true, true, false, false])
    expect(stops[0]).toMatchObject({ isCleared: true, stars: 3, bestSeconds: 80 })
    expect(dockedStopIndex(stops, null)).toBe(2)
  })

  it('opens every world once the unlock cheat is on, with the ship at the last one', () => {
    const stops = worldStops({ ...EMPTY, areAllWorldsUnlocked: true })

    expect(stops.every((stop) => stop.isUnlocked)).toBe(true)
    expect(dockedStopIndex(stops, null)).toBe(stops.length - 1)
  })

  it('keeps the ship at the world it last travelled to, unless that world is locked', () => {
    const stops = worldStops({
      ...EMPTY,
      worlds: {
        firstLight: { stars: 3, bestSeconds: 80 },
        gliderYard: { stars: 2, bestSeconds: 90 },
      },
    })

    expect(dockedStopIndex(stops, 'firstLight')).toBe(0)
    expect(dockedStopIndex(stops, 'gliderYard')).toBe(1)
    expect(dockedStopIndex(stops, 'thePond')).toBe(2)
  })
})
