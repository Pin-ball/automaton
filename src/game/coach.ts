import type { CoachTarget, GameWorld } from '@src/game/worlds.ts'
import { worlds } from '@src/game/worlds.ts'

const PRAISE_IDS = ['niceOne', 'great', 'gotIt', 'perfect'] as const

type PraiseId = (typeof PRAISE_IDS)[number]

export type CoachLine =
  | { kind: 'intro' }
  | { kind: 'tour' }
  | { kind: 'task'; taskIndex: number; praise: PraiseId | null }

const PLAYABLE_TARGETS: readonly CoachTarget[] = ['board', 'controls']

function isFirstWorld(world: GameWorld): boolean {
  return world.id === worlds[0].id
}

export function taskBriefLines(taskIndex: number): CoachLine[] {
  return [{ kind: 'task', taskIndex, praise: null }]
}

export function introLines(world: GameWorld, isWorldCleared: boolean): CoachLine[] {
  if (isWorldCleared) return []

  const tour: CoachLine[] = isFirstWorld(world) ? [{ kind: 'tour' }] : []

  return [{ kind: 'intro' }, ...tour, ...taskBriefLines(0)]
}

export function nextTaskLines(completedTaskIndex: number, isWorldCleared: boolean): CoachLine[] {
  if (isWorldCleared) return []

  return [
    {
      kind: 'task',
      taskIndex: completedTaskIndex + 1,
      praise: PRAISE_IDS[completedTaskIndex % PRAISE_IDS.length] ?? null,
    },
  ]
}

export function lineFocus(world: GameWorld, line: CoachLine): readonly CoachTarget[] {
  switch (line.kind) {
    case 'intro':
      return isFirstWorld(world) ? ['board'] : ['kernel']
    case 'tour':
      return ['tasks', 'head']
    case 'task': {
      const target = world.tasks[line.taskIndex]?.target ?? 'board'

      return target === 'board' ? ['board'] : [target, 'board']
    }
  }
}

export function playableTargets(focus: readonly CoachTarget[]): CoachTarget[] {
  return focus.filter((target) => PLAYABLE_TARGETS.includes(target))
}
