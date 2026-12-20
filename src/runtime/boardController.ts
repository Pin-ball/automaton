import type { Camera, PaintKind, Palette, View, World } from '@src/engine/index.ts'
import { cellAt, coverCamera } from '@src/engine/index.ts'
import type { Simulation } from '@src/runtime/simulation.ts'
import type { Brush, Cell } from '@src/runtime/stroke.ts'
import { brushCells, cellsBetween, strokeKind, strokeOps } from '@src/runtime/stroke.ts'

type BoardWorld = Pick<
  World,
  'width' | 'height' | 'rule' | 'readRegion' | 'paint' | 'step' | 'dispose'
>

type BoardElement = {
  getBoundingClientRect(): Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>
}

export type BoardOptions = {
  brush: Brush
  palette: Palette
  showNeighborCounts: boolean
  onHoveredCellChange?: (cell: Cell | null) => void
  onPaint?: (cells: readonly Cell[], kind: PaintKind) => void
}

type Stroke = {
  pointerId: number
  kind: PaintKind | null
  lastCell: Cell
  pendingCells: Cell[]
  isEnded: boolean
  release: () => void
}

const NEIGHBOR_COUNTS_MIN_CELL_PX = 30

export class BoardController<TWorld extends BoardWorld = World> {
  readonly element: BoardElement
  readonly simulation: Simulation<TWorld>
  private options: BoardOptions
  private camera: Camera | null = null
  private hoveredCell: Cell | null = null
  private stroke: Stroke | null = null
  private isDisposed = false

  constructor(element: BoardElement, simulation: Simulation<TWorld>, options: BoardOptions) {
    this.element = element
    this.simulation = simulation
    this.options = options
  }

  setOptions(options: BoardOptions) {
    this.options = options
  }

  viewAt(pixelRatio: number): View | null {
    const bounds = this.element.getBoundingClientRect()
    if (bounds.width === 0 || bounds.height === 0) return null

    const rect = { x: bounds.left, y: bounds.top, width: bounds.width, height: bounds.height }
    const camera = coverCamera(this.simulation.world, rect, pixelRatio)
    this.camera = camera

    return {
      rect,
      camera,
      pixelRatio,
      palette: this.options.palette,
      highlightedCell: this.hoveredCell,
      neighborCounts:
        this.options.showNeighborCounts && camera.cellSize >= NEIGHBOR_COUNTS_MIN_CELL_PX,
    }
  }

  startStroke(pointerId: number, clientX: number, clientY: number) {
    const cell = this.cellUnder(clientX, clientY)
    if (!cell || this.stroke || this.isDisposed) return

    const stroke: Stroke = {
      pointerId,
      kind: null,
      lastCell: cell,
      pendingCells: [cell],
      isEnded: false,
      release: this.simulation.hold(),
    }
    this.stroke = stroke

    this.simulation.world
      .readRegion({ ...cell, width: 1, height: 1 })
      .then(({ state }) => {
        stroke.kind = strokeKind(state[0] ?? 0, this.options.brush)
        if (!this.isDisposed) this.paint(stroke.pendingCells, stroke.kind)
      })
      .catch(() => {
        stroke.isEnded = true
      })
      .finally(() => {
        stroke.pendingCells = []
        this.releaseIfDone(stroke)
      })
  }

  movePointer(pointerId: number, clientX: number, clientY: number, isPressed: boolean) {
    const cell = this.cellUnder(clientX, clientY)
    this.setHoveredCell(cell)

    const stroke = this.stroke
    if (!stroke || stroke.pointerId !== pointerId) return
    if (!isPressed) {
      this.endStroke(pointerId)
      return
    }
    if (!cell) return

    const cells = cellsBetween(stroke.lastCell, cell)
    stroke.lastCell = cell
    if (stroke.kind) this.paint(cells, stroke.kind)
    else stroke.pendingCells.push(...cells)
  }

  endStroke(pointerId: number) {
    const stroke = this.stroke
    if (!stroke || stroke.pointerId !== pointerId) return

    stroke.isEnded = true
    this.stroke = null
    this.releaseIfDone(stroke)
  }

  clearHoveredCell() {
    this.setHoveredCell(null)
  }

  dispose() {
    this.isDisposed = true
    this.stroke?.release()
    this.stroke = null
    this.setHoveredCell(null)
  }

  private cellUnder(clientX: number, clientY: number): Cell | null {
    const { camera } = this
    if (!camera) return null

    const bounds = this.element.getBoundingClientRect()
    const x = clientX - bounds.left
    const y = clientY - bounds.top
    if (x < 0 || y < 0 || x >= bounds.width || y >= bounds.height) return null

    const cell = cellAt(camera, { x, y })

    return this.isInWorld(cell) ? cell : null
  }

  private isInWorld({ x, y }: Cell): boolean {
    const { width, height } = this.simulation.world

    return x >= 0 && y >= 0 && x < width && y < height
  }

  private paint(cells: readonly Cell[], kind: PaintKind) {
    const inWorld = cells.filter((cell) => this.isInWorld(cell))
    if (inWorld.length === 0) return

    const { world } = this.simulation
    const { radius } = this.options.brush
    const bounds = { width: world.width, height: world.height, edge: world.rule.edge }

    world.paint(strokeOps(inWorld, kind, radius))
    this.options.onPaint?.(brushCells(inWorld, radius, bounds), kind)
  }

  private releaseIfDone(stroke: Stroke) {
    if (stroke.isEnded && stroke.pendingCells.length === 0) stroke.release()
  }

  private setHoveredCell(cell: Cell | null) {
    if (cell?.x === this.hoveredCell?.x && cell?.y === this.hoveredCell?.y) return

    this.hoveredCell = cell
    this.options.onHoveredCellChange?.(cell)
  }
}
