import { BUBBLE_MARGIN_PX, placeBubble } from '@src/features/level/bubblePlacement.ts'
import { describe, expect, it } from 'vitest'

const VIEWPORT = { width: 1440, height: 900 }
const BUBBLE = { width: 400, height: 260 }
const BOARD = { x: 13, y: 13, width: 994, height: 874 }
const KERNEL = { x: 1021, y: 487, width: 406, height: 306 }

function overlaps(a: { x: number; y: number }, b: typeof BOARD): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + BUBBLE.width > b.x &&
    a.y < b.y + b.height &&
    a.y + BUBBLE.height > b.y
  )
}

describe('coach bubble', () => {
  it('sits beside a rail panel, inside the screen, pointing at it', () => {
    const placement = placeBubble([KERNEL], BUBBLE, VIEWPORT)

    expect(placement?.side).toBe('left')
    expect(placement && overlaps(placement, KERNEL)).toBe(false)
    expect(placement?.y).toBeGreaterThanOrEqual(BUBBLE_MARGIN_PX)
    expect((placement?.y ?? 0) + BUBBLE.height).toBeLessThanOrEqual(
      VIEWPORT.height - BUBBLE_MARGIN_PX,
    )
  })

  it('covers none of the framed targets when there is room', () => {
    const placement = placeBubble([KERNEL, BOARD], BUBBLE, VIEWPORT)

    expect(placement && overlaps(placement, KERNEL)).toBe(false)
    expect(placement && overlaps(placement, BOARD)).toBe(false)
  })
})
