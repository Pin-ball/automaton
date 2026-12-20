import type { Rule } from '@src/engine/index.ts'
import { presets } from '@src/engine/index.ts'
import type { Brush } from '@src/runtime/stroke.ts'

const ruleNames = ['conway', 'bosco', 'discreteLenia', 'lenia'] as const

export type RuleName = (typeof ruleNames)[number]

type RuleEntry = { rule: Rule; brush: Brush }

export const rules: Record<RuleName, RuleEntry> = {
  conway: {
    rule: presets.conway,
    brush: { radius: 0.5, kind: 'set', eraseAbove: 0.5 },
  },
  bosco: {
    rule: presets.bosco,
    brush: { radius: 2.2, kind: 'set', eraseAbove: 0.5 },
  },
  discreteLenia: {
    rule: { ...presets.lenia, states: 9, dt: 0.125 },
    brush: { radius: 3.2, kind: 'add', eraseAbove: 0.35 },
  },
  lenia: {
    rule: presets.lenia,
    brush: { radius: 3.2, kind: 'add', eraseAbove: 0.35 },
  },
}
