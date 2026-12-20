import type { Rect, World } from '@src/engine/index.ts'
import { gosperGun } from '@src/patterns/conway.ts'
import type { Cell } from '@src/runtime/stroke.ts'

const GUN_POINTING_MARGIN = 3

export function placeGun(world: Pick<World, 'protect'>, x: number, y: number): Rect {
  const rect = { x, y, width: gosperGun.width, height: gosperGun.height }
  world.protect({ rect, state: gosperGun.state, rule: gosperGun.rule })
  return rect
}

export function isPointingAtGun({ x, y }: Cell, gun: Rect): boolean {
  return (
    x >= gun.x - GUN_POINTING_MARGIN &&
    x < gun.x + gun.width + GUN_POINTING_MARGIN &&
    y >= gun.y - GUN_POINTING_MARGIN &&
    y < gun.y + gun.height + GUN_POINTING_MARGIN
  )
}
