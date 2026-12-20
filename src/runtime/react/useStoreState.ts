import type { Store } from '@src/runtime/store.ts'
import { useSyncExternalStore } from 'react'

function subscribeToNothing() {
  return () => {}
}

export function useStoreValue<TState, TValue>(
  store: Store<TState> | null,
  select: (state: TState) => TValue,
  fallback: TValue,
): TValue {
  return useSyncExternalStore(store?.subscribe ?? subscribeToNothing, () =>
    store ? select(store.getState()) : fallback,
  )
}

export function useStoreState<TState>(store: Store<TState> | null, fallback: TState): TState {
  return useStoreValue(store, (state) => state, fallback)
}
