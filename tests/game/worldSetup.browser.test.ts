import type { Engine } from '@src/engine/index.ts'
import { createEngine } from '@src/engine/index.ts'
import { setUpWorld, worldSize } from '@src/game/worldSetup.ts'
import { worlds } from '@src/game/worlds.ts'
import { rules } from '@src/rules/catalog.ts'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const FRAME = { width: 1600, height: 1000 }

let engine: Engine

beforeEach(() => {
  engine = createEngine(document.createElement('canvas'))
})

afterEach(() => {
  engine.dispose()
})

describe('setUpWorld', () => {
  it.each(worlds.map((definition) => [definition.id, definition] as const))(
    'sets up %s on a 16:10 frame',
    async (_, definition) => {
      const size = worldSize(definition.columns, FRAME.width, FRAME.height)
      const world = engine.createWorld({ ...size, rule: rules[definition.rule].rule })

      const gun = setUpWorld(world, definition)

      const { population } = await world.stats()
      expect(population > 0).toBe(definition.start.kind !== 'empty')
      expect(gun !== null).toBe('gun' in definition)
      if (gun) expect((await world.readRegion(gun)).state.some((value) => value > 0)).toBe(true)
    },
  )
})
