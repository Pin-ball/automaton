import type { Rule } from '@src/engine/index.ts'
import { presets } from '@src/engine/index.ts'
import { definePattern } from '@src/patterns/pattern.ts'

function exactly(count: number): [number, number] {
  return [count, count]
}

function lifeLikeRule(birth: number[], survive: number[]): Rule {
  return {
    ...presets.conway,
    growth: {
      kind: 'counts',
      birth: birth.map(exactly),
      survive: survive.map(exactly),
    },
  }
}

const HIGH_LIFE = lifeLikeRule([3, 6], [2, 3])

export const replicator = definePattern({
  id: 'replicator',
  name: 'Replicator',
  rule: HIGH_LIFE,
  rle: 'x = 9, y = 9, rule = B36/S23\n3bo$2b2o$bobo$3o2$6b3o$5bobo$5b2o$5bo!',
})

export const bomber = definePattern({
  id: 'bomber',
  name: 'Bomber',
  rule: HIGH_LIFE,
  rle: 'x = 9, y = 14, rule = B36/S23\nbo$bo$bo3$3bo$2b2o$bobo$3o2$6b3o$5bobo$5b2o$5bo!',
})

export const coralSeed = definePattern({
  id: 'coral-seed',
  name: 'Coral seed',
  rule: lifeLikeRule([3], [4, 5, 6, 7, 8]),
  rle: `
    x = 17, y = 17, rule = B3/S45678
    bb13o$b15o$bo13boo$oo13boo$oo13boo$oo13boo$oo13boo$oo13boo$oo13boo$oo
    13boo$oo13boo$oo13boo$oo13boo$oo13boo$oo13boo$b15o$3b11o!
  `,
})

export const replicatorSeed = definePattern({
  id: 'replicator-seed',
  name: 'Replicator seed',
  rule: lifeLikeRule([1, 3, 5, 7], [1, 3, 5, 7]),
  rle: `
    x = 13, y = 6, rule = B1357/S1357
    b2o3bo2bo2bo$o2bo2bobo3bo$o2bo2b2o4bo$o2bo2bobo3bo$o2bo2bo2bo$b2o3bo2b
    o2bo!
  `,
})
