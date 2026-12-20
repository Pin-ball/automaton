import type { Engine, Rule } from '@src/engine/index.ts'
import { createEngine, inspectCell, presets } from '@src/engine/index.ts'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { unitRandom } from './helpers.ts'

const SIZE = 48
const DENSITY = 0.35

let engine: Engine

beforeEach(() => {
  engine = createEngine(document.createElement('canvas'))
})

afterEach(() => {
  engine.dispose()
})

describe('inspectCell', () => {
  it.each<[string, Rule]>([
    ['Conway', presets.conway],
    ['Bosco on a bounded edge', { ...presets.bosco, edge: 'bounded' }],
    ['discrete Lenia', { ...presets.lenia, states: 9, dt: 0.125 }],
    ['Lenia', presets.lenia],
  ])('predicts the next GPU step of every cell for %s', async (_, rule) => {
    const world = engine.createWorld({ width: SIZE, height: SIZE, rule })
    const random = unitRandom(7)
    const start = new Float32Array(SIZE * SIZE).map(() => {
      if (random() >= DENSITY) return 0
      return rule.states === 2 ? 1 : Math.ceil(random() * 8) / 8
    })
    world.upload(world.bounds, { state: start })
    const before = await world.readRegion()

    world.step()
    const after = await world.readRegion()

    const mismatches = Array.from(after.state).filter((value, i) => {
      const { next } = inspectCell(rule, before, i % SIZE, Math.floor(i / SIZE))
      return Math.abs(next - value) > 1e-4
    })
    expect(mismatches).toEqual([])
  })
})
