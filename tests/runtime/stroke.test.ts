import type { Brush } from '@src/runtime/stroke.ts'
import { brushCells, cellsBetween, strokeKind } from '@src/runtime/stroke.ts'
import { describe, expect, it } from 'vitest'

describe('cellsBetween', () => {
  it('fills every cell of a fast diagonal move, without the starting cell', () => {
    expect(cellsBetween({ x: 0, y: 0 }, { x: 4, y: 2 })).toEqual([
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 3, y: 2 },
      { x: 4, y: 2 },
    ])
  })
})

describe('brushCells', () => {
  it('counts every cell the brush covers once, across the wrapped edge', () => {
    const cells = brushCells(
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
      ],
      1,
      {
        width: 10,
        height: 10,
        edge: 'wrap',
      },
    )

    expect(cells).toHaveLength(8)
    expect(cells).toContainEqual({ x: 9, y: 0 })
    expect(cells).toContainEqual({ x: 0, y: 9 })
  })
})

describe('strokeKind', () => {
  const brush: Brush = { radius: 3, kind: 'add', eraseAbove: 0.35 }

  it.each([
    [0, 'add'],
    [0.35, 'add'],
    [0.6, 'erase'],
  ])('starting on %s, the stroke will %s', (value, kind) => {
    expect(strokeKind(value, brush)).toBe(kind)
  })
})
