import { cn } from '@src/ui/cn.ts'

export type ToastMessage = { id: number; text: string }

type ToastProps = { message: ToastMessage | null; onDone: () => void; className?: string }

export function Toast({ message, onDone, className }: ToastProps) {
  return (
    <div role="status" className={cn('pointer-events-none flex justify-center', className)}>
      {message && (
        <p
          key={message.id}
          className="animate-toast pixel-corners-sm bg-shade text-foreground inset-ring-border px-3 pt-1 pb-1.5 font-mono text-lg leading-none inset-ring-2"
          onAnimationEnd={onDone}
        >
          {message.text}
        </p>
      )}
    </div>
  )
}
