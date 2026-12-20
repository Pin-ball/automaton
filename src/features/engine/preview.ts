import type { World } from '@src/engine/index.ts'
import { gosperGun } from '@src/patterns/conway.ts'
import type { RuleName } from '@src/rules/catalog.ts'
import { restart } from '@src/rules/start.ts'

export const PREVIEW_WIDTH = 256
export const PREVIEW_HEIGHT = 160
export const PREVIEW_RULE: RuleName = 'conway'

export function setUpPreviewWorld(world: World) {
  world.protect({
    rect: {
      x: Math.floor((PREVIEW_WIDTH - gosperGun.width) / 2),
      y: Math.floor((PREVIEW_HEIGHT - gosperGun.height) / 2),
      width: gosperGun.width,
      height: gosperGun.height,
    },
    state: gosperGun.state,
    rule: gosperGun.rule,
  })
  restart(world, PREVIEW_RULE)
}
