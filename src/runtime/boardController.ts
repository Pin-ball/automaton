import type { Camera, PaintKind, Palette, RegionState, View, World } from '@src/engine/index.ts'
import { cellAt, coverCamera } from '@src/engine/index.ts'
import { reportUnlessWorldGone } from '@src/runtime/reportUnlessWorldGone.ts'
import type { Simulation } from '@src/runtime/simulation.ts'
import { stampOrigin, stampPieces } from '@src/runtime/stamp.ts'
import type { Brush, Cell, WorldBounds } from '@src/runtime/stroke.ts'
import { brushCells, cellsBetween, strokeKind, strokeOps } from '@src/runtime/stroke.ts'

type BoardWorld = Pick<
  World,
  'width' | 'height' | 'rule' | 'readRegion' | 'paint' | 'upload' | 'step' | 'dispose'
>

type BoardElement = {
  getBoundingClientRect(): Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>
}

export type BoardOptions = {
  brush: Brush
  stamp: RegionState | null
  palette: Palette
  showNeighborCounts: boolean
  showBrushOutline: boolean
  showTrails: boolean
  onHoveredCellChange?: (cell: Cell | null) => void
  onPaint?: (cells: readonly Cell[], kind: PaintKind) => void
}

type Stroke = {
  pointerId: number
  kind: PaintKind | null
  lastCell: Cell
  pendingCells: Cell[]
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
    const isStampChanged = options.stamp !== this.options.stamp
    if (options.brush.kind !== this.options.brush.kind || isStampChanged) this.stroke = null
    this.options = options
  }

  viewAt(pixelRatio: number): View | null {
    const bounds = this.element.getBoundingClientRect()
    if (bounds.width === 0 || bounds.height === 0) return null

    const rect = { x: bounds.left, y: bounds.top, width: bounds.width, height: bounds.height }
    const camera = coverCamera(this.simulation.world, rect, pixelRatio)
    const { brush, palette, showBrushOutline, showNeighborCounts, showTrails } = this.options
    const { hoveredCell } = this
    const { stamp } = this.options
    const brushCell = stamp ? null : hoveredCell
    this.camera = camera

    return {
      rect,
      camera,
      pixelRatio,
      palette,
      highlightedCell: showBrushOutline ? null : brushCell,
      brushOutline:
        showBrushOutline && brushCell
          ? { ...brushCell, radius: brush.radius, isErasing: brush.kind === 'erase' }
          : null,
      stamp: stamp && hoveredCell ? { ...stampOrigin(hoveredCell, stamp), cells: stamp } : null,
      neighborCounts: showNeighborCounts && camera.cellSize >= NEIGHBOR_COUNTS_MIN_CELL_PX,
      trails: showTrails,
    }
  }

  startStroke(pointerId: number, clientX: number, clientY: number) {
    const cell = this.cellUnder(clientX, clientY)
    if (!cell || this.stroke || this.isDisposed) return

    const { stamp } = this.options
    if (stamp) {
      this.place(stamp, cell)
      return
    }

    const stroke: Stroke = {
      pointerId,
      kind: null,
      lastCell: cell,
      pendingCells: [cell],
    }
    this.stroke = stroke

    this.simulation.world
      .readRegion({ ...cell, width: 1, height: 1 })
      .then(({ state }) => {
        stroke.kind = strokeKind(state[0] ?? 0, this.options.brush)
        if (!this.isDisposed) this.paint(stroke.pendingCells, stroke.kind)
      })
      .catch(reportUnlessWorldGone)
      .finally(() => {
        stroke.pendingCells = []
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
    if (this.stroke?.pointerId === pointerId) this.stroke = null
  }

  cancelStroke() {
    this.stroke = null
  }

  clearHoveredCell() {
    this.setHoveredCell(null)
  }

  dispose() {
    this.isDisposed = true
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

    world.paint(strokeOps(inWorld, kind, radius))
    this.options.onPaint?.(brushCells(inWorld, radius, this.worldBounds()), kind)
  }

  private place(stamp: RegionState, center: Cell) {
    const { world } = this.simulation
    const pieces = stampPieces(stamp, stampOrigin(center, stamp), this.worldBounds())

    for (const { rect, state } of pieces) {
      world.upload(rect, { state })
    }
  }

  private worldBounds(): WorldBounds {
    const { world } = this.simulation

    return { width: world.width, height: world.height, edge: world.rule.edge }
  }

  private setHoveredCell(cell: Cell | null) {
    if (cell?.x === this.hoveredCell?.x && cell?.y === this.hoveredCell?.y) return

    this.hoveredCell = cell
    this.options.onHoveredCellChange?.(cell)
  }
}
