import { playableTargets } from '@src/game/coach.ts'
import type { CoachTarget } from '@src/game/worlds.ts'
import { useEffect, useState } from 'react'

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
  messageCount: number
  isTyped: boolean
  isLastMessage: boolean
  playableTargets: readonly CoachTarget[]
  isActive: boolean
  nudgeCount: number
  queue: (messages: readonly CoachMessage[], delayMs: number) => void
  finishTyping: () => void
  advance: () => void
  close: () => void
  nudge: () => void
}

function isMotionReduced(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function startTyping(messages: readonly CoachMessage[], index: number): Dialogue {
  return { messages, index, isTyped: isMotionReduced() }
}

export function useCoach(onClosed: () => void, isSuspended: boolean): Coach {
  const [queued, setQueued] = useState<QueuedDialogue | null>(null)
  const [dialogue, setDialogue] = useState<Dialogue | null>(null)
  const [nudgeCount, setNudgeCount] = useState(0)
  const message = dialogue?.messages[dialogue.index] ?? null
  const messageCount = dialogue?.messages.length ?? 0
  const messageIndex = dialogue?.index ?? 0
  const isLastMessage = messageIndex === messageCount - 1

  useEffect(() => {
    if (!queued || isSuspended) return

    const timer = setTimeout(() => {
      setQueued(null)
      setDialogue(startTyping(queued.messages, 0))
    }, queued.delayMs)

    return () => clearTimeout(timer)
  }, [queued, isSuspended])

  function queue(messages: readonly CoachMessage[], delayMs: number) {
    setDialogue(null)
    setQueued({ messages, delayMs })
  }

  function finishTyping() {
    setDialogue((current) => (current ? { ...current, isTyped: true } : null))
  }

  function nudge() {
    setNudgeCount((count) => count + 1)
  }

  function close() {
    setQueued(null)
    setDialogue(null)
    onClosed()
  }

  function advance() {
    if (!dialogue) return

    if (!dialogue.isTyped) {
      finishTyping()
    } else if (dialogue.index < dialogue.messages.length - 1) {
      setDialogue(startTyping(dialogue.messages, dialogue.index + 1))
    } else {
      close()
    }
  }

  return {
    message,
    messageIndex,
    messageCount,
    isTyped: dialogue?.isTyped ?? false,
    isLastMessage,
    playableTargets: message && isLastMessage ? playableTargets(message.focus) : [],
    isActive: queued !== null || dialogue !== null,
    nudgeCount,
    queue,
    finishTyping,
    advance,
    close,
    nudge,
  }
}
