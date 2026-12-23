import type { PaintOp, Rect, RegionState } from '@src/engine/index.ts'
import { presets } from '@src/engine/index.ts'
import { BoardController } from '@src/runtime/boardController.ts'
import { Simulation } from '@src/runtime/simulation.ts'
import type { Cell } from '@src/runtime/stroke.ts'
import { describe, expect, it } from 'vitest'
import { PALETTE } from '../engine/palette.ts'

const CELL_PX = 10
const MOUSE = 1
const OTHER_POINTER = 2

function createBoard(stamp: RegionState | null = null) {
  const reads: ((value: number) => void)[] = []
  const painted: PaintOp[] = []
  const uploaded: Rect[] = []
  const hoveredCells: (Cell | null)[] = []
  const world = {
    width: 10,
    height: 10,
    rule: presets.conway,
    readRegion() {
      return new Promise<{
        width: number
        height: number
        state: Float32Array
        trail: Float32Array
      }>((resolve) => {
        reads.push((value) =>
          resolve({
            width: 1,
            height: 1,
            state: new Float32Array([value]),
            trail: new Float32Array(1),
          }),
        )
      })
    },
    paint(ops: readonly PaintOp[]) {
      painted.push(...ops)
    },
    upload(rect: Rect) {
      uploaded.push(rect)
    },
    step() {},
    dispose() {},
  }
  const element = {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  }
  const simulation = new Simulation(world, { stepsPerSecond: 10 })
  const board = new BoardController(element, simulation, {
    brush: { radius: 0.5, kind: 'set', eraseAbove: 0.5 },
    palette: PALETTE,
    showNeighborCounts: false,
    showBrushOutline: false,
    showTrails: true,
    stamp,
    onHoveredCellChange: (cell) => hoveredCells.push(cell),
  })
  board.viewAt(1)

  return {
    board,
    simulation,
    painted,
    uploaded,
    hoveredCells,
    resolveRead: (value: number) => reads.shift()?.(value),
  }
}

function at(x: number): number {
  return (x + 0.5) * CELL_PX
}

function paintedCells(ops: PaintOp[]): string[] {
  return ops.map(({ x, y, kind }) => `${x - 0.5},${y - 0.5} ${kind}`)
}

function settle() {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

describe('BoardController', () => {
  it('paints the whole drag once the first cell is read, then follows the pointer', async () => {
    const { board, painted, resolveRead } = createBoard()

    board.startStroke(MOUSE, at(2), at(2))
    board.movePointer(MOUSE, at(4), at(2), true)

    expect(painted).toEqual([])

    resolveRead(0)
    await settle()
    board.movePointer(MOUSE, at(5), at(2), true)

    expect(paintedCells(painted)).toEqual(['2,2 set', '3,2 set', '4,2 set', '5,2 set'])
  })

  it('erases when the stroke starts on a live cell', async () => {
    const { board, painted, resolveRead } = createBoard()

    board.startStroke(MOUSE, at(2), at(2))
    resolveRead(1)
    await settle()

    expect(paintedCells(painted)).toEqual(['2,2 erase'])
  })

  it('keeps the simulation running while drawing', () => {
    const { board, simulation } = createBoard()

    board.startStroke(MOUSE, at(2), at(2))

    expect(simulation.getState().isHeld).toBe(false)
  })

  it('ignores another pointer and cells outside the board', async () => {
    const { board, painted, hoveredCells, resolveRead } = createBoard()

    board.startStroke(MOUSE, at(2), at(2))
    resolveRead(0)
    await settle()
    board.movePointer(OTHER_POINTER, at(6), at(2), true)
    board.endStroke(OTHER_POINTER)
    board.movePointer(MOUSE, 150, at(2), true)

    expect(paintedCells(painted)).toEqual(['2,2 set'])
    expect(hoveredCells.at(-1)).toBeNull()
  })

  it('ends the stroke when a move arrives with no button pressed', async () => {
    const { board, painted, resolveRead } = createBoard()

    board.startStroke(MOUSE, at(2), at(2))
    resolveRead(0)
    await settle()
    board.movePointer(MOUSE, at(3), at(2), false)
    board.movePointer(MOUSE, at(4), at(2), true)

    expect(paintedCells(painted)).toEqual(['2,2 set'])
  })

  it('places the stamp centred on the clicked cell instead of painting', () => {
    const stamp = { width: 3, height: 1, state: new Float32Array([1, 1, 1]) }
    const { board, painted, uploaded } = createBoard(stamp)

    board.startStroke(MOUSE, at(5), at(5))
    board.movePointer(MOUSE, at(7), at(5), true)

    expect(uploaded).toEqual([{ x: 4, y: 5, width: 3, height: 1 }])
    expect(painted).toEqual([])
  })

  it('paints nothing once disposed', async () => {
    const { board, painted, hoveredCells, resolveRead } = createBoard()

    board.movePointer(MOUSE, at(2), at(2), false)
    board.startStroke(MOUSE, at(2), at(2))
    board.dispose()
    resolveRead(0)
    await settle()

    expect(painted).toEqual([])
    expect(hoveredCells.at(-1)).toBeNull()
  })
})
