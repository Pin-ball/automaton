import type { Region, World } from '@src/engine/index.ts'
import { isEngineError } from '@src/engine/index.ts'
import { Store } from '@src/runtime/store.ts'

type SampledSimulation = { readonly world: Pick<World, 'readRegion'> }

export class WorldSampler extends Store<Region | null> {
  private readonly simulation: SampledSimulation
  private readonly intervalMs: number
  private timer: ReturnType<typeof setTimeout> | undefined
  private isDisposed = false

  constructor(simulation: SampledSimulation, intervalMs: number) {
    super(null)
    this.simulation = simulation
    this.intervalMs = intervalMs
    this.sample()
  }

  dispose() {
    this.isDisposed = true
    clearTimeout(this.timer)
    this.clearListeners()
  }

  private sample() {
    const { world } = this.simulation

    world
      .readRegion()
      .then((region) => {
        if (this.isDisposed) return

        this.scheduleSample()
        this.setState(region)
      })
      .catch((error: unknown) => {
        if (this.isDisposed) return
        if (isEngineError(error, 'contextLost') || this.simulation.world !== world) {
          this.scheduleSample()
        } else if (!isEngineError(error, 'disposed')) {
          reportError(error)
        }
      })
  }

  private scheduleSample() {
    this.timer = setTimeout(() => this.sample(), this.intervalMs)
  }
}
