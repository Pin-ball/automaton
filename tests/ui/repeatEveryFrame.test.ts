import { repeatEveryFrame } from '@src/ui/repeatEveryFrame.ts'
import { afterEach, describe, expect, it, vi } from 'vitest'

describe('repeat every frame', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('schedules no further frame once its own callback stops it', () => {
    const callbacks: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
      callbacks.push(callback),
    )
    vi.stubGlobal('cancelAnimationFrame', () => {})
    let frameCount = 0

    const stop = repeatEveryFrame(() => {
      frameCount++
      if (frameCount === 2) stop()
    })
    for (let index = 0; index < callbacks.length && index < 5; index++) callbacks[index]?.(index)

    expect(frameCount).toBe(2)
  })
})
