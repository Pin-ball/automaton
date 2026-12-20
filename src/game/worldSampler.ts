import type { Region, World } from '@src/engine/index.ts'
import { isEngineError } from '@src/engine/index.ts'
import { Store } from '@src/runtime/store.ts'

type SampledWorld = Pick<World, 'readRegion'>

export class WorldSampler extends Store<Region | null> {
  private readonly world: SampledWorld
  private readonly intervalMs: number
  private timer: ReturnType<typeof setTimeout> | undefined
  private isDisposed = false

  constructor(world: SampledWorld, intervalMs: number) {
    super(null)
    this.world = world
    this.intervalMs = intervalMs
    this.sample()
  }

  dispose() {
    this.isDisposed = true
    clearTimeout(this.timer)
    this.clearListeners()
  }

  private sample() {
    this.world
      .readRegion()
      .then((region) => {
        if (this.isDisposed) return

        this.timer = setTimeout(() => this.sample(), this.intervalMs)
        this.setState(region)
      })
      .catch((error: unknown) => {
        if (this.isDisposed || isEngineError(error, 'disposed')) return
        if (!isEngineError(error, 'contextLost')) reportError(error)
      })
  }
}
