import { placeBubble } from '@src/features/coach/bubblePlacement.ts'
import { CoachBubble } from '@src/features/coach/CoachBubble.tsx'
import { coachKeyAction } from '@src/features/coach/coachKeyAction.ts'
import type { CoachTarget } from '@src/features/coach/coachTarget.ts'
import { findCoachTarget } from '@src/features/coach/coachTarget.ts'
import type { Coach, CoachMessage } from '@src/features/coach/useCoach.ts'
import { repeatEveryFrame } from '@src/ui/repeatEveryFrame.ts'
import type { ScreenRect, ScreenSize } from '@src/ui/screen.ts'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

type CoachOverlayProps<Line> = { coach: Coach<Line>; isSuspended: boolean }

type MeasuredBubble = { message: CoachMessage; size: ScreenSize }

type FramedTarget = { target: CoachTarget; rect: ScreenRect }

type TargetLayout = { focusKey: string; frames: readonly FramedTarget[]; viewport: ScreenSize }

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
        rect: {
          x: bounds.left - FRAME_PADDING_PX,
          y: bounds.top - FRAME_PADDING_PX,
          width: bounds.width + 2 * FRAME_PADDING_PX,
          height: bounds.height + 2 * FRAME_PADDING_PX,
        },
      },
    ]
  })
}

function frameRects(layout: TargetLayout | null): ScreenRect[] {
  return layout?.frames.map(({ rect }) => rect) ?? []
}

function layoutKey(layout: TargetLayout): string {
  const { width, height } = layout.viewport
  const rects = frameRects(layout).map(({ x, y, width, height }) =>
    [x, y, width, height].map(Math.round).join(','),
  )

  return `${width}x${height}|${rects.join('|')}`
}

function holePath({ x, y, width, height }: ScreenRect): string {
  const corner = HOLE_CORNER_PX
  const right = x + width
  const bottom = y + height
  const points = [
    [x, y + 2 * corner],
    [x + corner, y + 2 * corner],
    [x + corner, y + corner],
    [x + 2 * corner, y + corner],
    [x + 2 * corner, y],
    [right - 2 * corner, y],
    [right - 2 * corner, y + corner],
    [right - corner, y + corner],
    [right - corner, y + 2 * corner],
    [right, y + 2 * corner],
    [right, bottom - 2 * corner],
    [right - corner, bottom - 2 * corner],
    [right - corner, bottom - corner],
    [right - 2 * corner, bottom - corner],
    [right - 2 * corner, bottom],
    [x + 2 * corner, bottom],
    [x + 2 * corner, bottom - corner],
    [x + corner, bottom - corner],
    [x + corner, bottom - 2 * corner],
    [x, bottom - 2 * corner],
  ]

  return `M${points.map(([px, py]) => `${px} ${py}`).join('L')}Z`
}

function consume(event: KeyboardEvent) {
  event.preventDefault()
  event.stopPropagation()
}

function isInsideTargets(targets: readonly CoachTarget[], node: EventTarget | null): boolean {
  if (!(node instanceof Node)) return false

  return targets.some((target) => findCoachTarget(target)?.contains(node) ?? false)
}

export function CoachOverlay<Line>({ coach, isSuspended }: CoachOverlayProps<Line>) {
  const bubbleRef = useRef<HTMLDivElement>(null)
  const [trackedLayout, setTrackedLayout] = useState<TargetLayout | null>(null)
  const [measuredBubble, setMeasuredBubble] = useState<MeasuredBubble | null>(null)
  const { message } = coach
  const focus = message?.focus ?? []
  const focusKey = focus.join(',')
  const isPlayable = coach.playableTargets.length > 0
  const isLayoutCurrent = trackedLayout?.focusKey === focusKey
  const layout = isLayoutCurrent ? trackedLayout : null
  const frames = layout?.frames ?? []
  const viewport = layout?.viewport ?? { width: 0, height: 0 }
  const placement =
    trackedLayout && measuredBubble
      ? placeBubble(frameRects(trackedLayout), measuredBubble.size, trackedLayout.viewport)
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
    if (!focusKey || isSuspended) return

    return repeatEveryFrame(trackTargets)
  }, [focusKey, isSuspended])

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

    if (isInsideTargets(coach.playableTargets, event.target)) coach.handOver()
  })

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    switch (coachKeyAction(event, coach.playableTargets)) {
      case 'handOver':
        coach.handOver()
        break
      case 'advance':
        consume(event)
        coach.advance()
        break
      case 'nudge':
        consume(event)
        coach.nudge()
        break
      case 'consume':
        consume(event)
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

  return (
    <>
      <p className="sr-only" aria-live="polite">
        {message && [message.praise, message.title, message.text].filter(Boolean).join(' ')}
      </p>
      {coach.isActive && !message && !isSuspended && <div className="fixed inset-0 z-40" />}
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
              d={`M0 0H${viewport.width}V${viewport.height}H0Z${frameRects(layout).map(holePath).join('')}`}
              onPointerDown={coach.nudge}
            />
          </svg>
          {!isPlayable && (
            <div className="fixed inset-0 z-40 cursor-not-allowed" onPointerDown={coach.nudge} />
          )}
          {frames.map(({ target, rect }) => (
            <i
              key={`${coach.messageKey}:${target}`}
              className="pixel-corners-md inset-ring-yellow animate-frame-blink pointer-events-none fixed z-40 inset-ring-3 motion-reduce:animate-none"
              style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}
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
