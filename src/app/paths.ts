import type { WorldId } from '@src/game/worlds.ts'
import { worlds } from '@src/game/worlds.ts'
import { generatePath } from 'react-router'

export const PATHS = {
  map: '/',
  world: '/world/:worldSlug',
  lab: '/lab',
} as const

function worldSlug(id: WorldId): string {
  return id.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
}

export function worldPath(id: WorldId): string {
  return generatePath(PATHS.world, { worldSlug: worldSlug(id) })
}

export function worldIdFromSlug(slug: string | undefined): WorldId | null {
  return worlds.find(({ id }) => worldSlug(id) === slug)?.id ?? null
}
