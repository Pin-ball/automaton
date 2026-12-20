import { useEffect, useEffectEvent, useState } from 'react'

type TypedTextProps = {
  text: string
  isTyped: boolean
  isSuspended: boolean
  onTyped: () => void
}

const TYPING_INTERVAL_MS = 22
const CHARACTERS_PER_INTERVAL = 2

export function TypedText({ text, isTyped, isSuspended, onTyped }: TypedTextProps) {
  const [typedLength, setTypedLength] = useState(0)
  const notifyTyped = useEffectEvent(onTyped)

  useEffect(() => {
    if (isTyped || isSuspended) return
    if (typedLength >= text.length) {
      notifyTyped()
      return
    }

    const timer = setTimeout(
      () => setTypedLength(typedLength + CHARACTERS_PER_INTERVAL),
      TYPING_INTERVAL_MS,
    )

    return () => clearTimeout(timer)
  }, [text, typedLength, isTyped, isSuspended])

  return (
    <span className="relative block" aria-hidden>
      <span className="invisible">{text}</span>
      <span className="absolute inset-0">{isTyped ? text : text.slice(0, typedLength)}</span>
    </span>
  )
}
