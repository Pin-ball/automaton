import type { PlanetColors } from '@src/features/map/mapColors.ts'
import { EMPTY_PLANET_COLORS, LIGHT_COLOR, SHADOW_COLOR } from '@src/features/map/mapColors.ts'
import { MAP_PIXEL_PX } from '@src/features/map/mapLayout.ts'
import { seededRandom } from '@src/features/map/seededRandom.ts'

type Noise = (x: number, y: number) => number

const LIFE_CLUSTER_PIXELS = 7
const LIFE_CLUSTER_THRESHOLD = 0.52
const LIFE_STRAY_SHARE = 0.008
const SHADE_CELL_PIXELS = 9
const LIGHT_OFFSET_SHARE = -0.3
const LIGHT_REACH_SHARE = 1.08
const SHADOW_MIX_SHARE = 0.62
const RIM_MIX_SHARE = 0.8
const RIM_DEPTH_PIXELS = 2
const OUTLINE_DEPTH_PIXELS = 2
const RING_DEPTH_PIXELS = 2
const RING_GAP_PX = 8
const RING_DASH_PX = 12

function mixColors(from: string, to: string, share: number): string {
  const channel = (hex: string, index: number) =>
    Number.parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16)
  const mixed = [0, 1, 2].map((index) =>
    Math.round(channel(from, index) * (1 - share) + channel(to, index) * share),
  )

  return `rgb(${mixed.join(' ')})`
}

function spriteSide(radius: number): number {
  return Math.max(4, 2 * Math.round(radius / MAP_PIXEL_PX))
}

function createSprite(count: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const sprite = document.createElement('canvas')
  sprite.width = count
  sprite.height = count

  const context = sprite.getContext('2d')
  if (!context) throw new Error('2D canvas unavailable')

  return [sprite, context]
}

function valueNoise(random: () => number, count: number, gridSize: number): Noise {
  const size = Math.ceil(count / gridSize) + 2
  const grid = Array.from({ length: size * size }, random)
  const at = (x: number, y: number) => grid[y * size + x] ?? 0

  return (x, y) => {
    const gx = x / gridSize
    const gy = y / gridSize
    const left = Math.floor(gx)
    const top = Math.floor(gy)
    const fx = gx - left
    const fy = gy - top
    const upper = at(left, top) * (1 - fx) + at(left + 1, top) * fx
    const lower = at(left, top + 1) * (1 - fx) + at(left + 1, top + 1) * fx

    return upper * (1 - fy) + lower * fy
  }
}

function clusteredLifeCells(random: () => number, count: number): Set<string> {
  const clusterNoise = valueNoise(random, count, LIFE_CLUSTER_PIXELS)
  const cells = new Set<string>()

  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      const isInCluster = clusterNoise(x, y) > LIFE_CLUSTER_THRESHOLD
      if (isInCluster || random() < LIFE_STRAY_SHARE) cells.add(`${x}:${y}`)
    }
  }

  return cells
}

function surfaceColor(
  colors: PlanetColors,
  x: number,
  y: number,
  lifeCells: ReadonlySet<string>,
  shadeNoise: Noise,
): string {
  const [single] = colors.life
  if (colors.life.length === 1 && single) {
    return lifeCells.has(`${x}:${y}`) ? single : colors.surface
  }

  const level = Math.floor(shadeNoise(x, y) * (colors.life.length + 1)) - 1

  return colors.life[level] ?? colors.surface
}

function paintDisc(
  count: number,
  paint: (x: number, y: number, dx: number, dy: number, distance: number) => void,
) {
  const half = count / 2

  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      const dx = (x + 0.5 - half) / half
      const dy = (y + 0.5 - half) / half
      const distance = Math.hypot(dx, dy)
      if (distance <= 1) paint(x, y, dx, dy, distance)
    }
  }
}

export function paintPlanet(colors: PlanetColors, seed: number, radius: number): HTMLCanvasElement {
  const count = spriteSide(radius)
  const [sprite, context] = createSprite(count)
  const random = seededRandom(seed)
  const shadeNoise = valueNoise(random, count, SHADE_CELL_PIXELS)
  const lifeCells = clusteredLifeCells(random, count)
  const rimDepth = (2 * RIM_DEPTH_PIXELS) / count

  paintDisc(count, (x, y, dx, dy, distance) => {
    let color = surfaceColor(colors, x, y, lifeCells, shadeNoise)
    if (Math.hypot(dx - LIGHT_OFFSET_SHARE, dy - LIGHT_OFFSET_SHARE) > LIGHT_REACH_SHARE) {
      color = mixColors(color, SHADOW_COLOR, SHADOW_MIX_SHARE)
    } else if (distance > 1 - rimDepth && dx + dy < 0) {
      color = mixColors(color, LIGHT_COLOR, RIM_MIX_SHARE)
    }

    context.fillStyle = color
    context.fillRect(x, y, 1, 1)
  })

  return sprite
}

export function paintEmptyPlanet(radius: number, outline: 'solid' | 'dashed'): HTMLCanvasElement {
  const count = spriteSide(radius)
  const [sprite, context] = createSprite(count)
  const outlineDepth = (2 * OUTLINE_DEPTH_PIXELS) / count
  const outlineColor =
    outline === 'solid' ? EMPTY_PLANET_COLORS.solidOutline : EMPTY_PLANET_COLORS.dashedOutline
  const dashCount = 2 * Math.round((Math.PI * radius) / RING_DASH_PX)

  paintDisc(count, (x, y, dx, dy, distance) => {
    const dash = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * dashCount)
    const isOutline = distance > 1 - outlineDepth && (outline === 'solid' || dash % 2 === 0)

    context.fillStyle = isOutline ? outlineColor : EMPTY_PLANET_COLORS.surface
    context.fillRect(x, y, 1, 1)
  })

  return sprite
}

export function paintRing(radius: number, color: string): HTMLCanvasElement {
  const ringRadius = radius + RING_GAP_PX
  const count = spriteSide(ringRadius)
  const [sprite, context] = createSprite(count)
  const ringDepth = (2 * RING_DEPTH_PIXELS) / count
  const dashCount = 2 * Math.round((Math.PI * ringRadius) / RING_DASH_PX)

  context.fillStyle = color
  paintDisc(count, (x, y, dx, dy, distance) => {
    const dash = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * dashCount)
    if (distance > 1 - ringDepth && dash % 2 === 0) context.fillRect(x, y, 1, 1)
  })

  return sprite
}
