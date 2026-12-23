import type { LevelCoachTarget } from '@src/game/worlds.ts'

export type CoachTarget = LevelCoachTarget | 'freeArea' | 'tools' | 'stampTool'

const PLAYABLE_TARGETS: readonly CoachTarget[] = ['board', 'controls']

export function coachTargetProps(target: CoachTarget) {
  return { 'data-coach-target': target }
}

export function findCoachTarget(target: CoachTarget): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-coach-target="${target}"]`)
}

export function playableTargets(focus: readonly CoachTarget[]): CoachTarget[] {
  return focus.filter((target) => PLAYABLE_TARGETS.includes(target))
}
