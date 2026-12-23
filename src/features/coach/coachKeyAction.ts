import type { CoachTarget } from '@src/features/coach/coachTarget.ts'
import type { ModifierKeys } from '@src/ui/keyboard.ts'
import { hasModifier } from '@src/ui/keyboard.ts'

type CoachKeyAction = 'advance' | 'handOver' | 'nudge' | 'consume' | 'ignore'

type CoachKeyEvent = Pick<KeyboardEvent, 'key' | 'repeat'> & ModifierKeys

const GAME_KEYS = new Set([' ', 'ArrowRight'])

export function coachKeyAction(
  event: CoachKeyEvent,
  playableTargets: readonly CoachTarget[],
): CoachKeyAction {
  const isEnter = event.key === 'Enter'

  if (!isEnter && !GAME_KEYS.has(event.key)) return 'ignore'
  if (event.repeat || hasModifier(event)) return 'consume'
  if (isEnter) return 'advance'

  return playableTargets.includes('controls') ? 'handOver' : 'nudge'
}
