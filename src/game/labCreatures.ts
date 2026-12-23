import type { Rule } from '@src/engine/index.ts'
import type { LabOrigin } from '@src/game/labLocks.ts'
import { CLASSIC_ORIGIN, challengeOrigin, worldOrigin } from '@src/game/labLocks.ts'
import type { LabRuleId } from '@src/game/labRules.ts'
import {
  acorn,
  beacon,
  beehive,
  blinker,
  block,
  boat,
  clock,
  diehard,
  glider,
  gosperGun,
  heavyweightSpaceship,
  lightweightSpaceship,
  loaf,
  middleweightSpaceship,
  pentadecathlon,
  piHeptomino,
  pond,
  pulsar,
  rPentomino,
  simkinGun,
  toad,
  tub,
} from '@src/patterns/conway.ts'
import type { Grid } from '@src/patterns/grid.ts'
import { scaledGrid } from '@src/patterns/grid.ts'
import { bosco, bugGun, diagonalBug, straightBug } from '@src/patterns/largerThanLife.ts'
import { orbium, orbiumBicaudatus } from '@src/patterns/lenia.ts'
import { bomber, coralSeed, replicator, replicatorSeed } from '@src/patterns/lifeLike.ts'
import type { Pattern } from '@src/patterns/pattern.ts'

export type CreatureBehavior =
  | { kind: 'still' }
  | { kind: 'cycle'; period: number }
  | { kind: 'travel'; period: number; dx: number; dy: number }
  | { kind: 'glide' }
  | { kind: 'gun'; period: number }
  | { kind: 'lives'; generations: number }
  | { kind: 'dies'; generations: number }
  | { kind: 'grows' }

export type CreatureCategory = (typeof CREATURE_CATEGORIES)[number]

export type LabCreature = (typeof LAB_CREATURES)[number]

export type LabCreatureId = LabCreature['id']

export const CREATURE_CATEGORIES = ['still', 'oscillator', 'ship', 'gun', 'seed'] as const

const BEHAVIOR_CATEGORIES: Record<CreatureBehavior['kind'], CreatureCategory> = {
  still: 'still',
  cycle: 'oscillator',
  travel: 'ship',
  glide: 'ship',
  gun: 'gun',
  lives: 'seed',
  dies: 'seed',
  grows: 'seed',
}

const STILL: CreatureBehavior = { kind: 'still' }

const GLIDE: CreatureBehavior = { kind: 'glide' }

const GROWS: CreatureBehavior = { kind: 'grows' }

function cycle(period: number): CreatureBehavior {
  return { kind: 'cycle', period }
}

function travel(period: number, dx: number, dy: number): CreatureBehavior {
  return { kind: 'travel', period, dx, dy }
}

function gun(period: number): CreatureBehavior {
  return { kind: 'gun', period }
}

function lives(generations: number): CreatureBehavior {
  return { kind: 'lives', generations }
}

function dies(generations: number): CreatureBehavior {
  return { kind: 'dies', generations }
}

