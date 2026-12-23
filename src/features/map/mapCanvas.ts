import {
  CHART_COLOR,
  ROUTE_COLORS,
  SHIP_COLORS,
  SKY_BANDS,
  STAR_COLORS,
  STREAK_COLOR,
} from '@src/features/map/mapColors.ts'
import type { MapIntro } from '@src/features/map/mapIntro.ts'
import {
  isPixelRevealed,
  isRevealed,
  revealLevel,
  revealShare,
  shipDropPx,
} from '@src/features/map/mapIntro.ts'
import { MAP_PIXEL_PX, snapToPixel } from '@src/features/map/mapLayout.ts'
import type { MapScene } from '@src/features/map/mapScene.ts'
import { seededRandom } from '@src/features/map/seededRandom.ts'
import { spriteTime } from '@src/features/map/spritePainters.ts'
import type { ScreenPoint, ScreenSize } from '@src/ui/screen.ts'

type MapFrame = {
  cameraX: number
  now: number
  isMotionReduced: boolean
  ship: ScreenPoint
  isShipBehindPlanets: boolean
  isShipUpsideDown: boolean
  intro: MapIntro | null
}

type Star = { x: number; y: number; layer: number; phase: number; color: string }

type Streak = { x: number; y: number; width: number; height: number; speed: number; alpha: number }

export const CANVAS_SCALE = 1 / MAP_PIXEL_PX

const SKY_SEED = 7
const STAR_COUNT = 110
const STREAK_COUNT = 22
const STAR_LAYER_SPEED_SHARES = [0.1, 0.2, 0.4]
const STAR_LAYER_ALPHAS = [0.3, 0.6]
const STAR_FIELD_SHARE = 1.4
const STREAK_FIELD_SHARE = 2
const CHART_STEP_PX = 160
const CHART_DOT_STEP_PX = 14
const CHART_DOT_ALPHA = 0.035
const CHART_CROSS_ALPHA = 0.11
const ROUTE_DOT_STEP_PX = 14
const BRANCH_DOT_STEP_PX = 10
const BRANCH_ALPHA = 0.6
const SHIP_ROWS = [
  '......C......',
  '.....CWC.....',
  '.....CWC.....',
  '....CBBBC....',
  '....CBABC....',
  '...CBBABBC...',
  '..CBBBABBBC..',
  '.CBBBBABBBBC.',
  'CCBBCAAACBBCC',
  'C..CC...CC..C',
  '.....E.E.....',
  '....E.E.E....',
]
const TWINKLE_OFFSETS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const

function skyObjects(): { stars: Star[]; streaks: Streak[] } {
  const random = seededRandom(SKY_SEED)
  const streaks = Array.from({ length: STREAK_COUNT }, () => ({
    x: random(),
    y: random(),
    width: 60 + Math.round((random() * 260) / 4) * 4,
    height: [2, 4, 6, 8, 12][Math.floor(random() * 5)] ?? 2,
    speed: 0.3 + random() * 0.4,
    alpha: 0.025 + random() * 0.035,
  }))
  const stars = Array.from({ length: STAR_COUNT }, () => {
    const depth = random()

    return {
      x: random(),
      y: random(),
      layer: depth < 0.06 ? 2 : depth < 0.3 ? 1 : 0,
      phase: random() * 6,
      color: STAR_COLORS[Math.floor(random() * STAR_COLORS.length)] ?? CHART_COLOR,
    }
  })

  return { stars, streaks }
}

const { stars: STARS, streaks: STREAKS } = skyObjects()

const revealMasks = new Map<string, HTMLCanvasElement>()
const revealedSprites = new Map<number, HTMLCanvasElement>()

function createCanvas(size: number): HTMLCanvasElement {
  return Object.assign(document.createElement('canvas'), { width: size, height: size })
}

function revealMask(size: number, level: number): HTMLCanvasElement {
  const key = `${size}:${level}`
  const cached = revealMasks.get(key)
  if (cached) return cached

  const mask = createCanvas(size)
  const image = new ImageData(size, size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (isPixelRevealed(x, y, size, level)) image.data[(y * size + x) * 4 + 3] = 255
    }
  }
  mask.getContext('2d')?.putImageData(image, 0, 0)
  revealMasks.set(key, mask)

  return mask
}

function revealedSpriteCanvas(size: number): HTMLCanvasElement {
  const cached = revealedSprites.get(size)
  if (cached) return cached

  const canvas = createCanvas(size)
  revealedSprites.set(size, canvas)

  return canvas
}

