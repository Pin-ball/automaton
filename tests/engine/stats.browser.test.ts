import type { Engine } from '@src/engine/index.ts'
import { createEngine, presets } from '@src/engine/index.ts'
import { glider } from '@src/patterns/conway.ts'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fill, place, rejectionCode } from './helpers.ts'

let engine: Engine

beforeEach(() => {
  engine = createEngine(document.createElement('canvas'))
})

afterEach(() => {
  engine.dispose()
})

describe('stats', () => {
  it('counts a glider as five live cells', async () => {
    const world = engine.createWorld({ width: 32, height: 32, rule: presets.conway })
    place(world, 4, 4, glider)
    expect(await world.stats()).toEqual({ population: 5, mass: 5, generation: 0 })
    world.step(8)
    expect(await world.stats()).toEqual({ population: 5, mass: 5, generation: 8 })
  })

  it('sums continuous values as mass', async () => {
    const world = engine.createWorld({ width: 4, height: 2, rule: presets.lenia })
    const state = new Float32Array([0.25, 0.5, 0.75, 1, 0, 0.1, 0.2, 0.3])
    world.upload(world.bounds, { state })
    const { population, mass } = await world.stats()
    expect(mass).toBeCloseTo(3.1, 5)
    expect(population).toBe(state.filter((value) => value >= 0.5).length)
  })

  it('covers sizes that are not multiples of the block', async () => {
    const world = engine.createWorld({ width: 67, height: 13, rule: presets.conway })
    fill(world)
    expect((await world.stats()).population).toBe(67 * 13)
  })

  it('rejects instead of throwing once the world is disposed', async () => {
    const world = engine.createWorld({ width: 16, height: 16, rule: presets.conway })
    world.dispose()
    expect(await rejectionCode(world.stats())).toBe('disposed')
    expect(await rejectionCode(world.stats())).toBe('disposed')
  })
})
