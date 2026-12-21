import { Button } from '@src/ui/Button.tsx'
import { cn } from '@src/ui/cn.ts'
import type { ReactNode } from 'react'
import { useEffect, useId, useRef } from 'react'

type ModalProps = {
  open: boolean
  onClose: () => void
  title: ReactNode
  aside?: ReactNode
  closeLabel?: string
  className?: string
  children: ReactNode
}

const CLOSE_ICON_PATH =
  'M0 0h1v1H0zM6 0h1v1H6zM1 1h1v1H1zM5 1h1v1H5zM2 2h1v1H2zM4 2h1v1H4zM4 4h1v1H4zM2 4h1v1H2zM5 5h1v1H5zM1 5h1v1H1zM6 6h1v1H6zM0 6h1v1H0zM3 3h1v1H3z'

export function Modal({
  open,
  onClose,
  title,
  aside,
  closeLabel,
  className,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClose={() => {
        if (open) onClose()
      }}
      className={cn(
        'pixel-corners-md bg-panel shadow-panel-framed text-foreground backdrop:bg-overlay open:motion-safe:animate-boot open:motion-reduce:animate-fade-in m-auto max-h-[86vh] w-[min(620px,92vw)] overflow-y-auto px-7 py-6',
        className,
      )}
    >
      <header className="mb-4 flex items-center justify-between gap-3">
        <h2 id={titleId} className="text-yellow text-xl font-bold">
          {title}
        </h2>
        <span className="flex items-center gap-4">
          {aside}
          {closeLabel && (
            <Button
              variant="secondary"
              size="icon"
              aria-label={closeLabel}
              title={closeLabel}
              onClick={onClose}
            >
              <svg viewBox="0 0 7 7" className="size-3.5" shapeRendering="crispEdges" aria-hidden>
                <path fill="currentColor" d={CLOSE_ICON_PATH} />
              </svg>
            </Button>
          )}
        </span>
      </header>
      {children}
    </dialog>
  )
}
