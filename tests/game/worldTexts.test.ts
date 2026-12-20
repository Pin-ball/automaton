import { achievementIds, worlds } from '@src/game/worlds.ts'
import en from '@src/i18n/locales/en.json'
import { describe, expect, it } from 'vitest'

function hasText(group: object, id: string, field: string): boolean {
  const entry: unknown = Object.entries(group).find(([key]) => key === id)?.[1]
  return typeof entry === 'object' && entry !== null && field in entry
}

describe('game texts', () => {
  it('give every world, task and achievement its English texts', () => {
    const missing = [
      ...worlds.flatMap(({ id }) =>
        ['name', 'intro']
          .filter((field) => !hasText(en.worlds, id, field))
          .map((field) => `${id}.${field}`),
      ),
      ...worlds.flatMap(({ tasks }) =>
        tasks.flatMap(({ id }) =>
          ['label', 'hint', 'instruction']
            .filter((field) => !hasText(en.tasks, id, field))
            .map((field) => `${id}.${field}`),
        ),
      ),
      ...achievementIds.flatMap((id) =>
        ['name', 'description']
          .filter((field) => !hasText(en.achievements, id, field))
          .map((field) => `${id}.${field}`),
      ),
    ]

    expect(missing).toEqual([])
  })
})
