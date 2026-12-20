import { worldIdFromSlug, worldPath } from '@src/app/paths.ts'
import { worlds } from '@src/game/worlds.ts'
import { describe, expect, it } from 'vitest'

describe('world paths', () => {
  it('resolves every world path back to its world and an unknown slug to null', () => {
    for (const { id } of worlds) {
      expect(worldIdFromSlug(worldPath(id).split('/').pop())).toBe(id)
    }

    expect(worldIdFromSlug('nope')).toBeNull()
  })
})
