import type { CoachTarget } from '@src/game/worlds.ts'

export function coachTargetProps(target: CoachTarget) {
  return { 'data-coach-target': target }
}

export function findCoachTarget(target: CoachTarget): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-coach-target="${target}"]`)
}