function revealedSprite(sprite: HTMLCanvasElement, level: number): HTMLCanvasElement {
  const canvas = revealedSpriteCanvas(sprite.width)
  const context = canvas.getContext('2d')
  if (!context) return sprite

  context.globalCompositeOperation = 'copy'
  context.drawImage(sprite, 0, 0)
  context.globalCompositeOperation = 'destination-in'
  context.drawImage(revealMask(sprite.width, level), 0, 0)
  context.globalCompositeOperation = 'source-over'

  return canvas
}

function fillPixels(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  context.fillRect(snapToPixel(x), snapToPixel(y), snapToPixel(width), snapToPixel(height))
}

function wrap(value: number, period: number): number {
  return ((value % period) + period) % period
}

function drawSky(context: CanvasRenderingContext2D, { width, height }: ScreenSize) {
  const bandHeight = height / SKY_BANDS.length

  SKY_BANDS.forEach((color, index) => {
    context.fillStyle = color
    fillPixels(context, 0, index * bandHeight, width, bandHeight + MAP_PIXEL_PX)
  })
}

function drawStreaks(
  context: CanvasRenderingContext2D,
  { width, height }: ScreenSize,
  cameraX: number,
) {
  const period = width * STREAK_FIELD_SHARE

  context.fillStyle = STREAK_COLOR
  for (const streak of STREAKS) {
    context.globalAlpha = streak.alpha
    fillPixels(
      context,
      Math.round(wrap(streak.x * period - cameraX * streak.speed, period) - streak.width),
      Math.round(streak.y * height),
      streak.width,
      streak.height,
    )
  }

  context.globalAlpha = 1
}

function drawChartGrid(
  context: CanvasRenderingContext2D,
  { width, height }: ScreenSize,
  cameraX: number,
) {
  const offset = wrap(-cameraX * 0.5, CHART_STEP_PX)

  context.fillStyle = CHART_COLOR
  context.globalAlpha = CHART_DOT_ALPHA
  for (let x = offset; x < width; x += CHART_STEP_PX) {
    for (let y = 4; y < height; y += CHART_DOT_STEP_PX) fillPixels(context, Math.round(x), y, 2, 2)
  }
  for (let y = CHART_STEP_PX / 2; y < height; y += CHART_STEP_PX) {
    for (let x = offset % CHART_DOT_STEP_PX; x < width; x += CHART_DOT_STEP_PX) {
      fillPixels(context, Math.round(x), Math.round(y), 2, 2)
    }
  }

  context.globalAlpha = CHART_CROSS_ALPHA
  for (let x = offset; x < width; x += CHART_STEP_PX) {
    for (let y = CHART_STEP_PX / 2; y < height; y += CHART_STEP_PX) {
      fillPixels(context, Math.round(x) - 4, Math.round(y), 10, 2)
      fillPixels(context, Math.round(x), Math.round(y) - 4, 2, 10)
    }
  }

  context.globalAlpha = 1
}

function drawStars(context: CanvasRenderingContext2D, viewport: ScreenSize, frame: MapFrame) {
  const period = viewport.width * STAR_FIELD_SHARE

  for (const star of STARS) {
    const speed = STAR_LAYER_SPEED_SHARES[star.layer] ?? 0
    const x = snapToPixel(
      wrap(star.x * period - frame.cameraX * speed, period) - viewport.width * 0.2,
    )
    const y = snapToPixel(star.y * viewport.height)
    const layerAlpha = STAR_LAYER_ALPHAS[star.layer]

    context.fillStyle = star.color
    context.globalAlpha = layerAlpha ?? 1
    fillPixels(context, x, y, MAP_PIXEL_PX, MAP_PIXEL_PX)
    if (layerAlpha !== undefined) continue

    const twinkle = frame.isMotionReduced
      ? 0.7
      : 0.55 + 0.45 * Math.sin(frame.now / 700 + star.phase)
    context.globalAlpha = twinkle * 0.6
    for (const [dx, dy] of TWINKLE_OFFSETS) {
      fillPixels(context, x + dx * MAP_PIXEL_PX, y + dy * MAP_PIXEL_PX, MAP_PIXEL_PX, MAP_PIXEL_PX)
    }
    if (twinkle <= 0.85) continue

    context.globalAlpha = (twinkle - 0.85) * 3
    for (const [dx, dy] of TWINKLE_OFFSETS) {
      fillPixels(
        context,
        x + 2 * dx * MAP_PIXEL_PX,
        y + 2 * dy * MAP_PIXEL_PX,
        MAP_PIXEL_PX,
        MAP_PIXEL_PX,
      )
    }
  }

  context.globalAlpha = 1
}

