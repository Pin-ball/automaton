import { kernelTaps } from '@src/engine/rules/kernel.ts'
import { presets } from '@src/engine/rules/presets.ts'
import type { Rule } from '@src/engine/rules/rule.ts'
import { validateRule } from '@src/engine/rules/rule.ts'
import { countsTable } from '@src/engine/rules/table.ts'
import { describe, expect, it } from 'vitest'

describe('kernelTaps', () => {
  it('gives Conway its 8 neighbors with unit weights', () => {
    const taps = kernelTaps(presets.conway.kernel, false)
    expect(taps).toHaveLength(8)
    expect(taps.every((tap) => tap.weight === 1)).toBe(true)
    expect(taps.some((tap) => tap.dx === 0 && tap.dy === 0)).toBe(false)
  })

  it('leaves the Lenia ring center empty and stays within its radius', () => {
    const taps = kernelTaps(presets.lenia.kernel, true)
    const { radius } = presets.lenia.kernel
    expect(taps.some((tap) => tap.dx === 0 && tap.dy === 0)).toBe(false)
    expect(taps.every((tap) => Math.hypot(tap.dx, tap.dy) < radius)).toBe(true)
  })
})

describe('countsTable', () => {
  it('encodes B3/S23', () => {
    const table = countsTable(8, [[3, 3]], [[2, 3]])
    expect(Array.from(table.slice(0, 9))).toEqual([0, 0, 0, 1, 0, 0, 0, 0, 0])
    expect(Array.from(table.slice(9))).toEqual([0, 0, 1, 1, 0, 0, 0, 0, 0])
  })
})

describe('validateRule', () => {
  it.each<[string, Rule]>([
    ['radius 0', { ...presets.conway, kernel: { shape: 'square', radius: 0, center: false } }],
    ['radius above the limit', { ...presets.lenia, kernel: { shape: 'ring', radius: 33 } }],
    ['an empty ring', { ...presets.lenia, kernel: { shape: 'ring', radius: 1 } }],
    ['dt of 0', { ...presets.lenia, dt: 0 }],
    ['fractional states', { ...presets.lenia, states: 2.5 }],
    ['a single state', { ...presets.lenia, states: 1 }],
    ['non-positive sigma', { ...presets.lenia, growth: { kind: 'gaussian', mu: 0.15, sigma: 0 } }],
    ['counts on a ring', { ...presets.conway, kernel: { shape: 'ring', radius: 5 } }],
    [
      'birth beyond the neighborhood',
      { ...presets.conway, growth: { kind: 'counts', birth: [[3, 9]], survive: [[2, 3]] } },
    ],
    ['an unknown edge', JSON.parse(JSON.stringify({ ...presets.conway, edge: 'mirror' }))],
    [
      'an unknown growth',
      JSON.parse(JSON.stringify({ ...presets.conway, growth: { kind: 'linear' } })),
    ],
  ])('rejects %s', (_, rule) => {
    expect(() => validateRule(rule)).toThrow(RangeError)
  })
})
