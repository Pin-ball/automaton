import { presets } from '@src/engine/index.ts'
import { definePattern } from '@src/patterns/pattern.ts'

export const glider = definePattern({
  id: 'glider',
  name: 'Glider',
  rule: presets.conway,
  rle: 'x = 3, y = 3, rule = B3/S23\nbo$2bo$3o!',
})

export const blinker = definePattern({
  id: 'blinker',
  name: 'Blinker',
  rule: presets.conway,
  rle: 'x = 3, y = 1, rule = B3/S23\n3o!',
})

export const block = definePattern({
  id: 'block',
  name: 'Block',
  rule: presets.conway,
  rle: 'x = 2, y = 2, rule = B3/S23\n2o$2o!',
})

export const gosperGun = definePattern({
  id: 'gosper-glider-gun',
  name: 'Gosper glider gun',
  rule: presets.conway,
  rle: `
    x = 36, y = 9, rule = B3/S23
    24bo$22bobo$12b2o6b2o12b2o$11bo3bo4b2o12b2o$2o8bo5bo3b2o$2o8bo3bob2o4b
    obo$10bo5bo7bo$11bo3bo$12b2o!
  `,
})

export const pulsar = definePattern({
  id: 'pulsar',
  name: 'Pulsar',
  rule: presets.conway,
  rle: `
    x = 13, y = 13, rule = B3/S23
    2b3o3b3o2$o4bobo4bo$o4bobo4bo$o4bobo4bo$2b3o3b3o2$2b3o3b3o$o4bobo4bo$o4bobo
    4bo$o4bobo4bo2$2b3o3b3o!
  `,
})

export const lightweightSpaceship = definePattern({
  id: 'lightweight-spaceship',
  name: 'Lightweight spaceship',
  rule: presets.conway,
  rle: 'x = 5, y = 4, rule = B3/S23\nbo2bo$o4b$o3bo$4o!',
})

export const pentadecathlon = definePattern({
  id: 'pentadecathlon',
  name: 'Pentadecathlon',
  rule: presets.conway,
  rle: 'x = 10, y = 3, rule = B3/S23\n2bo4bo$2ob4ob2o$2bo4bo!',
})

export const beehive = definePattern({
  id: 'beehive',
  name: 'Beehive',
  rule: presets.conway,
  rle: 'x = 4, y = 3, rule = B3/S23\nb2o$o2bo$b2o!',
})

export const loaf = definePattern({
  id: 'loaf',
  name: 'Loaf',
  rule: presets.conway,
  rle: 'x = 4, y = 4, rule = B3/S23\nb2o$o2bo$bobo$2bo!',
})

export const boat = definePattern({
  id: 'boat',
  name: 'Boat',
  rule: presets.conway,
  rle: 'x = 3, y = 3, rule = B3/S23\n2o$obo$bo!',
})

export const tub = definePattern({
  id: 'tub',
  name: 'Tub',
  rule: presets.conway,
  rle: 'x = 3, y = 3, rule = B3/S23\nbo$obo$bo!',
})

export const pond = definePattern({
  id: 'pond',
  name: 'Pond',
  rule: presets.conway,
  rle: 'x = 4, y = 4, rule = B3/S23\nb2o$o2bo$o2bo$b2o!',
})

export const toad = definePattern({
  id: 'toad',
  name: 'Toad',
  rule: presets.conway,
  rle: 'x = 4, y = 2, rule = B3/S23\nb3o$3o!',
})

export const beacon = definePattern({
  id: 'beacon',
  name: 'Beacon',
  rule: presets.conway,
  rle: 'x = 4, y = 4, rule = B3/S23\n2o$2o$2b2o$2b2o!',
})

export const clock = definePattern({
  id: 'clock',
  name: 'Clock',
  rule: presets.conway,
  rle: 'x = 4, y = 4, rule = B3/S23\n2bo$obo$bobo$bo!',
})

export const middleweightSpaceship = definePattern({
  id: 'middleweight-spaceship',
  name: 'Middleweight spaceship',
  rule: presets.conway,
  rle: 'x = 6, y = 5, rule = B3/S23\n3bo$bo3bo$o$o4bo$5o!',
})

export const heavyweightSpaceship = definePattern({
  id: 'heavyweight-spaceship',
  name: 'Heavyweight spaceship',
  rule: presets.conway,
  rle: 'x = 7, y = 5, rule = B3/S23\n3b2o$bo4bo$o$o5bo$6o!',
})

export const simkinGun = definePattern({
  id: 'simkin-glider-gun',
  name: 'Simkin glider gun',
  rule: presets.conway,
  rle: `
    x = 33, y = 21, rule = B3/S23
    2o5b2o$2o5b2o2$4b2o$4b2o5$22b2ob2o$21bo5bo$21bo6bo2b2o$21b3o3bo3b2o$26bo4$
    20b2o$20bo$21b3o$23bo!
  `,
})

export const rPentomino = definePattern({
  id: 'r-pentomino',
  name: 'R-pentomino',
  rule: presets.conway,
  rle: 'x = 3, y = 3, rule = B3/S23\nb2o$2o$bo!',
})

export const diehard = definePattern({
  id: 'diehard',
  name: 'Diehard',
  rule: presets.conway,
  rle: 'x = 8, y = 3, rule = B3/S23\n6bo$2o$bo3b3o!',
})

export const acorn = definePattern({
  id: 'acorn',
  name: 'Acorn',
  rule: presets.conway,
  rle: 'x = 7, y = 3, rule = B3/S23\nbo$3bo$2o2b3o!',
})

export const piHeptomino = definePattern({
  id: 'pi-heptomino',
  name: 'Pi-heptomino',
  rule: presets.conway,
  rle: 'x = 3, y = 3, rule = B3/S23\n3o$obo$obo!',
})
