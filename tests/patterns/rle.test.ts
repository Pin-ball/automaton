import { parseRle } from '@src/patterns/rle.ts'
import { describe, expect, it } from 'vitest'

function rows({ width, height, state }: ReturnType<typeof parseRle>): string[] {
  return Array.from({ length: height }, (_, y) =>
    Array.from(state.slice(y * width, (y + 1) * width), (value) => (value ? 'O' : '.')).join(''),
  )
}

describe('parseRle', () => {
  it('reads runs, line ends and comments', () => {
    const grid = parseRle(`
      #N Glider
      #C A comment
      x = 3, y = 3, rule = B3/S23
      bo$2bo$3o!
    `)
    expect(rows(grid)).toEqual(['.O.', '..O', 'OOO'])
  })
})
