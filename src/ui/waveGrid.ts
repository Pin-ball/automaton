import type { ScreenPoint, ScreenSize } from '@src/ui/screen.ts'

export type WaveCell = ScreenPoint & { delayShare: number }

export type WaveGrid = { cellPx: number; cells: WaveCell[] }

export const MIN_WAVE_CELL_PX = 16

const WAVE_CELL_STEP_PX = 8
export const MAX_WAVE_CELLS = 8500
const JITTER_SHARE = 0.12

function waveCellPx(size: ScreenSize): number {
  const fittingPx = Math.sqrt((size.width * size.height) / MAX_WAVE_CELLS)

  return Math.max(MIN_WAVE_CELL_PX, Math.ceil(fittingPx / WAVE_CELL_STEP_PX) * WAVE_CELL_STEP_PX)
}

export function waveGrid(size: ScreenSize, origin: ScreenPoint, random: () => number): WaveGrid {
  const cellPx = waveCellPx(size)
  const cellDistances: (ScreenPoint & { distance: number })[] = []
  let farthest = 1

  for (let y = 0; y < size.height; y += cellPx) {
    for (let x = 0; x < size.width; x += cellPx) {
      const distance = Math.hypot(x + cellPx / 2 - origin.x, y + cellPx / 2 - origin.y)

      farthest = Math.max(farthest, distance)
      cellDistances.push({ x, y, distance })
    }
  }

  const cells = cellDistances
    .map(({ x, y, distance }) => ({
      x,
      y,
      delayShare: (distance / farthest) * (1 - JITTER_SHARE) + random() * JITTER_SHARE,
    }))
    .sort((first, second) => first.delayShare - second.delayShare)

  return { cellPx, cells }
}
