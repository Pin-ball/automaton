import { presets } from '@src/engine/index.ts'
import { paletteUniforms } from '@src/engine/render/palette.ts'
import { cellAt, coverCamera, deviceRect, stateKindOf } from '@src/engine/render/view.ts'
import { describe, expect, it } from 'vitest'
import { PALETTE } from './palette.ts'

describe('deviceRect', () => {
  it('converts a CSS rect to a bottom-up device area', () => {
    expect(deviceRect({ x: 10, y: 20, width: 30, height: 40 }, 2, 200, 200)).toEqual({
      x: 20,
      y: 80,
      width: 60,
      height: 80,
    })
  })

  it('clips a rect that leaves the surface', () => {
    expect(deviceRect({ x: -10, y: 90, width: 30, height: 40 }, 1, 100, 100)).toEqual({
      x: 0,
      y: 0,
      width: 20,
      height: 10,
    })
  })

  it('returns nothing for a rect outside the surface', () => {
    expect(deviceRect({ x: 120, y: 0, width: 30, height: 40 }, 1, 100, 100)).toBeNull()
  })
})

describe('coverCamera', () => {
  it('fills the rect with whole device pixels per cell, centred on the world', () => {
    const camera = coverCamera(
      { width: 24, height: 16 },
      { x: 0, y: 0, width: 500, height: 300 },
      2,
    )

    expect(camera.cellSize * 2).toBe(42)
    expect(24 * camera.cellSize).toBeGreaterThanOrEqual(500)
    expect(16 * camera.cellSize).toBeGreaterThanOrEqual(300)
    expect(camera.x + 500 / (2 * camera.cellSize)).toBeCloseTo(12)
    expect(camera.y + 300 / (2 * camera.cellSize)).toBeCloseTo(8)
  })

  it('keeps an exact fit despite float noise', () => {
    const camera = coverCamera({ width: 1, height: 1 }, { x: 0, y: 0, width: 50, height: 50 }, 1.1)

    expect(camera.cellSize * 1.1).toBeCloseTo(55)
  })
})

describe('cellAt', () => {
  it('finds the cells drawn at the corners and the center of a covered rect', () => {
    const world = { width: 24, height: 16 }
    const rect = { x: 0, y: 0, width: 500, height: 300 }
    const camera = coverCamera(world, rect, 2)

    expect(cellAt(camera, { x: 250, y: 150 })).toEqual({ x: 12, y: 8 })
    expect(cellAt(camera, { x: 0, y: 0 })).toEqual({ x: 0, y: 0 })
    expect(cellAt(camera, { x: 499.5, y: 299.5 })).toEqual({ x: 23, y: 15 })
  })
})

describe('stateKindOf', () => {
  it.each([
    [presets.conway, 'binary'],
    [{ ...presets.lenia, states: 9 }, 'discrete'],
    [presets.lenia, 'continuous'],
  ] as const)('shows %# as %s', (rule, stateKind) => {
    expect(stateKindOf(rule)).toBe(stateKind)
  })
})

describe('paletteUniforms', () => {
  it('converts colors to unit RGB and flattens the gradient', () => {
    const uniforms = paletteUniforms(PALETTE)

    expect(uniforms['uAlive']).toEqual([1, 0, 0])
    expect(uniforms['uGradient']).toHaveLength(15)
  })

  it('rejects a color that is not #rrggbb', () => {
    expect(() => paletteUniforms({ ...PALETTE, alive: 'red' })).toThrow(RangeError)
  })
})
