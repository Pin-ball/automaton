import type { Palette } from '@src/engine/index.ts'
import type { Runtime } from '@src/runtime/runtime.ts'
import { createContext, useContext } from 'react'

type RuntimeContextValue = {
  runtime: Runtime | null
  error: unknown
  isContextLost: boolean
  palette: Palette | null
}

export const RuntimeContext = createContext<RuntimeContextValue>({
  runtime: null,
  error: null,
  isContextLost: false,
  palette: null,
})

export function useRuntime(): RuntimeContextValue {
  return useContext(RuntimeContext)
}
