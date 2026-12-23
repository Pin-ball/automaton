import { shipPosition } from '@src/features/map/mapLayout.ts'
import { flightDuration, flightFrame, loopFrame, riseFrame } from '@src/features/map/shipFlight.ts'
import { describe, expect, it } from 'vitest'

describe('ship flight', () => {
  const from = { x: 100, y: 300, radius: 80 }
  const to = { x: 900, y: 200, radius: 60 }
  const flight = { from, to, startedAtMs: 1000 }
  const diveStartMs = 1000 + flightDuration(from, to)

  it('flies from the dock above one world to the dock above the next, then dives and lands', () => {
    expect(flightFrame(flight, 1000)).toEqual({ ship: shipPosition(from), phase: 'flying' })
    expect(flightFrame(flight, diveStartMs).phase).toBe('diving')
    expect(flightFrame(flight, diveStartMs + 10_000)).toEqual({
      ship: { x: to.x, y: to.y },
      phase: 'landed',
    })
  })

  it('lands at once when it started infinitely long ago, as under reduced motion', () => {
    expect(flightFrame({ ...flight, startedAtMs: Number.NEGATIVE_INFINITY }, 0).phase).toBe(
      'landed',
    )
  })

  it('rises from behind the planet back to the dock above it', () => {
    expect(riseFrame({ planet: to, startedAtMs: 1000 }, 1000)).toEqual({
      ship: { x: to.x, y: to.y },
      isRisen: false,
    })
    expect(riseFrame({ planet: to, startedAtMs: 1000 }, 10_000)).toEqual({
      ship: shipPosition(to),
      isRisen: true,
    })
  })

  it('loops above its dock, upside down at the top, and comes back to the dock', () => {
    const loop = { dock: { x: 400, y: 200 }, startedAtMs: 1000 }
    const top = loopFrame(loop, 1700)
    const end = loopFrame(loop, 10_000)

    expect(top.ship.y).toBeLessThan(loop.dock.y)
    expect(top.isUpsideDown).toBe(true)
    expect(end.ship.x).toBeCloseTo(loop.dock.x)
    expect(end.ship.y).toBeCloseTo(loop.dock.y)
    expect(end).toMatchObject({ isUpsideDown: false, isLooped: true })
  })
})
