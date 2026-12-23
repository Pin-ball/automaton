import { Kbd } from '@src/ui/Kbd.tsx'
import type { FocusEvent, PointerEvent, ReactNode } from 'react'
import { createContext, use, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'

export type TooltipContent = { label: string; shortcut?: string }

type ShownTooltip = TooltipContent & { ownerId: string; anchor: DOMRect }

type TooltipControls = {
  show: (ownerId: string, anchor: Element, content: TooltipContent) => void
  refresh: (ownerId: string, content: TooltipContent) => void
  hide: () => void
  release: (ownerId: string) => void
}

const TOOLTIP_DELAY_MS = 600
const TOOLTIP_GRACE_MS = 300
const TOOLTIP_GAP_PX = 10
const VIEWPORT_MARGIN_PX = 6

const TooltipContext = createContext<TooltipControls | null>(null)

function tooltipPosition(anchor: DOMRect, width: number, height: number) {
  const isAnchorOnLeft = anchor.left + anchor.width / 2 < window.innerWidth / 2
  const left = isAnchorOnLeft ? anchor.right + TOOLTIP_GAP_PX : anchor.left - TOOLTIP_GAP_PX - width
  const top = anchor.top + anchor.height / 2 - height / 2

  return {
    left: Math.max(
      VIEWPORT_MARGIN_PX,
      Math.min(window.innerWidth - width - VIEWPORT_MARGIN_PX, left),
    ),
    top: Math.max(VIEWPORT_MARGIN_PX, top),
  }
}

export function TooltipProvider({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<ShownTooltip | null>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const isShown = useRef(false)
  const hiddenAtMs = useRef(Number.NEGATIVE_INFINITY)
  const activeOwnerId = useRef<string | null>(null)

  const [controls] = useState<TooltipControls>(() => {
    const hide = () => {
      window.clearTimeout(timer.current)
      if (isShown.current) hiddenAtMs.current = performance.now()
      isShown.current = false
      activeOwnerId.current = null
      setShown(null)
    }

    return {
      show: (ownerId, anchor, content) => {
        window.clearTimeout(timer.current)
        activeOwnerId.current = ownerId
        const bounds = anchor.getBoundingClientRect()
        const reveal = () => {
          isShown.current = true
          setShown({ ...content, ownerId, anchor: bounds })
        }
        const isWarm = isShown.current || performance.now() - hiddenAtMs.current < TOOLTIP_GRACE_MS

        if (isWarm) reveal()
        else timer.current = window.setTimeout(reveal, TOOLTIP_DELAY_MS)
      },
      refresh: (ownerId, content) => {
        setShown((current) => (current?.ownerId === ownerId ? { ...current, ...content } : current))
      },
      hide,
      release: (ownerId) => {
        if (activeOwnerId.current === ownerId) hide()
      },
    }
  })

  useLayoutEffect(() => {
    const tooltip = tooltipRef.current
    if (!shown || !tooltip) return

    const { left, top } = tooltipPosition(shown.anchor, tooltip.offsetWidth, tooltip.offsetHeight)
    tooltip.style.left = `${left}px`
    tooltip.style.top = `${top}px`
  }, [shown])

  return (
    <TooltipContext value={controls}>
      {children}
      {shown && (
        <div
          ref={tooltipRef}
          aria-hidden
          className="bg-shade text-foreground inset-ring-border pointer-events-none fixed z-70 flex items-center gap-2 px-2.5 pt-1 pb-1.5 font-mono text-lg leading-none whitespace-nowrap inset-ring-2"
        >
          {shown.label}
          {shown.shortcut && <Kbd>{shown.shortcut}</Kbd>}
        </div>
      )}
    </TooltipContext>
  )
}

export function useTooltip(content: TooltipContent, { isDisabled = false } = {}) {
  const controls = use(TooltipContext)
  const ownerId = useId()
  const { label, shortcut } = content

  useLayoutEffect(() => {
    controls?.refresh(ownerId, { label, shortcut })
  }, [controls, ownerId, label, shortcut])

  useEffect(() => () => controls?.release(ownerId), [controls, ownerId])

  return {
    'aria-label': content.label,
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      if (!isDisabled) controls?.show(ownerId, event.currentTarget, content)
    },
    onPointerLeave: () => controls?.hide(),
    onPointerDown: () => controls?.hide(),
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (!isDisabled && event.currentTarget.matches(':focus-visible')) {
        controls?.show(ownerId, event.currentTarget, content)
      }
    },
    onBlur: () => controls?.hide(),
  }
}
