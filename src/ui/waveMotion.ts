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
  colors: { page: string; tint: string }
}

const WAVE_MS = 900
const FADE_MS = 200
const FRONT_SHARE = 0.08
const FRONT_INSET_PX = 3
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

function waveFront(share: number): number {
  return share * (1 + 2 * FRONT_SHARE)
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

  const page = getComputedStyle(document.documentElement).getPropertyValue('--color-page')

  return { size, cells, cellPx, path, pathEnds, colors: { page, tint: wave.tint } }
}

function drawFront(canvas: HTMLCanvasElement, plan: WavePlan, from: number, to: number) {
  const context = canvas.getContext('2d')
  if (!context) return

  context.clearRect(0, 0, canvas.width, canvas.height)

  for (const { x, y } of plan.cells.slice(from, to)) {
    context.fillStyle = plan.colors.page
    context.fillRect(x, y, plan.cellPx, plan.cellPx)
    context.fillStyle = plan.colors.tint
    context.fillRect(
      x + FRONT_INSET_PX,
      y + FRONT_INSET_PX,
      plan.cellPx - 2 * FRONT_INSET_PX,
      plan.cellPx - 2 * FRONT_INSET_PX,
    )
  }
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
  const revealed = revealedCount(plan.cells, share)
  const frontEnd = countBelow(plan.cells, waveFront(share))
  const pathEnd = plan.pathEnds[revealed] ?? 0

  elements.content.style.clipPath =
    pathEnd > 0 ? `path("${plan.path.slice(0, pathEnd)}")` : HIDDEN_PATH
  drawFront(elements.canvas, plan, revealed, frontEnd)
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
