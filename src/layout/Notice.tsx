import { Panel } from '@src/ui/Panel.tsx'
import type { ReactNode } from 'react'

type NoticeProps = {
  title: string
  description?: string
  children?: ReactNode
}

export function Notice({ title, description, children }: NoticeProps) {
  return (
    <main className="flex h-full items-center justify-center p-8">
      <Panel className="flex max-w-md flex-col items-center gap-5 px-8 py-7 text-center">
        <div>
          <h1 className="text-yellow text-shadow-title mb-3 text-xl font-bold">{title}</h1>
          {description && <p className="text-foreground-muted">{description}</p>}
        </div>
        {children}
      </Panel>
    </main>
  )
}
