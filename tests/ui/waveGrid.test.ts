import { MIN_WAVE_CELL_PX, waveGrid } from '@src/ui/waveGrid.ts'
import { describe, expect, it } from 'vitest'

describe('wave grid', () => {
  it('covers the whole screen and reaches the cells near its origin first', () => {
    const { cellPx, cells } = waveGrid({ width: 100, height: 50 }, { x: 0, y: 0 }, () => 0.5)
    const cellAt = (column: number, row: number) =>
      cells.find((cell) => cell.x === column * cellPx && cell.y === row * cellPx)

    expect(cellPx).toBe(MIN_WAVE_CELL_PX)
    expect(cells).toHaveLength(Math.ceil(100 / cellPx) * Math.ceil(50 / cellPx))
    expect(cellAt(0, 0)?.delayShare).toBeLessThan(cellAt(4, 2)?.delayShare ?? 0)
  })

  it('orders cells by delay and keeps every delay within the wave, partial edge cells included', () => {
    const { cells } = waveGrid({ width: 985, height: 601 }, { x: 0, y: 0 }, () => 0.999)
    const delays = cells.map((cell) => cell.delayShare)

    expect(delays).toEqual(delays.toSorted((first, second) => first - second))
    expect(Math.max(...delays)).toBeLessThan(1)
  })

  it('grows its cells on very large screens so the wave stays light', () => {
    const lightCellCount = 4500

    const { cells } = waveGrid({ width: 7680, height: 4320 }, { x: 0, y: 0 }, () => 0.5)

    expect(cells.length).toBeLessThanOrEqual(lightCellCount)
  })
})
