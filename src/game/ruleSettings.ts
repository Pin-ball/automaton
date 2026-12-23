import type { Interval, Rule } from '@src/engine/index.ts'
import { neighborCount } from '@src/engine/index.ts'

export type RuleFamily = RuleSettings['family']

export type CountSide = (typeof COUNT_SIDES)[number]

export type CellsSettings = { family: 'cells'; birth: number[]; survive: number[] }

export type RangeSettings = { family: 'range'; radius: number; birth: Interval; survive: Interval }

export type ShadesSettings = {
  family: 'shades'
  radius: number
  mu: number
  sigma: number
  dt: number
  states: number
}

export type RuleSettings = CellsSettings | RangeSettings | ShadesSettings

export const RULE_FAMILIES = ['cells', 'range', 'shades'] as const satisfies readonly RuleFamily[]

export const COUNT_SIDES = ['birth', 'survive'] as const

export const CELL_COUNTS = Array.from({ length: 9 }, (_, count) => count)

export type Limit = { min: number; max: number; step: number }

export const RANGE_LIMITS = { radius: { min: 2, max: 8, step: 1 } } as const

export const SHADES_LIMITS = {
  radius: { min: 5, max: 16, step: 1 },
  mu: { min: 0.05, max: 0.4, step: 0.005 },
  sigma: { min: 0.005, max: 0.06, step: 0.001 },
  dt: { min: 0.02, max: 0.5, step: 0.005 },
  states: { min: 3, max: 33, step: 1 },
} as const

function rangeKernel(radius: number) {
  return { shape: 'square', radius, center: true } as const
}

function clampedInterval([min, max]: Interval, limit: number): Interval {
  return [Math.min(min, limit), Math.min(max, limit)]
}

function intervalsOf(counts: readonly number[]): Interval[] {
  const sorted = [...new Set(counts)].sort((a, b) => a - b)
  const intervals: [number, number][] = []

  for (const count of sorted) {
    const last = intervals.at(-1)
    if (last && last[1] === count - 1) last[1] = count
    else intervals.push([count, count])
  }

  return intervals
}

function countsOf(intervals: readonly Interval[]): number[] {
  return intervals.flatMap(([min, max]) =>
    Array.from({ length: max - min + 1 }, (_, offset) => min + offset),
  )
}

export function toggledCounts(counts: readonly number[], count: number): number[] {
  return counts.includes(count) ? counts.filter((kept) => kept !== count) : [...counts, count]
}

export function squareSide(radius: number): number {
  return 2 * radius + 1
}

export function rangeNeighborTotal(radius: number): number {
  return neighborCount(rangeKernel(radius))
}

export function ruleSettings(rule: Rule): RuleSettings {
  const { kernel, growth } = rule
  if (growth.kind === 'gaussian') {
    const { mu, sigma } = growth
    const states = Number.isFinite(rule.states) ? rule.states : SHADES_LIMITS.states.max

    return { family: 'shades', radius: kernel.radius, mu, sigma, dt: rule.dt, states }
  }

  if (kernel.radius === 1) {
    return { family: 'cells', birth: countsOf(growth.birth), survive: countsOf(growth.survive) }
  }

  const [birth = [0, 0]] = growth.birth
  const [survive = [0, 0]] = growth.survive

  return { family: 'range', radius: kernel.radius, birth, survive }
}

export function ruleFamily(rule: Rule): RuleFamily {
  return ruleSettings(rule).family
}

export function ruleWithSettings(rule: Rule, settings: RuleSettings): Rule {
  switch (settings.family) {
    case 'cells':
      return {
        ...rule,
        kernel: { shape: 'square', radius: 1, center: false },
        growth: {
          kind: 'counts',
          birth: intervalsOf(settings.birth),
          survive: intervalsOf(settings.survive),
        },
      }
    case 'range': {
      const limit = rangeNeighborTotal(settings.radius)

      return {
        ...rule,
        kernel: rangeKernel(settings.radius),
        growth: {
          kind: 'counts',
          birth: [clampedInterval(settings.birth, limit)],
          survive: [clampedInterval(settings.survive, limit)],
        },
      }
    }
    case 'shades': {
      const { radius, mu, sigma, dt, states } = settings

      return {
        ...rule,
        kernel: { shape: 'ring', radius },
        growth: { kind: 'gaussian', mu, sigma },
        dt,
        states: states >= SHADES_LIMITS.states.max ? Number.POSITIVE_INFINITY : states,
      }
    }
  }
}
