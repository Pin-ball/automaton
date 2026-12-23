import type { CoachTarget } from '@src/features/coach/coachTarget.ts'
import { playableTargets } from '@src/features/coach/coachTarget.ts'
import { REDUCED_MOTION_QUERY } from '@src/hooks/useIsMotionReduced.ts'
import { useEffect, useEffectEvent, useState } from 'react'

export type CoachMessage = {
  text: string
  focus: readonly CoachTarget[]
  praise: string | null
  title: string | null
}

export const INTRO_DELAY_MS = 480

type Dialogue<Line> = { lines: readonly Line[]; index: number; isTyped: boolean }

type QueuedDialogue<Line> = { lines: readonly Line[]; delayMs: number }

export type Coach<Line> = {
  message: CoachMessage | null
  messageIndex: number
  messageKey: string
  messageCount: number
  isTyped: boolean
  isLastMessage: boolean
  playableTargets: readonly CoachTarget[]
  isActive: boolean
  nudgeCount: number
  queue: (lines: readonly Line[], delayMs: number) => void
  finishTyping: () => void
  advance: () => void
  handOver: () => void
  nudge: () => void
}

function isMotionReduced(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

function dialogueAt<Line>(lines: readonly Line[], index: number): Dialogue<Line> {
  return { lines, index, isTyped: isMotionReduced() }
}

export function useCoach<Line>(
  describe: (line: Line) => CoachMessage | null,
  onHandedOver: () => void,
  isSuspended: boolean,
): Coach<Line> {
  const [queued, setQueued] = useState<QueuedDialogue<Line> | null>(null)
  const [dialogue, setDialogue] = useState<Dialogue<Line> | null>(null)
  const [nudgeCount, setNudgeCount] = useState(0)
  const line = dialogue?.lines[dialogue.index]
  const message = line ? describe(line) : null
  const messageCount = dialogue?.lines.length ?? 0
  const messageIndex = dialogue?.index ?? 0
  const isLastMessage = messageIndex === messageCount - 1

  function queue(lines: readonly Line[], delayMs: number) {
    setDialogue(null)
    setNudgeCount(0)
    setQueued({ lines: lines.filter((queuedLine) => describe(queuedLine) !== null), delayMs })
  }

  function finishTyping() {
    setDialogue((current) => (current ? { ...current, isTyped: true } : null))
  }

  function nudge() {
    setNudgeCount((count) => count + 1)
  }

  function handOver() {
    setQueued(null)
    setDialogue(null)
    onHandedOver()
  }

  function advance() {
    if (!dialogue) return

    if (!dialogue.isTyped) {
      finishTyping()
    } else if (dialogue.index < dialogue.lines.length - 1) {
      setDialogue(dialogueAt(dialogue.lines, dialogue.index + 1))
    } else {
      handOver()
    }
  }

  const showQueued = useEffectEvent((lines: readonly Line[]) => {
    if (lines.length === 0) {
      handOver()
    } else {
      setQueued(null)
      setDialogue(dialogueAt(lines, 0))
    }
  })

  useEffect(() => {
    if (!queued || isSuspended) return

    const timer = setTimeout(() => showQueued(queued.lines), queued.delayMs)

    return () => clearTimeout(timer)
  }, [queued, isSuspended])

  return {
    message,
    messageIndex,
    messageKey: `${messageIndex}:${message?.text ?? ''}`,
    messageCount,
    isTyped: dialogue?.isTyped ?? false,
    isLastMessage,
    playableTargets: message && isLastMessage ? playableTargets(message.focus) : [],
    isActive: queued !== null || dialogue !== null,
    nudgeCount,
    queue,
    finishTyping,
    advance,
    handOver,
    nudge,
  }
}
