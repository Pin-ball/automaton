import { cn } from '@src/ui/cn.ts'
import type { ReactNode } from 'react'
import { useEffect, useId, useRef } from 'react'

type ModalProps = {
  open: boolean
  onClose: () => void
  title: ReactNode
  aside?: ReactNode
  className?: string
  children: ReactNode
}

export function Modal({ open, onClose, title, aside, className, children }: ModalProps) {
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
        'pixel-corners-md bg-panel shadow-panel-framed text-foreground backdrop:bg-overlay m-auto max-h-[86vh] w-[min(620px,92vw)] overflow-y-auto px-7 py-6',
        className,
      )}
    >
      <header className="mb-4 flex items-center justify-between gap-3">
        <h2 id={titleId} className="text-yellow text-xl font-bold">
          {title}
        </h2>
        {aside}
      </header>
      {children}
    </dialog>
  )
}
