import type { Rule } from '@src/engine/index.ts'
import { presets } from '@src/engine/index.ts'
import type { Brush } from '@src/runtime/stroke.ts'

export const ruleNames = ['conway', 'bosco', 'lenia'] as const

export type RuleName = (typeof ruleNames)[number]

export type Start =
  | { kind: 'random'; density: number }
  | { kind: 'patches'; size: number; coverage: number }

export type RuleEntry = { rule: Rule; stepsPerSecond: number; brush: Brush; start: Start }

export const rules: Record<RuleName, RuleEntry> = {
  conway: {
    rule: presets.conway,
    stepsPerSecond: 12,
    brush: { radius: 0.5, kind: 'set', eraseAbove: 0.5 },
    start: { kind: 'random', density: 0.3 },
  },
  bosco: {
    rule: presets.bosco,
    stepsPerSecond: 10,
    brush: { radius: 2.2, kind: 'set', eraseAbove: 0.5 },
    start: { kind: 'random', density: 0.5 },
  },
  lenia: {
    rule: presets.lenia,
    stepsPerSecond: 30,
    brush: { radius: 3.2, kind: 'add', eraseAbove: 0.35 },
    start: { kind: 'patches', size: 24, coverage: 0.17 },
  },
}
