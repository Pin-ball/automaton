import type { LabColors } from '@src/features/map/mapColors.ts'
import { EMPTY_PLANET_COLORS } from '@src/features/map/mapColors.ts'
import { MAP_PIXEL_PX } from '@src/features/map/mapLayout.ts'

export type SpriteAt = (now: number) => HTMLCanvasElement

const OUTLINE_DEPTH_PIXELS = 2
const RING_DEPTH_PIXELS = 2
const RING_GAP_PX = 8
const RING_DASH_PX = 12
const STATION_GRID = 30

export function spriteTime(now: number, isMotionReduced: boolean): number {
  return isMotionReduced ? 0 : now
}

export function spriteSide(radius: number): number {
  return Math.max(4, 2 * Math.round(radius / MAP_PIXEL_PX))
}

export function createSprite(side: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const sprite = document.createElement('canvas')
  sprite.width = side
  sprite.height = side

  const context = sprite.getContext('2d')
  if (!context) throw new Error('2D canvas unavailable')

  return [sprite, context]
}

export function paintDisc(
  side: number,
  paint: (x: number, y: number, dx: number, dy: number, distance: number) => void,
) {
  const half = side / 2

  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const dx = (x + 0.5 - half) / half
      const dy = (y + 0.5 - half) / half
      const distance = Math.hypot(dx, dy)
      if (distance <= 1) paint(x, y, dx, dy, distance)
    }
  }
}

export function paintEmptyPlanet(radius: number, outline: 'solid' | 'dashed'): HTMLCanvasElement {
  const side = spriteSide(radius)
  const [sprite, context] = createSprite(side)
  const outlineDepth = (2 * OUTLINE_DEPTH_PIXELS) / side
  const outlineColor =
    outline === 'solid' ? EMPTY_PLANET_COLORS.solidOutline : EMPTY_PLANET_COLORS.dashedOutline
  const dashCount = 2 * Math.round((Math.PI * radius) / RING_DASH_PX)

  paintDisc(side, (x, y, dx, dy, distance) => {
    const dash = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * dashCount)
    const isOutline = distance > 1 - outlineDepth && (outline === 'solid' || dash % 2 === 0)

    context.fillStyle = isOutline ? outlineColor : EMPTY_PLANET_COLORS.surface
    context.fillRect(x, y, 1, 1)
  })

  return sprite
}

export function paintRing(radius: number, color: string): HTMLCanvasElement {
  const ringRadius = radius + RING_GAP_PX
  const side = spriteSide(ringRadius)
  const [sprite, context] = createSprite(side)
  const ringDepth = (2 * RING_DEPTH_PIXELS) / side
  const dashCount = 2 * Math.round((Math.PI * ringRadius) / RING_DASH_PX)

  context.fillStyle = color
  paintDisc(side, (x, y, dx, dy, distance) => {
    const dash = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * dashCount)
    if (distance > 1 - ringDepth && dash % 2 === 0) context.fillRect(x, y, 1, 1)
  })

  return sprite
}

export function paintLabStation(radius: number, colors: LabColors): HTMLCanvasElement {
  const side = spriteSide(radius)
  const [sprite, context] = createSprite(side)
  const unit = side / STATION_GRID
  const at = (value: number) => Math.round(value * unit)
  const fill = (x: number, y: number, width: number, height: number, color: string) => {
    context.fillStyle = color
    context.fillRect(
      at(x),
      at(y),
      Math.max(1, at(x + width) - at(x)),
      Math.max(1, at(y + height) - at(y)),
    )
  }
  const paintSolarArray = (x: number, y: number, width: number, height: number) => {
    fill(x, y, width, height, colors.panelLine)
    for (let row = y; row < y + height - 1; row += 2) {
      for (let column = x; column < x + width - 1; column += 2) {
        fill(column + 0.5, row + 0.5, 1, 1, colors.panel)
      }
    }
  }

  for (const wingX of [1, 5, 22, 26]) {
    paintSolarArray(wingX, 3, 3, 10)
    paintSolarArray(wingX, 17, 3, 10)
    fill(wingX + 1, 13, 1, 1, colors.hullShade)
    fill(wingX + 1, 16, 1, 1, colors.hullShade)
  }

  fill(10, 17, 2, 4, colors.hull)
  fill(18, 17, 2, 4, colors.hull)

  fill(13, 6, 4, 20, colors.hull)
  fill(16, 6, 1, 20, colors.hullShade)
  fill(13, 19, 4, 1, colors.accent)
  fill(13, 23, 4, 1, colors.accent)
  fill(10, 7, 10, 3, colors.hull)
  fill(10, 9, 10, 1, colors.hullShade)
  fill(10, 7, 1, 3, colors.accent)
  fill(19, 7, 1, 3, colors.accent)

  fill(1, 14, 28, 1, colors.hull)
  fill(1, 15, 28, 1, colors.hullShade)

  fill(14, 4, 2, 2, colors.light)

  return sprite
}
