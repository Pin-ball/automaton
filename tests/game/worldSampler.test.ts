import type { Region, World } from '@src/engine/index.ts'
import { EngineError } from '@src/engine/index.ts'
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
    const sampler = new WorldSampler({ world: { readRegion } }, 200)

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

  it('keeps the last region and reads again while the context is lost', async () => {
    const readRegion = vi
      .fn<() => Promise<Region>>()
      .mockResolvedValueOnce(REGION)
      .mockRejectedValueOnce(new EngineError('contextLost'))
      .mockResolvedValue(REGION)
    const sampler = new WorldSampler({ world: { readRegion } }, 200)

    await vi.advanceTimersByTimeAsync(400)

    expect(readRegion).toHaveBeenCalledTimes(3)
    expect(sampler.getState()).toBe(REGION)
    sampler.dispose()
  })

  it('reads the new world once the lost one is replaced', async () => {
    const lostWorld = { readRegion: () => Promise.reject<Region>(new EngineError('disposed')) }
    const restoredWorld = { readRegion: vi.fn(() => Promise.resolve(REGION)) }
    const simulation: { world: Pick<World, 'readRegion'> } = { world: lostWorld }
    const sampler = new WorldSampler(simulation, 200)

    simulation.world = restoredWorld
    await vi.advanceTimersByTimeAsync(200)

    expect(restoredWorld.readRegion).toHaveBeenCalledOnce()
    expect(sampler.getState()).toBe(REGION)
    sampler.dispose()
  })
})
