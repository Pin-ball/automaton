import { EMPTY_PLANET_COLORS } from '@src/features/map/mapColors.ts'
import { MAP_PIXEL_PX } from '@src/features/map/mapLayout.ts'

export type SpriteAt = (now: number) => HTMLCanvasElement

const OUTLINE_DEPTH_PIXELS = 2
const RING_DEPTH_PIXELS = 2
const RING_GAP_PX = 8
const RING_DASH_PX = 12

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
