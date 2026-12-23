import { stampPieces } from '@src/runtime/stamp.ts'
import { describe, expect, it } from 'vitest'

const GRID = { width: 3, height: 2, state: Float32Array.from([1, 2, 3, 4, 5, 6]) }

describe('stampPieces', () => {
  it('wraps a creature placed across the corner of a linked board', () => {
    const pieces = stampPieces(GRID, { x: 8, y: -1 }, { width: 10, height: 10, edge: 'wrap' })

    expect(pieces.map(({ rect, state }) => [rect, Array.from(state)])).toEqual([
      [{ x: 8, y: 9, width: 2, height: 1 }, [1, 2]],
      [{ x: 0, y: 9, width: 1, height: 1 }, [3]],
      [{ x: 8, y: 0, width: 2, height: 1 }, [4, 5]],
      [{ x: 0, y: 0, width: 1, height: 1 }, [6]],
    ])
  })

  it('cuts a creature placed across the corner of a closed board', () => {
    const pieces = stampPieces(GRID, { x: 8, y: -1 }, { width: 10, height: 10, edge: 'bounded' })

    expect(pieces.map(({ rect, state }) => [rect, Array.from(state)])).toEqual([
      [{ x: 8, y: 0, width: 2, height: 1 }, [4, 5]],
    ])
  })
})
