import { startCells } from '@src/rules/start.ts'
import { describe, expect, it } from 'vitest'
import { unitRandom } from '../engine/helpers.ts'

describe('startCells', () => {
  it('fills random cells at the asked density', () => {
    const state = startCells({ kind: 'random', density: 0.3 }, 100, 100, unitRandom(7))
    const alive = state.filter((value) => value === 1).length / state.length
    expect(alive).toBeGreaterThan(0.27)
    expect(alive).toBeLessThan(0.33)
    expect(state.every((value) => value === 0 || value === 1)).toBe(true)
  })

  it('scatters continuous patches over the asked share of the world', () => {
    const state = startCells({ kind: 'patches', size: 10, coverage: 0.2 }, 100, 100, unitRandom(3))
    const touched = state.filter((value) => value > 0).length / state.length
    expect(touched).toBeGreaterThan(0.1)
    expect(touched).toBeLessThanOrEqual(0.2)
    expect(state.every((value) => value >= 0 && value < 1)).toBe(true)
  })

  it('keeps binary patches out of the avoided area', () => {
    const avoid = { x: 0, y: 0, width: 50, height: 100 }
    const start = { kind: 'patches', size: 10, coverage: 0.5, density: 0.5 } as const

    const state = startCells(start, 100, 100, unitRandom(5), avoid)

    expect(state.every((value) => value === 0 || value === 1)).toBe(true)
    expect(state.some((value, i) => value > 0 && i % 100 < 50)).toBe(false)
    expect(state.some((value) => value > 0)).toBe(true)
  })
})
