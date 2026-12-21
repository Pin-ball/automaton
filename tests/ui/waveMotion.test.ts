import { waveGrid } from '@src/ui/waveGrid.ts'
import { revealedCount } from '@src/ui/waveMotion.ts'
import { describe, expect, it } from 'vitest'

describe('wave motion', () => {
  it('reveals cells monotonically from none to all, so playing it backwards hides them in reverse', () => {
    const { cells } = waveGrid({ width: 985, height: 601 }, { x: 300, y: 200 }, () => 0.5)

    const counts = [0, 0.25, 0.5, 0.75, 1].map((share) => revealedCount(cells, share))

    expect(counts[0]).toBe(0)
    expect(counts.at(-1)).toBe(cells.length)
    expect(counts).toEqual(counts.toSorted((first, second) => first - second))
  })
})
