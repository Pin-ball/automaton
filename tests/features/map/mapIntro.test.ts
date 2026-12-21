import type { MapIntro } from '@src/features/map/mapIntro.ts'
import {
  isIntroOver,
  isPixelRevealed,
  revealLevel,
  revealShare,
  shipDropPx,
} from '@src/features/map/mapIntro.ts'
import { describe, expect, it } from 'vitest'

const INTRO: MapIntro = { cameraX: 0, viewportWidth: 1000, startedAtMs: 0 }
const SPRITE_SIZE = 16

describe('map intro', () => {
  it('reveals planets on the left before those on the right', () => {
    expect(revealShare(INTRO, 100, 400)).toBeGreaterThan(revealShare(INTRO, 800, 400))
  })

  it('hides the ship until its planet is revealed, then docks it', () => {
    expect(shipDropPx(INTRO, 100, 100)).toBeNull()
    expect(shipDropPx(INTRO, 100, 2000)).toBe(0)
  })

  it('ends with every planet revealed', () => {
    expect(isIntroOver(INTRO, 2000)).toBe(true)
    expect(revealShare(INTRO, 1000, 2000)).toBe(1)
  })

  it('shows no pixel at the first level and every pixel at the last', () => {
    const pixels = Array.from(
      { length: SPRITE_SIZE * SPRITE_SIZE },
      (_, index) => [index % SPRITE_SIZE, Math.floor(index / SPRITE_SIZE)] as const,
    )
    const isShown = ([x, y]: readonly [number, number], share: number) =>
      isPixelRevealed(x, y, SPRITE_SIZE, revealLevel(share))

    expect(pixels.some((pixel) => isShown(pixel, 0))).toBe(false)
    expect(pixels.every((pixel) => isShown(pixel, 1))).toBe(true)
  })
})
