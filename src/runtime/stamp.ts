import type { Edge, Rect, RegionState } from '@src/engine/index.ts'
import type { Cell, WorldBounds } from '@src/runtime/stroke.ts'

type Span = { worldStart: number; gridStart: number; length: number }

type StampPiece = { rect: Rect; state: Float32Array }

function spans(start: number, length: number, worldLength: number, edge: Edge): Span[] {
  if (edge === 'bounded') {
    const worldStart = Math.max(0, start)
    const end = Math.min(worldLength, start + length)

    return end > worldStart
      ? [{ worldStart, gridStart: worldStart - start, length: end - worldStart }]
      : []
  }

  const wrappedStart = ((start % worldLength) + worldLength) % worldLength
  const visible = Math.min(length, worldLength)
  const firstLength = Math.min(visible, worldLength - wrappedStart)
  const first = { worldStart: wrappedStart, gridStart: 0, length: firstLength }

  return firstLength < visible
    ? [first, { worldStart: 0, gridStart: firstLength, length: visible - firstLength }]
    : [first]
}

export function stampOrigin(center: Cell, { width, height }: RegionState): Cell {
  return { x: center.x - Math.floor(width / 2), y: center.y - Math.floor(height / 2) }
}

export function stampPieces(grid: RegionState, origin: Cell, bounds: WorldBounds): StampPiece[] {
  const columns = spans(origin.x, grid.width, bounds.width, bounds.edge)
  const rows = spans(origin.y, grid.height, bounds.height, bounds.edge)

  return rows.flatMap((row) =>
    columns.map((column) => {
      const state = new Float32Array(column.length * row.length)
      for (let y = 0; y < row.length; y++) {
        const from = (row.gridStart + y) * grid.width + column.gridStart
        state.set(grid.state.subarray(from, from + column.length), y * column.length)
      }

      return {
        rect: { x: column.worldStart, y: row.worldStart, width: column.length, height: row.length },
        state,
      }
    }),
  )
}
