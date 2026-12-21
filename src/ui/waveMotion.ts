import { repeatEveryFrame } from '@src/ui/repeatEveryFrame.ts'
import type { ScreenPoint, ScreenSize } from '@src/ui/screen.ts'
import type { WaveCell } from '@src/ui/waveGrid.ts'
import { waveGrid } from '@src/ui/waveGrid.ts'

export type Wave = { origin: ScreenPoint; tint: string }

export type WaveMotion = {
  moveTo: (
    isShown: boolean,
    wave: Wave | null,
    isMotionReduced: boolean,
    onSettled: (isShown: boolean) => void,
  ) => void
  stop: () => void
}

type WaveElements = { layer: HTMLElement; content: HTMLElement; canvas: HTMLCanvasElement }

type WavePlan = {
  size: ScreenSize
  cells: readonly WaveCell[]
  cellPx: number
  path: string
  pathEnds: readonly number[]
  colors: { page: string; light: string; tint: string }
}

type FrontPaths = { tinted: Path2D; lit: Path2D; shaded: Path2D }

const WAVE_MS = 2000
const FADE_MS = 200
const FRONT_SHARE = 0.16
const GROWING_SHARE = 0.45
const TINTED_SHARE = 0.75
const GROWTH_STEPS = 4
const LIGHT_ALPHA = 0.65
const SHADE_ALPHA = 0.55
const HIDDEN_PATH = 'path("M0 0")'

function countBelow(cells: readonly WaveCell[], delayShare: number): number {
  let low = 0
  let high = cells.length

  while (low < high) {
    const middle = (low + high) >> 1
    if ((cells[middle]?.delayShare ?? Number.POSITIVE_INFINITY) < delayShare) low = middle + 1
    else high = middle
  }

  return low
}

function easeInOut(share: number): number {
  return share < 0.5 ? 4 * share ** 3 : 1 - (-2 * share + 2) ** 3 / 2
}

function waveFront(share: number): number {
  return easeInOut(share) * (1 + FRONT_SHARE)
}

function nextShare(share: number, target: number, elapsedMs: number, durationMs: number): number {
  const step = elapsedMs / durationMs

  return target > share ? Math.min(target, share + step) : Math.max(target, share - step)
}

function fitWaveCanvas(canvas: HTMLCanvasElement, size: ScreenSize) {
  const pixelRatio = window.devicePixelRatio

  canvas.width = Math.ceil(size.width * pixelRatio)
  canvas.height = Math.ceil(size.height * pixelRatio)
  canvas.getContext('2d')?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
}

function wavePlan(elements: WaveElements, wave: Wave): WavePlan {
  const bounds = elements.layer.getBoundingClientRect()
  const size = { width: bounds.width, height: bounds.height }
  const origin = { x: wave.origin.x - bounds.left, y: wave.origin.y - bounds.top }
  const { cellPx, cells } = waveGrid(size, origin, Math.random)
  const pathEnds = [0]
  let path = ''

  for (const { x, y } of cells) {
    path += `M${x} ${y}h${cellPx}v${cellPx}h${-cellPx}z`
    pathEnds.push(path.length)
  }

  const rootStyle = getComputedStyle(document.documentElement)
  const page = rootStyle.getPropertyValue('--color-page')
  const light = rootStyle.getPropertyValue('--color-foreground')

  return { size, cells, cellPx, path, pathEnds, colors: { page, light, tint: wave.tint } }
}

function addFrontCell(paths: FrontPaths, cell: WaveCell, cellPx: number, frontShare: number) {
  if (frontShare >= GROWING_SHARE) {
    paths.tinted.rect(cell.x, cell.y, cellPx, cellPx)
    if (frontShare >= TINTED_SHARE) paths.shaded.rect(cell.x, cell.y, cellPx, cellPx)
    return
  }

  const steps = Math.max(1, Math.ceil((frontShare / GROWING_SHARE) * GROWTH_STEPS))
  const size = (steps * cellPx) / GROWTH_STEPS
  const offset = (cellPx - size) / 2

  paths.tinted.rect(cell.x + offset, cell.y + offset, size, size)
  paths.lit.rect(cell.x + offset, cell.y + offset, size, size)
}

function fillPath(context: CanvasRenderingContext2D, path: Path2D, color: string, alpha: number) {
  context.globalAlpha = alpha
  context.fillStyle = color
  context.fill(path)
}

function drawFront(
  canvas: HTMLCanvasElement,
  plan: WavePlan,
  front: number,
  from: number,
  to: number,
) {
  const context = canvas.getContext('2d')
  if (!context) return

  const paths: FrontPaths = { tinted: new Path2D(), lit: new Path2D(), shaded: new Path2D() }
  for (const cell of plan.cells.slice(from, to)) {
    addFrontCell(paths, cell, plan.cellPx, (front - cell.delayShare) / FRONT_SHARE)
  }

  context.clearRect(0, 0, canvas.width, canvas.height)
  fillPath(context, paths.tinted, plan.colors.tint, 1)
  fillPath(context, paths.lit, plan.colors.light, LIGHT_ALPHA)
  fillPath(context, paths.shaded, plan.colors.page, SHADE_ALPHA)
  context.globalAlpha = 1
}

function showAtRest(elements: WaveElements, isShown: boolean) {
  elements.content.style.clipPath = isShown ? '' : HIDDEN_PATH
  elements.content.style.opacity = ''
  elements.canvas.width = 0
  elements.canvas.height = 0
}

function showFaded(elements: WaveElements, share: number) {
  elements.content.style.clipPath = ''
  elements.content.style.opacity = String(share)
}

function showWave(elements: WaveElements, plan: WavePlan, share: number) {
  const front = waveFront(share)
  const revealed = revealedCount(plan.cells, share)
  const frontEnd = countBelow(plan.cells, front)
  const pathEnd = plan.pathEnds[revealed] ?? 0

  elements.content.style.clipPath =
    pathEnd > 0 ? `path("${plan.path.slice(0, pathEnd)}")` : HIDDEN_PATH
  drawFront(elements.canvas, plan, front, revealed, frontEnd)
}

export function revealedCount(cells: readonly WaveCell[], share: number): number {
  return countBelow(cells, waveFront(share) - FRONT_SHARE)
}

export function createWaveMotion(elements: WaveElements, isInitiallyShown: boolean): WaveMotion {
  let share = isInitiallyShown ? 1 : 0
  let target = share
  let plan: WavePlan | null = null
  let stopFrames: (() => void) | null = null

  showAtRest(elements, isInitiallyShown)

  function stop() {
    stopFrames?.()
    stopFrames = null
  }

  return {
    moveTo(isShown, wave, isMotionReduced, onSettled) {
      const nextTarget = isShown ? 1 : 0
      if (nextTarget === target) return

      if (stopFrames === null) {
        plan = wave && !isMotionReduced ? wavePlan(elements, wave) : null
        if (plan) fitWaveCanvas(elements.canvas, plan.size)
      }
      target = nextTarget

      let lastNow: number | null = null
      stop()

      stopFrames = repeatEveryFrame((now) => {
        const elapsed = lastNow === null ? 0 : now - lastNow
        lastNow = now
        share = nextShare(share, target, elapsed, plan ? WAVE_MS : FADE_MS)

        if (share === target) {
          stop()
          showAtRest(elements, target === 1)
          onSettled(target === 1)
        } else if (plan) {
          showWave(elements, plan, share)
        } else {
          showFaded(elements, share)
        }
      })
    },
    stop,
  }
}
