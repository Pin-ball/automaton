import { orbium, parseLeniaCells } from '@src/patterns/lenia.ts'
import { describe, expect, it } from 'vitest'

describe('Lenia cells', () => {
  it('reads one and two letter values, runs and row ends', () => {
    const grid = parseLeniaCells('A2.o$$yO!')

    expect(grid.width).toBe(4)
    expect(grid.height).toBe(3)
    expect(Array.from(grid.state, (value) => Math.round(value * 255))).toEqual([
      1, 0, 0, 255, 0, 0, 0, 0, 255, 0, 0, 0,
    ])
  })

  it('turns Orbium into its rule and its 20 × 20 cells', () => {
    const mass = orbium.state.reduce((sum, value) => sum + value, 0)

    expect(orbium.rule).toMatchObject({ kernel: { radius: 13 }, dt: 0.1 })
    expect([orbium.width, orbium.height]).toEqual([20, 20])
    expect(mass).toBeCloseTo(76.86, 1)
  })
})
