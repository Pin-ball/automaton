import type { Engine } from '@src/engine/index.ts'
import { createEngine } from '@src/engine/index.ts'
import type { LabCreature } from '@src/game/labCreatures.ts'
import { creatureCells, LAB_CREATURES } from '@src/game/labCreatures.ts'
import type { LabRuleId } from '@src/game/labRules.ts'
import { LAB_RULES } from '@src/game/labRules.ts'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { liveCells, place, shifted } from '../engine/helpers.ts'

const WORLD_SIZE = 64
const WIDE_WORLD_SIZE = 96
const GLIDE_STEPS = 500
const GROWTH_STEPS = 100
const GROWTH_FACTOR = 3

let engine: Engine

beforeEach(() => {
  engine = createEngine(document.createElement('canvas'))
})

afterEach(() => {
  engine.dispose()
})

function ruleOf(ruleId: LabRuleId) {
  const labRule = LAB_RULES.find(({ id }) => id === ruleId)
  if (!labRule) throw new Error(`Unknown lab rule ${ruleId}`)

  return labRule.rule
}

function periodicMotion({ behavior }: LabCreature) {
  if (behavior.kind === 'still') return { period: 1, dx: 0, dy: 0 }
  if (behavior.kind === 'cycle') return { period: behavior.period, dx: 0, dy: 0 }
  if (behavior.kind === 'travel') return behavior

  return null
}

const IN_EACH_RULE = LAB_CREATURES.flatMap((creature) =>
  creature.ruleIds.map((ruleId) => ({ creature, ruleId })),
)

const PERIODIC = IN_EACH_RULE.flatMap((entry) => {
  const motion = periodicMotion(entry.creature)

  return motion ? [{ ...entry, ...motion }] : []
})

const GLIDING = IN_EACH_RULE.filter(({ creature }) => creature.behavior.kind === 'glide')

const GROWING = IN_EACH_RULE.filter(({ creature }) => creature.behavior.kind === 'grows')

describe('lab creatures', () => {
  it.each(PERIODIC)(
    '$creature.id takes its shape back after its period in $ruleId',
    async ({ creature, ruleId, period, dx, dy }) => {
      const rule = ruleOf(ruleId)
      const world = engine.createWorld({ width: WORLD_SIZE, height: WORLD_SIZE, rule })
      const cells = creatureCells(creature, rule)
      place(world, (WORLD_SIZE - cells.width) >> 1, (WORLD_SIZE - cells.height) >> 1, cells)
      const start = await liveCells(world)

      world.step(period)

      expect(await liveCells(world)).toEqual(shifted(start, dx, dy, WORLD_SIZE))
    },
  )

  it.each(GLIDING)(
    '$creature.id stays alive for 500 steps in $ruleId without taking over the board',
    async ({ creature, ruleId }) => {
      const rule = ruleOf(ruleId)
      const world = engine.createWorld({ width: WIDE_WORLD_SIZE, height: WIDE_WORLD_SIZE, rule })
      place(world, 10, 10, creatureCells(creature, rule))
      const start = await world.stats()

      world.step(GLIDE_STEPS)
      const end = await world.stats()

      expect(end.mass / start.mass).toBeGreaterThan(0.7)
      expect(end.mass / start.mass).toBeLessThan(1.4)
    },
  )

  it.each(GROWING)('$creature.id keeps growing in $ruleId', async ({ creature, ruleId }) => {
    const rule = ruleOf(ruleId)
    const world = engine.createWorld({ width: WIDE_WORLD_SIZE, height: WIDE_WORLD_SIZE, rule })
    const cells = creatureCells(creature, rule)
    place(world, (WIDE_WORLD_SIZE - cells.width) >> 1, (WIDE_WORLD_SIZE - cells.height) >> 1, cells)
    const start = await world.stats()

    world.step(GROWTH_STEPS)

    expect((await world.stats()).population).toBeGreaterThan(start.population * GROWTH_FACTOR)
  })
})
