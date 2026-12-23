import type { Edge, PaintKind, PaintOp } from '@src/engine/index.ts'

export type Cell = { x: number; y: number }

export type WorldBounds = { width: number; height: number; edge: Edge }

export type Brush = Pick<PaintOp, 'radius' | 'kind'> & { eraseAbove: number }

export function strokeKind(value: number, brush: Brush): PaintKind {
  return value > brush.eraseAbove ? 'erase' : brush.kind
}

export function cellsBetween(from: Cell, to: Cell): Cell[] {
  const distance = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y))

  return Array.from({ length: distance }, (_, index) => {
    const share = (index + 1) / distance
    return {
      x: Math.round(from.x + (to.x - from.x) * share),
      y: Math.round(from.y + (to.y - from.y) * share),
    }
  })
}

export function brushCells(
  centers: readonly Cell[],
  radius: number,
  { width, height, edge }: WorldBounds,
): Cell[] {
  const reach = Math.floor(radius)
  const covered = new Map<number, Cell>()

  for (const center of centers) {
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        if (dx * dx + dy * dy > radius * radius) continue

        let x = center.x + dx
        let y = center.y + dy
        if (edge === 'wrap') {
          x = (x + width) % width
          y = (y + height) % height
        } else if (x < 0 || y < 0 || x >= width || y >= height) {
          continue
        }

        covered.set(y * width + x, { x, y })
      }
    }
  }

  return [...covered.values()]
}

export function strokeOps(cells: readonly Cell[], kind: PaintKind, radius: number): PaintOp[] {
  return cells.map(({ x, y }) => ({ x: x + 0.5, y: y + 0.5, radius, kind }))
}
