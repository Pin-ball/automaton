import { cellAt, coverCamera, deviceRect } from '@src/engine/render/view.ts'
import { describe, expect, it } from 'vitest'

describe('deviceRect', () => {
  it('clips a rect that leaves the surface', () => {
    expect(deviceRect({ x: -10, y: 90, width: 30, height: 40 }, 1, 100, 100)).toEqual({
      x: 0,
      y: 0,
      width: 20,
      height: 10,
    })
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