export const LAB_CREATURES = [
  {
    id: 'block',
    ruleIds: ['conway', 'highLife', 'amoeba', 'anneal'],
    pattern: block,
    behavior: STILL,
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'beehive',
    ruleIds: ['conway', 'highLife', 'twoByTwo'],
    pattern: beehive,
    behavior: STILL,
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'loaf',
    ruleIds: ['conway', 'highLife', 'twoByTwo'],
    pattern: loaf,
    behavior: STILL,
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'boat',
    ruleIds: ['conway', 'highLife'],
    pattern: boat,
    behavior: STILL,
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'tub',
    ruleIds: ['conway', 'highLife', 'twoByTwo'],
    pattern: tub,
    behavior: STILL,
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'pond',
    ruleIds: ['conway', 'highLife', 'twoByTwo'],
    pattern: pond,
    behavior: STILL,
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'blinker',
    ruleIds: ['conway', 'highLife'],
    pattern: blinker,
    behavior: cycle(2),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'toad',
    ruleIds: ['conway', 'highLife'],
    pattern: toad,
    behavior: cycle(2),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'beacon',
    ruleIds: ['conway', 'highLife'],
    pattern: beacon,
    behavior: cycle(2),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'clock',
    ruleIds: ['conway', 'highLife'],
    pattern: clock,
    behavior: cycle(2),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'pulsar',
    ruleIds: ['conway'],
    pattern: pulsar,
    behavior: cycle(3),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'pentadecathlon',
    ruleIds: ['conway'],
    pattern: pentadecathlon,
    behavior: cycle(15),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'glider',
    ruleIds: ['conway', 'highLife'],
    pattern: glider,
    behavior: travel(4, 1, 1),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'lightweightSpaceship',
    ruleIds: ['conway', 'highLife'],
    pattern: lightweightSpaceship,
    behavior: travel(4, -2, 0),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'middleweightSpaceship',
    ruleIds: ['conway', 'highLife'],
    pattern: middleweightSpaceship,
    behavior: travel(4, -2, 0),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'heavyweightSpaceship',
    ruleIds: ['conway', 'highLife'],
    pattern: heavyweightSpaceship,
    behavior: travel(4, -2, 0),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'gosperGun',
    ruleIds: ['conway'],
    pattern: gosperGun,
    behavior: gun(30),
    origin: worldOrigin('gliderYard'),
  },
  {
    id: 'simkinGun',
    ruleIds: ['conway'],
    pattern: simkinGun,
    behavior: gun(120),
    origin: challengeOrigin('gunDuel'),
  },
  {
    id: 'rPentomino',
    ruleIds: ['conway'],
    pattern: rPentomino,
    behavior: lives(1103),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'diehard',
    ruleIds: ['conway'],
    pattern: diehard,
    behavior: dies(130),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'acorn',
    ruleIds: ['conway'],
    pattern: acorn,
    behavior: lives(5206),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'piHeptomino',
    ruleIds: ['conway'],
    pattern: piHeptomino,
    behavior: lives(173),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'orbium',
    ruleIds: ['lenia', 'deepLenia'],
    pattern: orbium,
    behavior: GLIDE,
    origin: worldOrigin('thePond'),
  },
  {
    id: 'orbiumBicaudatus',
    ruleIds: ['lenia', 'deepLenia'],
    pattern: orbiumBicaudatus,
    behavior: GLIDE,
    origin: worldOrigin('thePond'),
  },
  {
    id: 'replicator',
    ruleIds: ['highLife'],
    pattern: replicator,
    behavior: GROWS,
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'bomber',
    ruleIds: ['highLife'],
    pattern: bomber,
    behavior: travel(48, 8, 8),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'coralSeed',
    ruleIds: ['coral'],
    pattern: coralSeed,
    behavior: GROWS,
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'replicatorSeed',
    ruleIds: ['replicator'],
    pattern: replicatorSeed,
    behavior: GROWS,
    origin: CLASSIC_ORIGIN,
  },
  { id: 'bosco', ruleIds: ['bosco'], pattern: bosco, behavior: cycle(166), origin: CLASSIC_ORIGIN },
  {
    id: 'straightBug',
    ruleIds: ['bosco'],
    pattern: straightBug,
    behavior: travel(13, 7, 0),
    origin: CLASSIC_ORIGIN,
  },
  {
    id: 'diagonalBug',
    ruleIds: ['bosco'],
    pattern: diagonalBug,
    behavior: travel(42, 23, -23),
    origin: CLASSIC_ORIGIN,
  },
  { id: 'bugGun', ruleIds: ['bosco'], pattern: bugGun, behavior: gun(166), origin: CLASSIC_ORIGIN },
] as const satisfies readonly {
  id: string
  ruleIds: readonly LabRuleId[]
  pattern: Pattern
  behavior: CreatureBehavior
  origin: LabOrigin
}[]

function kernelScale(from: Rule, to: Rule): number {
  if (from.kernel.shape !== 'ring' || to.kernel.shape !== 'ring') return 1

  return to.kernel.radius / from.kernel.radius
}

export function creatureCategory({ behavior }: LabCreature): CreatureCategory {
  return BEHAVIOR_CATEGORIES[behavior.kind]
}

export function creatureLivesIn({ ruleIds }: LabCreature, ruleId: LabRuleId): boolean {
  return ruleIds.some((id) => id === ruleId)
}

export function creaturesOf(ruleId: LabRuleId): LabCreature[] {
  return LAB_CREATURES.filter((creature) => creatureLivesIn(creature, ruleId))
}

export function creatureCells({ pattern }: LabCreature, rule: Rule): Grid {
  return scaledGrid(pattern, kernelScale(pattern.rule, rule))
}
