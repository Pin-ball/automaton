import {
  ACHIEVEMENT_ICONS,
  ICON_COLORS,
  ICON_PIXELS,
} from '@src/features/achievements/achievementIcons.ts'
import { achievementIds } from '@src/game/worlds.ts'
import { describe, expect, it } from 'vitest'

describe('achievement icons', () => {
  it.each(achievementIds)('draws %s on a square grid with known colours only', (id) => {
    const rows = ACHIEVEMENT_ICONS[id]

    expect(rows).toHaveLength(ICON_PIXELS)
    for (const row of rows) {
      expect(row).toHaveLength(ICON_PIXELS)
      expect([...row].every((key) => key === '.' || key in ICON_COLORS)).toBe(true)
    }
  })
})
