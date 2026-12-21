import type { Coach, CoachMessage } from '@src/features/level/useCoach.ts'
import { useCoach } from '@src/features/level/useCoach.ts'
import type { LevelGame } from '@src/features/level/useLevelGame.ts'
import type { CoachLine } from '@src/game/coach.ts'
import { introLines, lineFocus, nextTaskLines, taskBriefLines } from '@src/game/coach.ts'
import { isWorldCleared, progressStore } from '@src/game/progress.ts'
import type { GameWorld } from '@src/game/worlds.ts'
import { useStoreValue } from '@src/runtime/react/useStoreState.ts'
import { useEffect, useEffectEvent, useRef } from 'react'
import { useTranslation } from 'react-i18next'

type CoachedGame = Pick<LevelGame, 'level' | 'hold' | 'start'>

type LevelCoach = { coach: Coach; askLuma: () => void }

const INTRO_DELAY_MS = 480
const NEXT_TASK_DELAY_MS = 700

export function useLevelCoach(
  world: GameWorld,
  game: CoachedGame | null,
  isSuspended: boolean,
): LevelCoach {
  const { t } = useTranslation()
  const releaseGame = useRef<(() => void) | null>(null)
  const coach = useCoach(onHandedOver, isSuspended)
  const taskIndex = useStoreValue(game?.level ?? null, (state) => state.taskIndex, 0)

  function coachMessage(line: CoachLine): CoachMessage | null {
    const focus = lineFocus(world, line)

    switch (line.kind) {
      case 'intro':
        return { text: t(`worlds.${world.id}.intro`), focus, praise: null, title: null }
      case 'tour':
        return { text: t('coach.tour'), focus, praise: null, title: null }
      case 'task': {
        const task = world.tasks[line.taskIndex]
        if (!task) return null

        return {
          text: t(`tasks.${task.id}.instruction`),
          focus,
          praise: line.praise
            ? t('coach.praise', { praise: t(`coach.praises.${line.praise}`) })
            : null,
          title: t('coach.taskTitle', {
            number: line.taskIndex + 1,
            total: world.tasks.length,
            label: t(`tasks.${task.id}.label`),
          }),
        }
      }
    }
  }

  function holdGame() {
    if (game && !releaseGame.current) releaseGame.current = game.hold()
  }

  function onHandedOver() {
    releaseGame.current?.()
    releaseGame.current = null
    game?.start()
  }

  function coachMessages(lines: readonly CoachLine[]): CoachMessage[] {
    return lines.flatMap((line) => coachMessage(line) ?? [])
  }

  function queueLines(lines: readonly CoachLine[], delayMs: number) {
    const messages = coachMessages(lines)
    if (messages.length === 0) return

    holdGame()
    coach.queue(messages, delayMs)
  }

  function isCleared(): boolean {
    return isWorldCleared(progressStore.getState(), world.id)
  }

  const queueIntro = useEffectEvent(() => {
    const messages = coachMessages(introLines(world, isCleared()))

    coach.queue(messages, messages.length > 0 ? INTRO_DELAY_MS : 0)
  })

  const queueNextTask = useEffectEvent((completedTaskIndex: number) => {
    queueLines(nextTaskLines(completedTaskIndex, isCleared()), NEXT_TASK_DELAY_MS)
  })

  useEffect(() => {
    if (game) queueIntro()
  }, [game])

  useEffect(() => {
    if (taskIndex > 0 && taskIndex < world.tasks.length) queueNextTask(taskIndex - 1)
  }, [taskIndex, world])

  return {
    coach,
    askLuma: () => {
      if (!coach.isActive) queueLines(taskBriefLines(taskIndex), 0)
    },
  }
}
