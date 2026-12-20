import { readFileSync } from 'node:fs'
import { cn } from '@src/ui/cn.ts'
import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('../../src/styles/index.css', import.meta.url), 'utf8')

function tokens(namespace: string) {
  const names = css.matchAll(new RegExp(`^\\s*--${namespace}-([a-z]+(?:-[a-z]+)*):`, 'gm'))
  return [...names].flatMap(([, name]) => (name && !name.startsWith('shadow-') ? [name] : []))
}

describe('cn', () => {
  it('lets later classes override conflicting ones', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4')
  })

  it.each(tokens('text'))('keeps the text-%s size next to a text color', (name) => {
    expect(cn(`text-${name}`, 'text-yellow')).toBe(`text-${name} text-yellow`)
  })

  it.each(tokens('shadow'))('keeps the shadow-%s shadow next to a shadow color', (name) => {
    expect(cn(`shadow-${name}`, 'shadow-coral')).toBe(`shadow-${name} shadow-coral`)
  })

  it('drops falsy values', () => {
    expect(cn('base', false && 'hidden', undefined, { active: true, idle: false })).toBe(
      'base active',
    )
  })
})
