import type { Palette } from '@src/engine/render/palette.ts'
import { paletteUniforms } from '@src/engine/render/palette.ts'
import type { StateKind } from '@src/engine/shaders/defines.ts'
import { EDGE, STATE_KIND } from '@src/engine/shaders/defines.ts'
import type { Rule, TrailFade } from '@src/engine/types.ts'
import { z } from 'zod'

const coordinate = z.number().finite()

const FIT_TOLERANCE = 1e-6

export const viewSchema = z.object({
  rect: z.object({
    x: coordinate,
    y: coordinate,
    width: coordinate.positive(),
    height: coordinate.positive(),
  }),
  camera: z.object({ x: coordinate, y: coordinate, cellSize: coordinate.positive() }),
  pixelRatio: coordinate.positive().default(1),
  palette: z.custom<Palette>((value) => typeof value === 'object' && value !== null),
  highlightedCell: z.object({ x: z.number().int(), y: z.number().int() }).nullable().default(null),
  brushOutline: z
    .object({
      x: z.number().int(),
      y: z.number().int(),
      radius: coordinate.positive(),
      isErasing: z.boolean(),
    })
    .nullable()
    .default(null),
  stamp: z
    .object({
      x: z.number().int(),
      y: z.number().int(),
      cells: z
        .object({
          width: z.number().int().positive(),
          height: z.number().int().positive(),
          state: z.custom<Float32Array>((value) => value instanceof Float32Array),
        })
        .refine(({ width, height, state }) => state.length === width * height),
    })
    .nullable()
    .default(null),
  neighborCounts: z.boolean().default(false),
  trails: z.boolean().default(true),
})

export type View = z.input<typeof viewSchema>

type ParsedView = z.output<typeof viewSchema>

export type ViewRect = View['rect']

export type StampCells = NonNullable<ParsedView['stamp']>['cells']

export type Camera = View['camera']

export type DeviceRect = { x: number; y: number; width: number; height: number }

export function deviceRect(
  rect: ViewRect,
  pixelRatio: number,
  bufferWidth: number,
  bufferHeight: number,
): DeviceRect | null {
  const left = Math.max(0, Math.round(rect.x * pixelRatio))
  const top = Math.max(0, Math.round(rect.y * pixelRatio))
  const right = Math.min(bufferWidth, Math.round((rect.x + rect.width) * pixelRatio))
  const bottom = Math.min(bufferHeight, Math.round((rect.y + rect.height) * pixelRatio))
  if (right <= left || bottom <= top) return null
  return { x: left, y: bufferHeight - bottom, width: right - left, height: bottom - top }
}

export function coverCamera(
  world: { width: number; height: number },
  rect: ViewRect,
  pixelRatio = 1,
): Camera {
  const fit = Math.max(rect.width / world.width, rect.height / world.height)
  const cellSize = Math.ceil(fit * pixelRatio - FIT_TOLERANCE) / pixelRatio
  return {
    x: world.width / 2 - rect.width / (2 * cellSize),
    y: world.height / 2 - rect.height / (2 * cellSize),
    cellSize,
  }
}

export function cellAt(camera: Camera, point: { x: number; y: number }) {
  return {
    x: Math.floor(camera.x + point.x / camera.cellSize),
    y: Math.floor(camera.y + point.y / camera.cellSize),
  }
}

export function stateKindOf(rule: Rule): StateKind {
  if (rule.states === 2) return 'binary'
  return Number.isFinite(rule.states) ? 'discrete' : 'continuous'
}

function hasEightNeighbors(rule: Rule): boolean {
  return (
    stateKindOf(rule) === 'binary' &&
    rule.kernel.shape === 'square' &&
    rule.kernel.radius === 1 &&
    !rule.kernel.center
  )
}

export function renderUniforms(
  view: ParsedView,
  rule: Rule,
  trailFade: TrailFade,
  bufferHeight: number,
): Record<string, unknown> {
  const { rect, camera, pixelRatio, highlightedCell, brushOutline, stamp } = view
  const stateKind = stateKindOf(rule)
  return {
    uEdge: EDGE[rule.edge],
    uStateKind: STATE_KIND[stateKind],
    uLevels: stateKind === 'discrete' ? rule.states - 1 : 0,
    uTrailFirst: trailFade.first,
    uTopLeft: [rect.x * pixelRatio, bufferHeight - rect.y * pixelRatio],
    uPixelRatio: pixelRatio,
    uCamera: [camera.x, camera.y, camera.cellSize],
    uHighlightedCell: highlightedCell ? [highlightedCell.x, highlightedCell.y] : [-1, -1],
    uBrushOutline: brushOutline ? [brushOutline.x, brushOutline.y, brushOutline.radius] : [0, 0, 0],
    uBrushErasing: brushOutline?.isErasing ?? false,
    uStampRect: stamp ? [stamp.x, stamp.y, stamp.cells.width, stamp.cells.height] : [0, 0, 0, 0],
    uTrails: view.trails,
    uNeighborCounts: view.neighborCounts && hasEightNeighbors(rule),
    ...paletteUniforms(view.palette),
  }
}
