import type { Engine, Rule, View, World } from '@src/engine/index.ts'
import { createEngine, presets } from '@src/engine/index.ts'
import { blinker } from '@src/patterns/conway.ts'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { place } from './helpers.ts'
import { PALETTE } from './palette.ts'

type PixelRgb = [red: number, green: number, blue: number]

const SIZE = 100
const RED: PixelRgb = [255, 0, 0]
const BACKGROUND: PixelRgb = [0, 0, 16]
const GRID: PixelRgb = [0, 0, 32]
const OUTSIDE: PixelRgb = [0, 255, 0]
const HIGHLIGHT: PixelRgb = [0, 255, 255]
const BORN: PixelRgb = [255, 255, 0]
const ALIVE_DIGIT: PixelRgb = [16, 0, 0]
const OTHER_DIGIT: PixelRgb = [255, 0, 255]

let canvas: HTMLCanvasElement
let engine: Engine
let gl: WebGL2RenderingContext

beforeEach(() => {
  canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  engine = createEngine(canvas)
  const context = canvas.getContext('webgl2')
  if (!context) throw new Error('No WebGL 2 context')
  gl = context
})

afterEach(() => {
  engine.dispose()
})

function createWorld(rule: Rule = presets.conway): World {
  return engine.createWorld({ width: 10, height: 10, rule })
}

function view(overrides: Partial<View> = {}): View {
  return {
    rect: { x: 0, y: 0, width: SIZE, height: SIZE },
    camera: { x: 0, y: 0, cellSize: 10 },
    palette: PALETTE,
    ...overrides,
  }
}

function pixel(x: number, y: number): PixelRgb {
  const out = new Uint8Array(4)
  gl.readPixels(x, canvas.height - 1 - y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, out)
  return [out[0] ?? 0, out[1] ?? 0, out[2] ?? 0]
}

function setCells(world: World, cells: readonly [x: number, y: number][]) {
  for (const [x, y] of cells) {
    world.upload({ x, y, width: 1, height: 1 }, { state: new Float32Array([1]) })
  }
}

function cellColors(cellX: number, cellY: number): string[] {
  const colors = new Set<string>()
  for (let y = cellY * 10; y < cellY * 10 + 10; y++) {
    for (let x = cellX * 10; x < cellX * 10 + 10; x++) colors.add(pixel(x, y).join(','))
  }
  return [...colors].sort()
}

describe('binary rules', () => {
  it('draws live cells, empty cells and the grid', () => {
    const world = createWorld()
    place(world, 3, 5, blinker)

    world.render(view())

    expect(pixel(45, 55)).toEqual(RED)
    expect(pixel(5, 5)).toEqual(BACKGROUND)
    expect(pixel(10, 5)).toEqual(GRID)
  })

  it('fills the part of the view beyond the world with the outside color', () => {
    createWorld().render(view({ camera: { x: -2, y: 0, cellSize: 10 } }))

    expect(pixel(5, 50)).toEqual(OUTSIDE)
    expect(pixel(25, 55)).toEqual(BACKGROUND)
  })

  it('outlines the highlighted cell inside its gap', () => {
    createWorld().render(view({ highlightedCell: { x: 0, y: 0 } }))

    expect(pixel(2, 5)).toEqual(HIGHLIGHT)
    expect(pixel(5, 5)).toEqual(BACKGROUND)
  })

  it('writes neighbor counts, the birth count apart', () => {
    const world = createWorld()
    place(world, 3, 5, blinker)

    world.render(view({ neighborCounts: true }))

    expect(cellColors(4, 4)).toContain(BORN.join(','))
    expect(cellColors(4, 5)).toContain(ALIVE_DIGIT.join(','))
    expect(cellColors(3, 4)).toContain(OTHER_DIGIT.join(','))
    expect(cellColors(4, 1)).toEqual([BACKGROUND.join(','), GRID.join(',')].sort())
  })

  it.each([
    ['wrap', BORN],
    ['bounded', OTHER_DIGIT],
  ] as const)('counts neighbors across the edge as a %s', (edge, expected) => {
    const world = createWorld({ ...presets.conway, edge })
    setCells(world, [
      [8, 5],
      [9, 5],
      [0, 5],
    ])

    world.render(view({ neighborCounts: true }))

    expect(cellColors(9, 4)).toContain(expected.join(','))
  })

  it('writes no neighbor counts for a rule that does not count 8 neighbors', () => {
    const world = createWorld(presets.bosco)
    place(world, 3, 5, blinker)

    world.render(view({ neighborCounts: true }))

    expect(cellColors(4, 4)).toEqual([BACKGROUND.join(','), GRID.join(',')].sort())
  })

  it('fades the cells that just died with the trail color', () => {
    const world = createWorld()
    place(world, 3, 5, blinker)
    world.step()

    world.render(view())

    const [red, green, blue] = pixel(35, 55)
    expect([red, green]).toEqual([0, 0])
    expect(blue).toBeCloseTo(112, -1)
  })
})

describe('discrete and continuous rules', () => {
  it('maps a continuous world through the gradient, smoothed between cells', () => {
    const world = createWorld(presets.lenia)
    setCells(world, [[4, 4]])

    world.render(view())

    expect(pixel(5, 5)).toEqual([0, 0, 0])
    expect(pixel(45, 45)[0]).toBeGreaterThan(200)
    expect(pixel(41, 45)[0]).toBeLessThan(pixel(45, 45)[0])
  })

  it('draws each level of a discrete world as one flat color', () => {
    const world = createWorld({ ...presets.lenia, states: 9 })
    world.upload({ x: 4, y: 4, width: 1, height: 1 }, { state: new Float32Array([0.45]) })

    world.render(view())

    const [red, green, blue] = pixel(45, 45)
    expect(red).toBeCloseTo(82, -1)
    expect(green).toBe(red)
    expect(blue).toBe(red)
    expect(pixel(42, 42)).toEqual(pixel(47, 47))
  })
})

describe('views', () => {
  it('skips a view outside the surface', () => {
    engine.fill(PALETTE.outside)

    const drawn = createWorld().render(view({ rect: { x: 200, y: 0, width: 50, height: 50 } }))

    expect(drawn).toBe(false)
    expect(pixel(5, 5)).toEqual(OUTSIDE)
  })

  it('places an offset rect at a device pixel ratio of 2', () => {
    canvas.width = 200
    canvas.height = 200
    engine.fill(PALETTE.outside)
    const world = createWorld()
    setCells(world, [[0, 0]])

    world.render(view({ rect: { x: 20, y: 30, width: 40, height: 40 }, pixelRatio: 2 }))

    expect(pixel(50, 70)).toEqual(RED)
    expect(pixel(39, 70)).toEqual(OUTSIDE)
    expect(pixel(50, 59)).toEqual(OUTSIDE)
    expect(pixel(70, 90)).toEqual(BACKGROUND)
    expect(pixel(125, 90)).toEqual(OUTSIDE)
    expect(pixel(70, 145)).toEqual(OUTSIDE)
  })

  it('never changes the cells', async () => {
    const world = createWorld()
    place(world, 3, 5, blinker)
    const before = await world.readRegion()

    world.render(view({ neighborCounts: true, highlightedCell: { x: 4, y: 5 } }))

    const after = await world.readRegion()
    expect(after.state).toEqual(before.state)
    expect(after.trail).toEqual(before.trail)
    expect(world.generation).toBe(0)
  })
})
