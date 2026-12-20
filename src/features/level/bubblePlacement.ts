export type ScreenRect = { x: number; y: number; width: number; height: number }

export type ScreenSize = { width: number; height: number }

export type BubbleSide = 'left' | 'right' | 'above' | 'below'

export type BubblePlacement = { x: number; y: number; side: BubbleSide; arrowOffset: number }

const GAP_PX = 18
const MARGIN_PX = 12
const ARROW_MARGIN_PX = 24
const DISPLACEMENT_COST = 400

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function overlapArea(a: ScreenRect, b: ScreenRect): number {
  const width = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)
  const height = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)

  return Math.max(0, width) * Math.max(0, height)
}

function idealPosition(
  side: BubbleSide,
  target: ScreenRect,
  bubble: ScreenSize,
): { x: number; y: number } {
  const centerX = target.x + (target.width - bubble.width) / 2
  const centerY = target.y + (target.height - bubble.height) / 2

  switch (side) {
    case 'left':
      return { x: target.x - GAP_PX - bubble.width, y: centerY }
    case 'right':
      return { x: target.x + target.width + GAP_PX, y: centerY }
    case 'above':
      return { x: centerX, y: target.y - GAP_PX - bubble.height }
    case 'below':
      return { x: centerX, y: target.y + target.height + GAP_PX }
  }
}

function arrowOffset(side: BubbleSide, target: ScreenRect, bubble: ScreenRect): number {
  const isVertical = side === 'left' || side === 'right'
  const targetCenter = isVertical ? target.y + target.height / 2 : target.x + target.width / 2
  const bubbleStart = isVertical ? bubble.y : bubble.x
  const bubbleLength = isVertical ? bubble.height : bubble.width

  return clamp(targetCenter - bubbleStart, ARROW_MARGIN_PX, bubbleLength - ARROW_MARGIN_PX)
}

export function placeBubble(
  targets: readonly ScreenRect[],
  bubble: ScreenSize,
  viewport: ScreenSize,
): BubblePlacement | null {
  const [primary] = targets
  if (!primary) return null

  const sides: readonly BubbleSide[] = ['left', 'right', 'above', 'below']
  const candidates = sides.map((side) => {
    const ideal = idealPosition(side, primary, bubble)
    const x = clamp(ideal.x, MARGIN_PX, viewport.width - bubble.width - MARGIN_PX)
    const y = clamp(ideal.y, MARGIN_PX, viewport.height - bubble.height - MARGIN_PX)
    const box = { x, y, ...bubble }
    const covered = targets.reduce((sum, target) => sum + overlapArea(box, target), 0)
    const displacement = Math.abs(x - ideal.x) + Math.abs(y - ideal.y)

    return { box, side, cost: covered + displacement * DISPLACEMENT_COST }
  })
  const best = candidates.reduce((chosen, candidate) =>
    candidate.cost < chosen.cost ? candidate : chosen,
  )

  return {
    x: Math.round(best.box.x),
    y: Math.round(best.box.y),
    side: best.side,
    arrowOffset: Math.round(arrowOffset(best.side, primary, best.box)),
  }
}
