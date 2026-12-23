export type Grid = { width: number; height: number; state: Float32Array }

export type QuarterTurns = (typeof QUARTER_TURNS)[number]

const QUARTER_TURNS = [0, 1, 2, 3] as const

export function nextQuarterTurn(turns: QuarterTurns): QuarterTurns {
  return QUARTER_TURNS[(turns + 1) % QUARTER_TURNS.length] ?? 0
}

function quarterTurned({ width, height, state }: Grid): Grid {
  const turned = new Float32Array(width * height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      turned[x * height + (height - 1 - y)] = state[y * width + x] ?? 0
    }
  }

  return { width: height, height: width, state: turned }
}

export function rotatedGrid(grid: Grid, turns: QuarterTurns): Grid {
  let rotated = grid
  for (let turn = 0; turn < turns; turn++) rotated = quarterTurned(rotated)

  return rotated
}

export function scaledGrid(grid: Grid, factor: number): Grid {
  if (factor === 1) return grid

  const width = Math.max(1, Math.round(grid.width * factor))
  const height = Math.max(1, Math.round(grid.height * factor))
  const state = new Float32Array(width * height)
  const valueAt = (x: number, y: number) => {
    const clampedX = Math.min(grid.width - 1, Math.max(0, x))
    const clampedY = Math.min(grid.height - 1, Math.max(0, y))

    return grid.state[clampedY * grid.width + clampedX] ?? 0
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const sourceX = (x + 0.5) / factor - 0.5
      const sourceY = (y + 0.5) / factor - 0.5
      const left = Math.floor(sourceX)
      const top = Math.floor(sourceY)
      const shareX = sourceX - left
      const shareY = sourceY - top
      const upper = valueAt(left, top) * (1 - shareX) + valueAt(left + 1, top) * shareX
      const lower = valueAt(left, top + 1) * (1 - shareX) + valueAt(left + 1, top + 1) * shareX
      state[y * width + x] = upper * (1 - shareY) + lower * shareY
    }
  }

  return { width, height, state }
}
