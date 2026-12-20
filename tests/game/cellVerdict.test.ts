import { inspectCell, presets } from '@src/engine/index.ts'
import { cellVerdict } from '@src/game/cellVerdict.ts'
import { describe, expect, it } from 'vitest'
import { region } from './region.ts'

const CELLS = region(['.....', '.oo..', '..o..', '...o.', '.....'])

describe('cellVerdict', () => {
  it.each([
    { cell: 'an empty cell with 3 neighbors', x: 1, y: 2, verdict: 'born' },
    { cell: 'a live cell with 2 neighbors', x: 2, y: 1, verdict: 'survives' },
    { cell: 'a live cell with 1 neighbor', x: 3, y: 3, verdict: 'dies' },
    { cell: 'an empty cell with 2 neighbors', x: 3, y: 1, verdict: 'empty' },
  ])('reads $cell as $verdict', ({ x, y, verdict }) => {
    const inspection = inspectCell({ ...presets.conway, edge: 'bounded' }, CELLS, x, y)

    expect(cellVerdict(inspection)).toBe(verdict)
  })
})
