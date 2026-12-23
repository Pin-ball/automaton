import type { Rect, Rule, World } from '@src/engine/index.ts'
import type { RuleFamily } from '@src/game/ruleSettings.ts'
import { rangeNeighborTotal, ruleFamily, ruleSettings } from '@src/game/ruleSettings.ts'
import type { WorldSize } from '@src/game/worldSetup.ts'
import { worldSize } from '@src/game/worldSetup.ts'
import { gosperGun, lightweightSpaceship, pentadecathlon, pulsar } from '@src/patterns/conway.ts'
import type { Pattern } from '@src/patterns/pattern.ts'
import type { Start } from '@src/rules/start.ts'
import { startCells } from '@src/rules/start.ts'
import type { PreviewOptions } from '@src/runtime/runtime.ts'
import type { Brush } from '@src/runtime/stroke.ts'

export type LabLayout = { size: WorldSize; demoArea: Rect }

export type FreeSpan = { left: number; right: number }

export type LabTool = (typeof LAB_TOOLS)[number]

export type BrushSize = (typeof BRUSH_SIZES)[number]

export type FillAmount = (typeof FILL_AMOUNTS)[number]

type PatchStart = Extract<Start, { kind: 'patches' }>

type PreviewSize = Pick<PreviewOptions, 'width' | 'height' | 'steps'>

export type PreviewSetup = Omit<PreviewOptions, 'rule'>

type DemoPlacement = { pattern: Pattern; xShare: number; yShare: number }

export const LAB_SPEEDS = [1, 2, 4, 8, 12, 20, 30, 60] as const

export const LAB_START_SPEED = 12

export const LAB_TOOLS = ['brush', 'eraser', 'stamp'] as const

export const BRUSH_SIZES = ['small', 'medium', 'large'] as const

export const FILL_AMOUNTS = ['sparse', 'medium', 'dense'] as const

const BRUSH_RADII: Record<RuleFamily, Record<BrushSize, number>> = {
  cells: { small: 0.5, medium: 1.5, large: 3.5 },
  range: { small: 1.5, medium: 3.5, large: 7.5 },
  shades: { small: 1.5, medium: 3.5, large: 7.5 },
}

const FAMILY_FILLS: Record<RuleFamily, PatchStart> = {
  cells: { kind: 'patches', size: 10, coverage: 0.28, density: 0.35 },
  range: { kind: 'patches', size: 16, coverage: 0.65 },
  shades: { kind: 'patches', size: 26, coverage: 0.45 },
}

const MIN_RANGE_DENSITY = 0.5

const FILL_SCALES: Record<FillAmount, number> = { sparse: 0.35, medium: 1, dense: 2 }

const PREVIEW_AMOUNTS: Record<Exclude<RuleFamily, 'cells'>, FillAmount> = {
  range: 'medium',
  shades: 'dense',
}

const PREVIEW_SIZES: Record<RuleFamily, PreviewSize> = {
  cells: { width: 96, height: 42, steps: 40 },
  range: { width: 128, height: 56, steps: 24 },
  shades: { width: 128, height: 56, steps: 24 },
}

const CELLS_PREVIEW_START: Start = { kind: 'random', density: 0.5 }

const LAB_CELL_PX = 8

const LAB_DEMO: readonly DemoPlacement[] = [
  { pattern: gosperGun, xShare: 0.3, yShare: 0.2 },
  { pattern: pulsar, xShare: 0.2, yShare: 0.7 },
  { pattern: lightweightSpaceship, xShare: 0.55, yShare: 0.88 },
  { pattern: pentadecathlon, xShare: 0.8, yShare: 0.35 },
]

function demoRect({ pattern, xShare, yShare }: DemoPlacement, area: Rect): Rect {
  return {
    x: Math.round(area.x + xShare * area.width - pattern.width / 2),
    y: Math.round(area.y + yShare * area.height - pattern.height / 2),
    width: pattern.width,
    height: pattern.height,
  }
}

function fitsIn(rect: Rect, world: Pick<World, 'width' | 'height'>): boolean {
  return (
    rect.x >= 0 &&
    rect.y >= 0 &&
    rect.x + rect.width <= world.width &&
    rect.y + rect.height <= world.height
  )
}

function fillStart(rule: Rule, amount: FillAmount): PatchStart {
  const settings = ruleSettings(rule)
  const start = FAMILY_FILLS[settings.family]
  const coverage = start.coverage * FILL_SCALES[amount]
  if (settings.family !== 'range') return { ...start, coverage }

  const [min, max] = settings.survive
  const density = Math.max(MIN_RANGE_DENSITY, (min + max) / 2 / rangeNeighborTotal(settings.radius))

  return { ...start, coverage, density }
}

function filledState(rule: Rule, amount: FillAmount, width: number, height: number) {
  return startCells(fillStart(rule, amount), width, height)
}

function previewState(rule: Rule, width: number, height: number) {
  const family = ruleFamily(rule)
  if (family === 'cells') return startCells(CELLS_PREVIEW_START, width, height)

  return filledState(rule, PREVIEW_AMOUNTS[family], width, height)
}

export function labLayout(width: number, height: number, freeSpan: FreeSpan): LabLayout {
  const size = worldSize(Math.round(width / LAB_CELL_PX), width, height)
  const cellPx = width / size.width
  const x = Math.ceil(freeSpan.left / cellPx)
  const freeWidth = Math.floor(freeSpan.right / cellPx) - x

  return {
    size,
    demoArea: { x, y: 0, width: Math.max(1, freeWidth), height: size.height },
  }
}

export function setUpLab(world: Pick<World, 'width' | 'height' | 'clear' | 'upload'>, area: Rect) {
  world.clear()

  for (const placement of LAB_DEMO) {
    const rect = demoRect(placement, area)
    if (fitsIn(rect, world)) world.upload(rect, { state: placement.pattern.state })
  }
}

export function fillLab(
  world: Pick<World, 'width' | 'height' | 'rule' | 'clear'>,
  amount: FillAmount,
) {
  world.clear({ state: filledState(world.rule, amount, world.width, world.height) })
}

export function restoreLab(
  world: Pick<World, 'width' | 'height' | 'rule' | 'clear' | 'upload'>,
  area: Rect,
) {
  if (ruleFamily(world.rule) === 'cells') setUpLab(world, area)
  else fillLab(world, 'medium')
}

export function labBrush(tool: LabTool, size: BrushSize, family: RuleFamily): Brush {
  const paintKind = family === 'shades' ? 'add' : 'set'

  return {
    radius: BRUSH_RADII[family][size],
    kind: tool === 'eraser' ? 'erase' : paintKind,
    eraseAbove: Number.POSITIVE_INFINITY,
  }
}

export function nextBrushSize(size: BrushSize, step: 1 | -1): BrushSize {
  const index = BRUSH_SIZES.indexOf(size) + step

  return BRUSH_SIZES[Math.max(0, Math.min(BRUSH_SIZES.length - 1, index))] ?? size
}

export function previewSetup(rule: Rule): PreviewSetup {
  const size = PREVIEW_SIZES[ruleFamily(rule)]

  return { ...size, state: previewState(rule, size.width, size.height) }
}
