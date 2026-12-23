import { presets } from '@src/engine/index.ts'
import { definePattern } from '@src/patterns/pattern.ts'

export const bosco = definePattern({
  id: 'bosco',
  name: 'Bosco',
  rule: presets.bosco,
  rle: `
    x = 12, y = 11, rule = R5,C2,S33-57,B34-45
    6bo$4b5o$2b5ob2o$b5o3b2o$b4o5bo$4o5b3o$b4o3b3o$b5ob4o$2b8o$3b7o$4b5o!
  `,
})

export const straightBug = definePattern({
  id: 'straight-bug',
  name: 'Straight bug',
  rule: presets.bosco,
  rle: `
    x = 11, y = 12, rule = R5,C2,S33-57,B34-45
    4b2o$2b6o$b9o$4o2b4o$2o5b4o$2o5b4o$2o5b4o$3o4b4o$4o2b4o$b9o$2b6o$4b2o!
  `,
})

export const diagonalBug = definePattern({
  id: 'diagonal-bug',
  name: 'Diagonal bug',
  rule: presets.bosco,
  rle: `
    x = 11, y = 11, rule = R5,C2,S33-57,B34-45
    3b4o$2b6o$b8o$b9o$3o4b4o$2o5b4o$2o5b4o$bo4b5o$2bo2b5o$3b5o$4b2o!
  `,
})

export const bugGun = definePattern({
  id: 'bug-gun',
  name: 'Bug gun',
  rule: presets.bosco,
  rle: `
    x = 28, y = 90, rule = R5,C2,S33-57,B34-45
    4b2o15b3o$2b6o12b5o$b2o2b4o10b7o$2o3b5o9b8o$o5b4o8b4o2b4o$3o3b4o8b2o4b
    4o$10o7b2o6b3o$b8o9bo5b4o$b7o11bo3b5o$2b5o13b7o$4b2o15b3o32$19b6o$19b
    6o$19b6o$19b6o$19b6o$19b6o32$4b2o15b3o$2b5o13b7o$b7o11bo3b5o$b8o9bo5b
    4o$10o7b2o6b3o$3o3b4o8b2o4b4o$o5b4o8b4o2b4o$2o3b5o9b8o$b2o2b4o10b7o$2b
    6o12b5o$4b2o15b3o!
  `,
})