function drawDots(
  context: CanvasRenderingContext2D,
  from: ScreenPoint,
  to: ScreenPoint,
  step: number,
  size: number,
  margins: { start: number; end: number },
  frame: MapFrame,
) {
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  const count = Math.floor(length / step)

  for (let index = 0; index < count; index++) {
    const distance = index * step
    if (distance < margins.start || distance > length - margins.end) continue

    const share = distance / length
    const x = from.x + (to.x - from.x) * share
    if (!isRevealed(frame.intro, x, frame.now)) continue

    fillPixels(
      context,
      Math.round(x) - size / 2,
      Math.round(from.y + (to.y - from.y) * share) - size / 2,
      size,
      size,
    )
  }
}

function drawRoutes(
  context: CanvasRenderingContext2D,
  { slotSpots, routes }: MapScene,
  frame: MapFrame,
) {
  const margins = { start: 2 * ROUTE_DOT_STEP_PX, end: 2 * ROUTE_DOT_STEP_PX }

  routes.forEach((route, index) => {
    const from = slotSpots[index]
    const to = slotSpots[index + 1]
    if (!from || !to) return

    context.fillStyle = ROUTE_COLORS[route]
    drawDots(context, from, to, ROUTE_DOT_STEP_PX, 4, margins, frame)
  })
}

function drawBranches(context: CanvasRenderingContext2D, { branches }: MapScene, frame: MapFrame) {
  for (const { from, to, color } of branches) {
    context.fillStyle = color ?? ROUTE_COLORS.locked
    context.globalAlpha = color ? BRANCH_ALPHA : 1
    const margins = { start: from.radius, end: to.radius }
    drawDots(context, from, to, BRANCH_DOT_STEP_PX, 2, margins, frame)
  }

  context.globalAlpha = 1
}

function spriteImages(
  sprite: HTMLCanvasElement,
  ring: HTMLCanvasElement | null,
  revealedShare: number,
): HTMLCanvasElement[] {
  if (revealedShare < 1) return [revealedSprite(sprite, revealLevel(revealedShare))]

  return ring ? [sprite, ring] : [sprite]
}

function drawSprites(context: CanvasRenderingContext2D, { sprites }: MapScene, frame: MapFrame) {
  const spriteNow = spriteTime(frame.now, frame.isMotionReduced)

  for (const { spot, spriteAt, ring } of sprites) {
    const share = revealShare(frame.intro, spot.x, frame.now)
    if (share === 0) continue

    for (const image of spriteImages(spriteAt(spriteNow), ring, share)) {
      const size = image.width * MAP_PIXEL_PX
      const left = snapToPixel(spot.x - size / 2)
      const top = snapToPixel(spot.y - size / 2)

      context.drawImage(image, left, top, size, size)
    }
  }
}

function drawShip(context: CanvasRenderingContext2D, frame: MapFrame) {
  const { ship } = frame
  const dropPx = shipDropPx(frame.intro, ship.x, frame.now)
  if (dropPx === null) return

  const bob = frame.isMotionReduced ? 0 : Math.round(Math.sin(frame.now / 300)) * MAP_PIXEL_PX
  const top = ship.y + bob - snapToPixel(dropPx)

  const rows = frame.isShipUpsideDown ? SHIP_ROWS.toReversed() : SHIP_ROWS

  rows.forEach((row, y) => {
    const halfWidth = Math.floor(row.length / 2)

    ;[...row].forEach((key, x) => {
      const color = SHIP_COLORS[key]
      if (!color) return

      context.fillStyle = color
      fillPixels(
        context,
        ship.x + (x - halfWidth) * MAP_PIXEL_PX,
        top + y * MAP_PIXEL_PX,
        MAP_PIXEL_PX,
        MAP_PIXEL_PX,
      )
    })
  })
}

function prepareContext(context: CanvasRenderingContext2D) {
  context.setTransform(CANVAS_SCALE, 0, 0, CANVAS_SCALE, 0, 0)
  context.imageSmoothingEnabled = false
}

export function drawMap(context: CanvasRenderingContext2D, scene: MapScene, frame: MapFrame) {
  prepareContext(context)
  drawSky(context, scene.viewport)
  drawStreaks(context, scene.viewport, frame.cameraX)
  drawChartGrid(context, scene.viewport, frame.cameraX)
  drawStars(context, scene.viewport, frame)

  context.translate(-snapToPixel(frame.cameraX), 0)
  drawRoutes(context, scene, frame)
  drawBranches(context, scene, frame)
  if (frame.isShipBehindPlanets) drawShip(context, frame)
  drawSprites(context, scene, frame)
}

export function drawShipAboveMap(context: CanvasRenderingContext2D, frame: MapFrame) {
  context.resetTransform()
  context.clearRect(0, 0, context.canvas.width, context.canvas.height)
  if (frame.isShipBehindPlanets) return

  prepareContext(context)
  context.translate(-snapToPixel(frame.cameraX), 0)
  drawShip(context, frame)
}
