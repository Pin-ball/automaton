import type { Rect, World } from '@src/engine/index.ts'
import { gosperGun } from '@src/patterns/conway.ts'
import type { Cell } from '@src/runtime/stroke.ts'

const GUN_POINTING_MARGIN = 3

const GUN_CLEARANCE = 4

export function gunRect(x: number, y: number): Rect {
  return { x, y, width: gosperGun.width, height: gosperGun.height }
}

export function gunClearance(gun: Rect): Rect {
  return {
    x: gun.x - GUN_CLEARANCE,
    y: gun.y - GUN_CLEARANCE,
    width: gun.width + 2 * GUN_CLEARANCE,
    height: gun.height + 2 * GUN_CLEARANCE,
  }
}

export function placeGun(world: Pick<World, 'protect'>, gun: Rect): number {
  return world.protect({ rect: gun, state: gosperGun.state, rule: gosperGun.rule })
}

export function isOnGun({ x, y }: Cell, gun: Rect): boolean {
  return x >= gun.x && x < gun.x + gun.width && y >= gun.y && y < gun.y + gun.height
}

export function isPointingAtGun({ x, y }: Cell, gun: Rect): boolean {
  return (
    x >= gun.x - GUN_POINTING_MARGIN &&
    x < gun.x + gun.width + GUN_POINTING_MARGIN &&
    y >= gun.y - GUN_POINTING_MARGIN &&
    y < gun.y + gun.height + GUN_POINTING_MARGIN
  )
}
