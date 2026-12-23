import { Panel, PanelTitle } from '@src/ui/Panel.tsx'
import type { ScreenPoint } from '@src/ui/screen.ts'
import type { ReactNode } from 'react'
import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

export type PopoverAnchor = HTMLElement | ScreenPoint

type PopoverProps = {
  anchor: PopoverAnchor
  title: string
  aside?: ReactNode
  onClose: () => void
  children: ReactNode
}

const POPOVER_GAP_PX = 10
const VIEWPORT_MARGIN_PX = 12

function anchorBounds(anchor: PopoverAnchor): { left: number; right: number; centerY: number } {
  if (!(anchor instanceof HTMLElement)) {
    return { left: anchor.x, right: anchor.x, centerY: anchor.y }
  }

  const bounds = anchor.getBoundingClientRect()

  return { left: bounds.left, right: bounds.right, centerY: bounds.top + bounds.height / 2 }
}

function isInsideAnchor(anchor: PopoverAnchor, node: Node): boolean {
  return anchor instanceof HTMLElement && anchor.contains(node)
}

export function Popover({ anchor, title, aside, onClose, children }: PopoverProps) {
  const panelRef = useRef<HTMLElement>(null)

  const place = useEffectEvent(() => {
    const panel = panelRef.current
    if (!panel) return

    const { left, right, centerY } = anchorBounds(anchor)
    const top = centerY - panel.offsetHeight / 2
    const maxTop = window.innerHeight - panel.offsetHeight - VIEWPORT_MARGIN_PX
    const rightOfAnchor = right + POPOVER_GAP_PX
    const fitsRight = rightOfAnchor + panel.offsetWidth <= window.innerWidth - VIEWPORT_MARGIN_PX
    const leftOfAnchor = left - POPOVER_GAP_PX - panel.offsetWidth

    panel.style.left = `${fitsRight ? rightOfAnchor : leftOfAnchor}px`
    panel.style.top = `${Math.max(VIEWPORT_MARGIN_PX, Math.min(maxTop, top))}px`
  })

  useLayoutEffect(() => {
    place()
  })

  useEffect(() => {
    const panel = panelRef.current
    const choice =
      panel?.querySelector<HTMLElement>('[aria-checked="true"], [aria-pressed="true"]') ??
      panel?.querySelector<HTMLElement>('button:not(:disabled)')
    choice?.focus({ preventScroll: true })
  }, [])

  const close = useEffectEvent(onClose)

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (panelRef.current?.contains(target) || isInsideAnchor(anchor, target)) return

      event.stopPropagation()
      close()
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return

      event.preventDefault()
      event.stopImmediatePropagation()
      if (anchor instanceof HTMLElement) anchor.focus()
      close()
    }
    const closeOnFocusLeave = (event: FocusEvent) => {
      const next = event.relatedTarget
      if (!(next instanceof Node)) return
      if (panelRef.current?.contains(next) || isInsideAnchor(anchor, next)) return

      close()
    }
    const placeOnResize = () => place()

    document.addEventListener('pointerdown', closeOutside, true)
    document.addEventListener('focusout', closeOnFocusLeave)
    window.addEventListener('keydown', closeOnEscape, true)
    window.addEventListener('resize', placeOnResize)

    return () => {
      document.removeEventListener('pointerdown', closeOutside, true)
      document.removeEventListener('focusout', closeOnFocusLeave)
      window.removeEventListener('keydown', closeOnEscape, true)
      window.removeEventListener('resize', placeOnResize)
    }
  }, [anchor])

  return createPortal(
    <Panel
      ref={panelRef}
      role="dialog"
      aria-label={title}
      className="fixed z-50 flex w-64 flex-col gap-3 px-3.5 pt-3 pb-3.5"
    >
      <PanelTitle aside={aside}>{title}</PanelTitle>
      {children}
    </Panel>,
    document.body,
  )
}
