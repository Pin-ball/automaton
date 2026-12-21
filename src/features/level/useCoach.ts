import { playableTargets } from '@src/game/coach.ts'
import type { CoachTarget } from '@src/game/worlds.ts'
import { REDUCED_MOTION_QUERY } from '@src/hooks/useIsMotionReduced.ts'
import { useEffect, useEffectEvent, useState } from 'react'

export type CoachMessage = {
  text: string
  focus: readonly CoachTarget[]
  praise: string | null
  title: string | null
}

type Dialogue = { messages: readonly CoachMessage[]; index: number; isTyped: boolean }

type QueuedDialogue = { messages: readonly CoachMessage[]; delayMs: number }

export type Coach = {
  message: CoachMessage | null
  messageIndex: number
  messageKey: string
  messageCount: number
  isTyped: boolean
  isLastMessage: boolean
  playableTargets: readonly CoachTarget[]
  isActive: boolean
  nudgeCount: number
  queue: (messages: readonly CoachMessage[], delayMs: number) => void
  finishTyping: () => void
  advance: () => void
  handOver: () => void
  nudge: () => void
}

function isMotionReduced(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

function dialogueAt(messages: readonly CoachMessage[], index: number): Dialogue {
  return { messages, index, isTyped: isMotionReduced() }
}

export function useCoach(onHandedOver: () => void, isSuspended: boolean): Coach {
  const [queued, setQueued] = useState<QueuedDialogue | null>(null)
  const [dialogue, setDialogue] = useState<Dialogue | null>(null)
  const [nudgeCount, setNudgeCount] = useState(0)
  const message = dialogue?.messages[dialogue.index] ?? null
  const messageCount = dialogue?.messages.length ?? 0
  const messageIndex = dialogue?.index ?? 0
  const isLastMessage = messageIndex === messageCount - 1

  function queue(messages: readonly CoachMessage[], delayMs: number) {
    setDialogue(null)
    setNudgeCount(0)
    setQueued({ messages, delayMs })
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
    } else if (dialogue.index < dialogue.messages.length - 1) {
      setDialogue(dialogueAt(dialogue.messages, dialogue.index + 1))
    } else {
      handOver()
    }
  }

  const showQueued = useEffectEvent((messages: readonly CoachMessage[]) => {
    if (messages.length === 0) {
      handOver()
    } else {
      setQueued(null)
      setDialogue(dialogueAt(messages, 0))
    }
  })

  useEffect(() => {
    if (!queued || isSuspended) return

    const timer = setTimeout(() => showQueued(queued.messages), queued.delayMs)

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
