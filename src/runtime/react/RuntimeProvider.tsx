import type { Palette } from '@src/engine/index.ts'
import { RuntimeContext } from '@src/runtime/react/runtimeContext.ts'
import { useStoreState } from '@src/runtime/react/useStoreState.ts'
import type { RuntimeState } from '@src/runtime/runtime.ts'
import { Runtime } from '@src/runtime/runtime.ts'
import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'

type RuntimeProviderProps = { palette: Palette; children: ReactNode }

const NO_RUNTIME_STATE: RuntimeState = { error: null, isContextLost: false }

export function RuntimeProvider({ palette, children }: RuntimeProviderProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [background] = useState(palette.outside)
  const [runtime, setRuntime] = useState<Runtime | null>(null)
  const [setupError, setSetupError] = useState<unknown>(null)
  const { error, isContextLost } = useStoreState(runtime, NO_RUNTIME_STATE)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let created: Runtime
    try {
      created = new Runtime(host, background)
    } catch (failure) {
      reportError(failure)
      setSetupError(failure)
      return
    }
    setRuntime(created)

    return () => {
      created.dispose()
      setRuntime(null)
    }
  }, [background])

  return (
    <RuntimeContext value={{ runtime, error: setupError ?? error, isContextLost, palette }}>
      <div
        ref={hostRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 [&>canvas]:block [&>canvas]:size-full"
      />
      <div className="relative h-full">{children}</div>
    </RuntimeContext>
  )
}
