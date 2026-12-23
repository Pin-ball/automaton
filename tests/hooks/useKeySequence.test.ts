import { typedKeys } from '@src/hooks/useKeySequence.ts'
import { describe, expect, it } from 'vitest'

const SEQUENCE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown'] as const

function typeAll(keys: readonly string[]) {
  let typed: readonly string[] = []
  const matches: boolean[] = []
  for (const key of keys) {
    const result = typedKeys(typed, key, SEQUENCE)
    typed = result.keys
    matches.push(result.isMatched)
  }

  return matches
}

describe('key sequence', () => {
  it('matches the sequence even after stray or repeated keys, once per entry', () => {
    expect(typeAll(['a', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown'])).toEqual([
      false,
      false,
      false,
      false,
      false,
      true,
    ])
    expect(typeAll(['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowDown'])).not.toContain(
      true,
    )
  })
})
