import { sameRule, validateRule } from '@src/engine/index.ts'
import { labLock, worldsProgress } from '@src/game/labLocks.ts'
import type { LabRuleId } from '@src/game/labRules.ts'
import { LAB_RULES, openLabRules, ruleTransition } from '@src/game/labRules.ts'
import type { ProgressData } from '@src/game/progress.ts'
import type { Limit, RuleSettings } from '@src/game/ruleSettings.ts'
import {
  RANGE_LIMITS,
  ruleSettings,
  ruleWithSettings,
  SHADES_LIMITS,
} from '@src/game/ruleSettings.ts'
import { describe, expect, it } from 'vitest'

const CLEARED = { stars: 3, bestSeconds: 60 }

function progress(overrides: Partial<ProgressData> = {}): ProgressData {
  return {
    worlds: { firstLight: CLEARED },
    achievements: [],
    openedWorldIds: ['firstLight', 'gliderYard'],
    areChallengesOpen: false,
    shipWorldId: null,
    hasSeenLabTour: false,
    ...overrides,
  }
}

function labRuleOf(id: LabRuleId) {
  const found = LAB_RULES.find((labRule) => labRule.id === id)
  if (!found) throw new Error(`Unknown lab rule ${id}`)

  return found
}

function isOnSlider(value: number, { min, max, step }: Limit): boolean {
  const steps = (value - min) / step

  return value >= min && value <= max && Math.abs(steps - Math.round(steps)) < 1e-9
}

function slidersOf(settings: RuleSettings): [number, Limit][] {
  if (settings.family === 'range') return [[settings.radius, RANGE_LIMITS.radius]]
  if (settings.family === 'cells') return []

  return [
    [settings.radius, SHADES_LIMITS.radius],
    [settings.mu, SHADES_LIMITS.mu],
    [settings.sigma, SHADES_LIMITS.sigma],
    [settings.dt, SHADES_LIMITS.dt],
    [settings.states, SHADES_LIMITS.states],
  ]
}

describe('lab rules', () => {
  it('holds valid rules that the editors read back unchanged, each value on its slider', () => {
    for (const { rule } of LAB_RULES) {
      const settings = ruleSettings(rule)

      expect(() => validateRule(rule)).not.toThrow()
      expect(sameRule(ruleWithSettings(rule, settings), rule)).toBe(true)
      for (const [value, limit] of slidersOf(settings)) expect(isOnSlider(value, limit)).toBe(true)
    }
  })

  it('opens a world rule once its world is cleared, and challenge rules only once challenges are open', () => {
    const afterFirstWorld = progress()
    const afterWideEyes = progress({ worlds: { firstLight: CLEARED, wideEyes: CLEARED } })

    expect(labLock(labRuleOf('bosco'), afterFirstWorld)).toEqual({
      kind: 'world',
      worldId: 'wideEyes',
    })
    expect(worldsProgress('wideEyes', afterFirstWorld)).toEqual({ done: 1, total: 3 })
    expect(openLabRules(afterWideEyes)).toContain(labRuleOf('bosco'))
    expect(labLock(labRuleOf('waffle'), afterWideEyes)).toEqual({
      kind: 'challenge',
      challengeId: 'gunDuel',
    })
    expect(labLock(labRuleOf('waffle'), progress({ areChallengesOpen: true }))).toBeNull()
    expect(labLock(labRuleOf('bosco'), progress({ areChallengesOpen: true }))).not.toBeNull()
  })

  it('keeps cells in the same family, adapts them across families, and fills a board too empty for the new family', () => {
    const conway = labRuleOf('conway').rule

    expect(ruleTransition(conway, labRuleOf('maze').rule, 0)).toBe('keep')
    expect(ruleTransition(conway, labRuleOf('lenia').rule, 0.02)).toBe('adapt')
    expect(ruleTransition(conway, labRuleOf('bosco').rule, 0.02)).toBe('fill')
    expect(ruleTransition(labRuleOf('bosco').rule, conway, 0.0001)).toBe('fill')
  })
})
