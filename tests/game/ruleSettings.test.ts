import type { Rule } from '@src/engine/index.ts'
import { presets } from '@src/engine/index.ts'
import { ruleSettings, ruleWithSettings, toggledCounts } from '@src/game/ruleSettings.ts'
import { describe, expect, it } from 'vitest'

describe('rule settings', () => {
  it('merges toggled counts into intervals and splits them again', () => {
    const conway: Rule = presets.conway
    const settings = ruleSettings(conway)
    if (settings.family !== 'cells') throw new Error('Conway has cells settings')

    const merged = ruleWithSettings(conway, { ...settings, birth: toggledCounts([3, 5], 4) })
    const split = ruleWithSettings(conway, { ...settings, birth: toggledCounts([3, 4, 5], 4) })

    expect(merged.growth).toMatchObject({ birth: [[3, 5]] })
    expect(split.growth).toMatchObject({
      birth: [
        [3, 3],
        [5, 5],
      ],
    })
  })

  it('keeps range counts within the neighborhood when it shrinks', () => {
    const bosco: Rule = presets.bosco

    const shrunk = ruleWithSettings(bosco, {
      family: 'range',
      radius: 2,
      birth: [20, 45],
      survive: [30, 58],
    })

    expect(shrunk.growth).toMatchObject({ birth: [[20, 25]], survive: [[25, 25]] })
  })
})
