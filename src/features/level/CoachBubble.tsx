import type { BubblePlacement, BubbleSide } from '@src/features/level/bubblePlacement.ts'
import { LumaAvatar } from '@src/features/level/LumaAvatar.tsx'
import type { Coach } from '@src/features/level/useCoach.ts'
import { Button } from '@src/ui/Button.tsx'
import { cn } from '@src/ui/cn.ts'
import { FixedWidthLabel } from '@src/ui/FixedWidthLabel.tsx'
import { Kbd } from '@src/ui/Kbd.tsx'
import type { CSSProperties, Ref } from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

type CoachBubbleProps = {
  coach: Coach
  isSuspended: boolean
  placement: BubblePlacement | null
  isPlacementCurrent: boolean
  ref: Ref<HTMLDivElement>
}

type TypedTextProps = {
  text: string
  isTyped: boolean
  isSuspended: boolean
  onTyped: () => void
}

const TYPING_INTERVAL_MS = 22
const CHARACTERS_PER_INTERVAL = 2
const ARROW_HALF_LENGTH_PX = 10
const ARROW_HALF_WIDTH_PX = 6

const ARROW_ROTATIONS: Record<BubbleSide, string> = {
  left: 'rotate-0',
  right: 'rotate-180',
  above: 'rotate-90',
  below: '-rotate-90',
}

function arrowStyle(side: BubbleSide, offset: number): CSSProperties {
  switch (side) {
    case 'left':
      return { left: '100%', top: offset - ARROW_HALF_LENGTH_PX }
    case 'right':
      return { right: '100%', top: offset - ARROW_HALF_LENGTH_PX }
    case 'above':
      return { top: '100%', left: offset - ARROW_HALF_WIDTH_PX }
    case 'below':
      return { bottom: '100%', left: offset - ARROW_HALF_WIDTH_PX }
  }
}

function BubbleArrow({ side, offset }: { side: BubbleSide; offset: number }) {
  return (
    <svg
      viewBox="0 0 3 5"
      shapeRendering="crispEdges"
      className={cn('absolute h-5 w-3', ARROW_ROTATIONS[side])}
      style={arrowStyle(side, offset)}
      aria-hidden
    >
      <g fill="var(--color-yellow)">
        <rect x={0} y={0} width={1} height={5} />
        <rect x={1} y={1} width={1} height={3} />
        <rect x={2} y={2} width={1} height={1} />
      </g>
    </svg>
  )
}

function TypedText({ text, isTyped, isSuspended, onTyped }: TypedTextProps) {
  const [typedLength, setTypedLength] = useState(0)
  const notifyTyped = useEffectEvent(onTyped)

  useEffect(() => {
    if (isTyped || isSuspended) return
    if (typedLength >= text.length) {
      notifyTyped()
      return
    }

    const timer = setTimeout(
      () => setTypedLength(typedLength + CHARACTERS_PER_INTERVAL),
      TYPING_INTERVAL_MS,
    )

    return () => clearTimeout(timer)
  }, [text, typedLength, isTyped, isSuspended])

  return (
    <span className="absolute inset-x-3.5 top-3" aria-hidden>
      {isTyped ? text : text.slice(0, typedLength)}
    </span>
  )
}

export function CoachBubble({
  coach,
  isSuspended,
  placement,
  isPlacementCurrent,
  ref,
}: CoachBubbleProps) {
  const { t } = useTranslation()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const { message, nudgeCount } = coach
  const [hasAppeared, setHasAppeared] = useState(false)
  const shownPlacement = hasAppeared || isPlacementCurrent ? placement : null
  const isPlaced = shownPlacement !== null

  useEffect(() => {
    if (isPlaced) setHasAppeared(true)
  }, [isPlaced])

  useEffect(() => {
    if (message && isPlaced) buttonRef.current?.focus({ preventScroll: true })
  }, [message, isPlaced])

  useEffect(() => {
    if (nudgeCount === 0) return

    for (const animation of buttonRef.current?.getAnimations() ?? []) {
      animation.currentTime = 0
      animation.play()
    }
  }, [nudgeCount])

  if (!message) return null

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={t('coach.name')}
      className={cn(
        'fixed z-50 w-[min(400px,calc(100vw-24px))]',
        hasAppeared &&
          'transition-[left,top] duration-200 ease-[steps(4)] motion-reduce:transition-none',
      )}
      style={
        shownPlacement
          ? { left: shownPlacement.x, top: shownPlacement.y }
          : { left: 0, top: 0, visibility: 'hidden' }
      }
    >
      {shownPlacement && (
        <BubbleArrow side={shownPlacement.side} offset={shownPlacement.arrowOffset} />
      )}
      <div className="pixel-corners-md bg-panel shadow-panel-highlighted flex flex-col gap-2.5 px-4.5 py-3.5">
        <header className="flex items-center gap-2.5">
          <LumaAvatar isHappy={message.praise !== null} isBlinking />
          <b className="pixel-corners-sm bg-cyan text-shade tracking-caps px-2.5 py-0.5 text-xs uppercase">
            {t('coach.name')}
          </b>
          {coach.messageCount > 1 && (
            <span className="text-foreground-dim ml-auto font-mono text-lg">
              {t('coach.messageCount', {
                current: coach.messageIndex + 1,
                total: coach.messageCount,
              })}
            </span>
          )}
        </header>
        {message.praise && <small className="text-cyan text-sm">{message.praise}</small>}
        {message.title && <b className="text-yellow">{message.title}</b>}
        <p className="pixel-corners-md bg-panel-inset relative px-3.5 py-3 font-mono text-lg leading-tight">
          <span className="invisible">{message.text}</span>
          <TypedText
            key={`${coach.messageIndex}:${message.text}`}
            text={message.text}
            isTyped={coach.isTyped}
            isSuspended={isSuspended}
            onTyped={coach.finishTyping}
          />
        </p>
        <footer className="flex items-center justify-end gap-3">
          <Button
            ref={buttonRef}
            className={cn(nudgeCount > 0 && 'animate-nudge motion-reduce:animate-none')}
            onClick={coach.advance}
          >
            <FixedWidthLabel
              labels={[t('coach.next'), t('coach.gotIt')]}
              label={coach.isLastMessage ? t('coach.gotIt') : t('coach.next')}
            />
            <Kbd>{t('coach.enterKey')}</Kbd>
          </Button>
        </footer>
      </div>
    </div>
  )
}
