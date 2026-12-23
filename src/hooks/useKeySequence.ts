import { hasModifier } from '@src/ui/keyboard.ts'
import { useEffect, useEffectEvent, useRef } from 'react'

const KEY_GAP_MS = 1500

export function typedKeys(typed: readonly string[], key: string, sequence: readonly string[]) {
  const keys = [...typed, key].slice(-sequence.length)
  const isMatched =
    keys.length === sequence.length && keys.every((typedKey, index) => typedKey === sequence[index])

  return { keys: isMatched ? [] : keys, isMatched }
}

export function useKeySequence(
  sequence: readonly string[],
  isEnabled: boolean,
  onMatch: () => void,
) {
  const typed = useRef<{ keys: readonly string[]; lastAtMs: number }>({ keys: [], lastAtMs: 0 })

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!isEnabled || event.repeat || hasModifier(event)) return

    const recentKeys =
      event.timeStamp - typed.current.lastAtMs < KEY_GAP_MS ? typed.current.keys : []
    const { keys, isMatched } = typedKeys(recentKeys, event.key, sequence)
    typed.current = { keys, lastAtMs: event.timeStamp }

    if (isMatched) onMatch()
  })

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown)

    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
