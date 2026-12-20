import { Panel } from '@src/ui/Panel.tsx'
import type { ReactNode } from 'react'

type NoticeProps = {
  title: string
  description?: string
  children?: ReactNode
}

export function Notice({ title, description, children }: NoticeProps) {
  return (
    <main className="flex min-h-full items-center justify-center p-4 sm:p-8">
      <Panel className="flex w-full max-w-md flex-col items-center gap-5 px-5 py-6 text-center sm:px-8 sm:py-7">
        <div>
          <h1 className="text-yellow text-shadow-title mb-3 text-xl font-bold">{title}</h1>
          {description && <p className="text-foreground-muted">{description}</p>}
        </div>
        {children}
      </Panel>
    </main>
  )
}
