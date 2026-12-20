import { placeBubble } from '@src/features/level/bubblePlacement.ts'
import { coachKeyAction } from '@src/features/level/coachKeyAction.ts'
import { describe, expect, it } from 'vitest'

function key(name: string) {
  return { key: name, repeat: false, altKey: false, ctrlKey: false, metaKey: false }
}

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
    expect(placement?.y).toBeGreaterThanOrEqual(12)
    expect((placement?.y ?? 0) + BUBBLE.height).toBeLessThanOrEqual(VIEWPORT.height - 12)
  })

  it('covers none of the framed targets when there is room', () => {
    const placement = placeBubble([KERNEL, BOARD], BUBBLE, VIEWPORT)

    expect(placement && overlaps(placement, KERNEL)).toBe(false)
    expect(placement && overlaps(placement, BOARD)).toBe(false)
  })
})

describe('coach keys', () => {
  it('lets the game keys through only on a line that hands over the controls', () => {
    expect(coachKeyAction(key('Enter'), [])).toBe('advance')
    expect(coachKeyAction(key(' '), [])).toBe('block')
    expect(coachKeyAction(key('ArrowRight'), ['board'])).toBe('block')
    expect(coachKeyAction(key(' '), ['controls', 'board'])).toBe('handOver')
    expect(coachKeyAction(key('Escape'), [])).toBe('ignore')
  })

  it('swallows a held Enter instead of running through every line', () => {
    expect(coachKeyAction({ ...key('Enter'), repeat: true }, [])).toBe('consume')
  })
})
