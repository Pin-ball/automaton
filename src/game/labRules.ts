import type { Interval, Rule } from '@src/engine/index.ts'
import { sameRule } from '@src/engine/index.ts'
import type { LabOrigin } from '@src/game/labLocks.ts'
import { CLASSIC_ORIGIN, challengeOrigin, labLock, worldOrigin } from '@src/game/labLocks.ts'
import type { ProgressData } from '@src/game/progress.ts'
import { LAB_UNLOCK_WORLD_ID } from '@src/game/progress.ts'
import type { RuleFamily } from '@src/game/ruleSettings.ts'
import { ruleFamily, ruleWithSettings } from '@src/game/ruleSettings.ts'
import { rules } from '@src/rules/catalog.ts'

export type LabRule = (typeof LAB_RULES)[number]

export type LabRuleId = LabRule['id']

export type RuleTransition = 'keep' | 'adapt' | 'fill'

const NEARLY_EMPTY_SHARES: Record<RuleFamily, number> = { cells: 0.002, range: 0.05, shades: 0.012 }

function cellsRule(birth: readonly number[], survive: readonly number[]): Rule {
  return ruleWithSettings(rules.conway.rule, {
    family: 'cells',
    birth: [...birth],
    survive: [...survive],
  })
}

function rangeRule(radius: number, birth: Interval, survive: Interval): Rule {
  return ruleWithSettings(rules.conway.rule, { family: 'range', radius, birth, survive })
}

export const LAB_RULES = [
  { id: 'conway', origin: worldOrigin(LAB_UNLOCK_WORLD_ID), rule: rules.conway.rule },
  { id: 'highLife', origin: CLASSIC_ORIGIN, rule: cellsRule([3, 6], [2, 3]) },
  { id: 'seeds', origin: CLASSIC_ORIGIN, rule: cellsRule([2], []) },
  { id: 'dayAndNight', origin: CLASSIC_ORIGIN, rule: cellsRule([3, 6, 7, 8], [3, 4, 6, 7, 8]) },
  { id: 'maze', origin: CLASSIC_ORIGIN, rule: cellsRule([3], [1, 2, 3, 4, 5]) },
  { id: 'coral', origin: CLASSIC_ORIGIN, rule: cellsRule([3], [4, 5, 6, 7, 8]) },
  { id: 'amoeba', origin: CLASSIC_ORIGIN, rule: cellsRule([3, 5, 7], [1, 3, 5, 8]) },
  { id: 'diamoeba', origin: CLASSIC_ORIGIN, rule: cellsRule([3, 5, 6, 7, 8], [5, 6, 7, 8]) },
  { id: 'twoByTwo', origin: CLASSIC_ORIGIN, rule: cellsRule([3, 6], [1, 2, 5]) },
  { id: 'longLife', origin: CLASSIC_ORIGIN, rule: cellsRule([3, 4, 5], [5]) },
  { id: 'replicator', origin: CLASSIC_ORIGIN, rule: cellsRule([1, 3, 5, 7], [1, 3, 5, 7]) },
  { id: 'anneal', origin: CLASSIC_ORIGIN, rule: cellsRule([4, 6, 7, 8], [3, 5, 6, 7, 8]) },
  { id: 'bosco', origin: worldOrigin('wideEyes'), rule: rules.bosco.rule },
  { id: 'majority', origin: worldOrigin('wideEyes'), rule: rangeRule(4, [41, 81], [40, 81]) },
  { id: 'waffle', origin: challengeOrigin('gunDuel'), rule: rangeRule(7, [75, 170], [100, 200]) },
  { id: 'discreteLenia', origin: worldOrigin('softLands'), rule: rules.discreteLenia.rule },
  { id: 'lenia', origin: worldOrigin('thePond'), rule: rules.lenia.rule },
  {
    id: 'deepLenia',
    origin: challengeOrigin('deepShades'),
    rule: {
      ...rules.lenia.rule,
      kernel: { shape: 'ring', radius: 16 },
      growth: { kind: 'gaussian', mu: 0.15, sigma: 0.017 },
    },
  },
] as const satisfies readonly { id: string; origin: LabOrigin; rule: Rule }[]

export const FIRST_LAB_RULE: LabRule = LAB_RULES[0]

export function isRuleModified({ rule: original }: LabRule, rule: Rule): boolean {
  return !sameRule({ ...rule, edge: original.edge }, original)
}

export function openLabRules(progress: ProgressData): LabRule[] {
  return LAB_RULES.filter((labRule) => labLock(labRule, progress) === null)
}

export function siblingRule(
  openRules: readonly LabRule[],
  current: LabRule,
  step: 1 | -1,
): LabRule {
  const index = openRules.indexOf(current)
  if (index === -1) return openRules[0] ?? current

  return openRules[(index + step + openRules.length) % openRules.length] ?? current
}

export function ruleTransition(from: Rule, to: Rule, occupiedShare: number): RuleTransition {
  const family = ruleFamily(to)
  if (ruleFamily(from) === family) return 'keep'

  return occupiedShare < NEARLY_EMPTY_SHARES[family] ? 'fill' : 'adapt'
}
