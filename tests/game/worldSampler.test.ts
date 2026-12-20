import type { Region } from '@src/engine/index.ts'
import { WorldSampler } from '@src/game/worldSampler.ts'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const REGION: Region = {
  width: 1,
  height: 1,
  state: new Float32Array(1),
  trail: new Float32Array(1),
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('WorldSampler', () => {
  it('reads the world again an interval after each read, until disposed', async () => {
    const readRegion = vi.fn(() => Promise.resolve(REGION))
    const sampler = new WorldSampler({ readRegion }, 200)

    await vi.advanceTimersByTimeAsync(0)
    expect(sampler.getState()).toBe(REGION)
    await vi.advanceTimersByTimeAsync(199)
    expect(readRegion).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(readRegion).toHaveBeenCalledTimes(2)

    sampler.dispose()
    await vi.advanceTimersByTimeAsync(1000)
    expect(readRegion).toHaveBeenCalledTimes(2)
  })
})
