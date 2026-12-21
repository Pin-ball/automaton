import type { Rect, Region, World } from '@src/engine/index.ts'
import { gunClearance, gunRect, placeGun } from '@src/game/gun.ts'
import type { WorldDefinition } from '@src/game/worlds.ts'
import { startCells } from '@src/rules/start.ts'

export type WorldSize = { width: number; height: number }

export function worldSize(columns: number, frameWidth: number, frameHeight: number): WorldSize {
  return { width: columns, height: Math.max(1, Math.round((columns * frameHeight) / frameWidth)) }
}

export function setUpWorld(world: World, definition: WorldDefinition): Rect | null {
  const { width, height } = world
  const gun = definition.gun
    ? gunRect(Math.round(definition.gun.x * width), Math.round(definition.gun.y * height))
    : null
  const avoid = gun ? gunClearance(gun) : undefined

  world.clear({ state: startCells(definition.start, width, height, Math.random, avoid) })
  if (gun) placeGun(world, gun)
  world.step(definition.warmUpSteps)

  return gun
}

export function restoreWorld(
  world: World,
  definition: WorldDefinition,
  gun: Rect | null,
  region: Region | null,
) {
  if (!region) {
    setUpWorld(world, definition)
    return
  }

  world.upload(world.bounds, region)
  if (gun) placeGun(world, gun)
}
