import type { Store } from '@src/runtime/store.ts'
import { useSyncExternalStore } from 'react'

function subscribeToNothing() {
  return () => {}
}

export function useStoreState<TState>(store: Store<TState> | null, fallback: TState): TState {
  return useSyncExternalStore(
    store?.subscribe ?? subscribeToNothing,
    store?.getState ?? (() => fallback),
  )
}
