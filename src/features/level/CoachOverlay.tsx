import type { ScreenRect, ScreenSize } from '@src/features/level/bubblePlacement.ts'
import { placeBubble } from '@src/features/level/bubblePlacement.ts'
import { CoachBubble } from '@src/features/level/CoachBubble.tsx'
import { coachKeyAction } from '@src/features/level/coachKeyAction.ts'
import { findCoachTarget } from '@src/features/level/coachTarget.ts'
import type { Coach, CoachMessage } from '@src/features/level/useCoach.ts'
import type { CoachTarget } from '@src/game/worlds.ts'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

type CoachOverlayProps = { coach: Coach; isSuspended: boolean }

type MeasuredBubble = { message: CoachMessage; size: ScreenSize }

type FramedTarget = { target: CoachTarget; box: ScreenRect }

type Layout = { focusKey: string; frames: readonly FramedTarget[]; viewport: ScreenSize }

const FRAME_PADDING_PX = 3
const HOLE_CORNER_PX = 3

function framedTargets(focus: readonly CoachTarget[]): FramedTarget[] {
  return focus.flatMap((target) => {
    const element = findCoachTarget(target)
    if (!element) return []

    const bounds = element.getBoundingClientRect()

    return [
      {
        target,
        box: {
          x: bounds.left - FRAME_PADDING_PX,
          y: bounds.top - FRAME_PADDING_PX,
          width: bounds.width + 2 * FRAME_PADDING_PX,
          height: bounds.height + 2 * FRAME_PADDING_PX,
        },
      },
    ]
  })
}

function layoutKey({ frames, viewport }: Layout): string {
  const sizes = frames.map(({ box: { x, y, width, height } }) =>
    [x, y, width, height].map(Math.round).join(','),
  )

  return `${viewport.width}x${viewport.height}|${sizes.join('|')}`
}

function holePath({ x, y, width, height }: ScreenRect): string {
  const c = HOLE_CORNER_PX
  const right = x + width
  const bottom = y + height
  const points = [
    [x, y + 2 * c],
    [x + c, y + 2 * c],
    [x + c, y + c],
    [x + 2 * c, y + c],
    [x + 2 * c, y],
    [right - 2 * c, y],
    [right - 2 * c, y + c],
    [right - c, y + c],
    [right - c, y + 2 * c],
    [right, y + 2 * c],
    [right, bottom - 2 * c],
    [right - c, bottom - 2 * c],
    [right - c, bottom - c],
    [right - 2 * c, bottom - c],
    [right - 2 * c, bottom],
    [x + 2 * c, bottom],
    [x + 2 * c, bottom - c],
    [x + c, bottom - c],
    [x + c, bottom - 2 * c],
    [x, bottom - 2 * c],
  ]

  return `M${points.map(([px, py]) => `${px} ${py}`).join('L')}Z`
}

function repeatEveryFrame(onFrame: () => void): () => void {
  let frame = 0
  const repeat = () => {
    onFrame()
    frame = requestAnimationFrame(repeat)
  }
  frame = requestAnimationFrame(repeat)

  return () => cancelAnimationFrame(frame)
}

function isInsideTargets(targets: readonly CoachTarget[], node: EventTarget | null): boolean {
  if (!(node instanceof Node)) return false

  return targets.some((target) => findCoachTarget(target)?.contains(node) ?? false)
}

export function CoachOverlay({ coach, isSuspended }: CoachOverlayProps) {
  const bubbleRef = useRef<HTMLDivElement>(null)
  const [trackedLayout, setTrackedLayout] = useState<Layout | null>(null)
  const [measuredBubble, setMeasuredBubble] = useState<MeasuredBubble | null>(null)
  const { message } = coach
  const focus = message?.focus ?? []
  const focusKey = focus.join(',')
  const isPlayable = coach.playableTargets.length > 0
  const isLayoutCurrent = trackedLayout?.focusKey === focusKey
  const layout = isLayoutCurrent ? trackedLayout : null
  const boxes = layout?.frames.map(({ box }) => box) ?? []
  const placement =
    trackedLayout && measuredBubble
      ? placeBubble(
          trackedLayout.frames.map(({ box }) => box),
          measuredBubble.size,
          trackedLayout.viewport,
        )
      : null
  const isPlacementCurrent = isLayoutCurrent && measuredBubble?.message === message

  const trackTargets = useEffectEvent(() => {
    const next = {
      focusKey,
      frames: framedTargets(focus),
      viewport: { width: window.innerWidth, height: window.innerHeight },
    }
    if (!layout || layoutKey(layout) !== layoutKey(next)) setTrackedLayout(next)
  })

  useEffect(() => {
    if (!focusKey) return

    return repeatEveryFrame(trackTargets)
  }, [focusKey])

  useEffect(() => {
    const bubble = bubbleRef.current
    if (!bubble || !message) return

    const observer = new ResizeObserver(() => {
      setMeasuredBubble({
        message,
        size: { width: bubble.offsetWidth, height: bubble.offsetHeight },
      })
    })
    observer.observe(bubble)

    return () => observer.disconnect()
  }, [message])

  const onPointerDown = useEffectEvent((event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary) return

    if (isInsideTargets(coach.playableTargets, event.target)) coach.close()
  })

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    switch (coachKeyAction(event, coach.playableTargets)) {
      case 'handOver':
        coach.close()
        break
      case 'advance':
        event.preventDefault()
        event.stopPropagation()
        coach.advance()
        break
      case 'block':
        event.preventDefault()
        event.stopPropagation()
        coach.nudge()
        break
      case 'consume':
        event.preventDefault()
        event.stopPropagation()
        break
      case 'ignore':
        break
    }
  })

  useEffect(() => {
    if (!coach.isActive || isSuspended) return

    window.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('keydown', onKeyDown, true)

    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('keydown', onKeyDown, true)
    }
  }, [coach.isActive, isSuspended])

  const viewport = layout?.viewport ?? { width: 0, height: 0 }
  const frames = layout?.frames ?? []

  return (
    <>
      <p className="sr-only" aria-live="polite">
        {message && [message.praise, message.title, message.text].filter(Boolean).join(' ')}
      </p>
      {coach.isActive && !message && <div className="fixed inset-0 z-40" />}
      {message && (
        <>
          <svg
            className="pointer-events-none fixed inset-0 z-30 size-full"
            viewBox={`0 0 ${viewport.width} ${viewport.height}`}
            aria-hidden
          >
            <path
              className="fill-overlay pointer-events-auto cursor-not-allowed"
              fillRule="evenodd"
              d={`M0 0H${viewport.width}V${viewport.height}H0Z${boxes.map(holePath).join('')}`}
              onPointerDown={coach.nudge}
            />
          </svg>
          {!isPlayable && (
            <div className="fixed inset-0 z-40 cursor-not-allowed" onPointerDown={coach.nudge} />
          )}
          {frames.map(({ target, box }) => (
            <i
              key={`${coach.messageIndex}:${message.text}:${target}`}
              className="pixel-corners-md inset-ring-yellow animate-frame-blink pointer-events-none fixed z-40 inset-ring-3 motion-reduce:animate-none"
              style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
            />
          ))}
          <CoachBubble
            ref={bubbleRef}
            coach={coach}
            isSuspended={isSuspended}
            placement={placement}
            isPlacementCurrent={isPlacementCurrent}
          />
        </>
      )}
    </>
  )
}
