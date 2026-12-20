import type { CoachTarget } from '@src/game/worlds.ts'

type CoachKeyAction = 'advance' | 'handOver' | 'block' | 'consume' | 'ignore'

type CoachKeyEvent = Pick<KeyboardEvent, 'key' | 'repeat' | 'altKey' | 'ctrlKey' | 'metaKey'>

const GAME_KEYS = new Set([' ', 'ArrowRight'])

export function hasModifier(event: CoachKeyEvent): boolean {
  return event.altKey || event.ctrlKey || event.metaKey
}

export function coachKeyAction(
  event: CoachKeyEvent,
  playableTargets: readonly CoachTarget[],
): CoachKeyAction {
  const isEnter = event.key === 'Enter'
  if (!isEnter && !GAME_KEYS.has(event.key)) return 'ignore'
  if (event.repeat || hasModifier(event)) return 'consume'
  if (isEnter) return 'advance'

  return playableTargets.includes('controls') ? 'handOver' : 'block'
}
