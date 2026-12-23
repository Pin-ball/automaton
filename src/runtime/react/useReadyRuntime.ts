import { useRuntime } from '@src/runtime/react/runtimeContext.ts'
import type { Runtime } from '@src/runtime/runtime.ts'
import { useState } from 'react'

export function useReadyRuntime(): Runtime | null {
  const { runtime, isContextLost } = useRuntime()
  const [readyRuntime, setReadyRuntime] = useState<Runtime | null>(null)

  if (runtime && !isContextLost && readyRuntime !== runtime) setReadyRuntime(runtime)

  return readyRuntime
}
