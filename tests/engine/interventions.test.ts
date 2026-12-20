import { presets } from '@src/engine/rules/presets.ts'
import type { Rule } from '@src/engine/rules/rule.ts'
import { ADAPTATION } from '@src/engine/shaders/defines.ts'
import { adaptationPasses } from '@src/engine/world/adaptation.ts'
import { describe, expect, it } from 'vitest'

describe('adaptationPasses', () => {
  function recipe(from: Rule, to: Rule): string[] {
    const names = Object.fromEntries(Object.entries(ADAPTATION).map(([name, code]) => [code, name]))
    return adaptationPasses(from, to).map((pass) => names[pass.uKind] ?? '?')
  }

  it.each<[string, Rule, Rule, string[]]>([
    ['Conway to Bosco', presets.conway, presets.bosco, ['thicken']],
    ['Bosco to Conway', presets.bosco, presets.conway, ['thin']],
    ['Bosco to Lenia', presets.bosco, presets.lenia, ['soften']],
    ['Lenia to Bosco', presets.lenia, presets.bosco, ['threshold']],
    ['Conway to Lenia', presets.conway, presets.lenia, ['thicken', 'soften']],
    ['Lenia to Conway', presets.lenia, presets.conway, ['threshold', 'thin']],
    ['a parameter tweak', presets.lenia, { ...presets.lenia, dt: 0.05 }, []],
    ['finite states to continuous', { ...presets.lenia, states: 9 }, presets.lenia, []],
    [
      'a much larger Lenia ring',
      presets.lenia,
      { ...presets.lenia, kernel: { shape: 'ring', radius: 32 } },
      ['threshold', 'thicken', 'soften'],
    ],
  ])('adapts %s', (_, from, to, expected) => {
    expect(recipe(from, to)).toEqual(expected)
  })
})
