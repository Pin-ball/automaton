import { coachKeyAction } from '@src/features/coach/coachKeyAction.ts'
import type { CoachTarget } from '@src/features/coach/coachTarget.ts'
import { describe, expect, it } from 'vitest'

describe('coach keys', () => {
  it.each<[string, boolean, CoachTarget[], string]>([
    ['Enter', false, [], 'advance'],
    ['Enter', true, [], 'consume'],
    [' ', false, [], 'nudge'],
    ['ArrowRight', false, ['board'], 'nudge'],
    [' ', false, ['controls', 'board'], 'handOver'],
    ['Escape', false, [], 'ignore'],
  ])('maps %j (repeat: %s) with playable %j to %s', (key, repeat, playableTargets, action) => {
    const event = { key, repeat, altKey: false, ctrlKey: false, metaKey: false }

    expect(coachKeyAction(event, playableTargets)).toBe(action)
  })
})
