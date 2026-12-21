import type { World } from '@src/engine/index.ts'
import { Store } from '@src/runtime/store.ts'

type SimulatedWorld = Pick<World, 'step' | 'dispose'>

type StepsDue = { steps: number; remainder: number }

export type SimulationState = {
  isRunning: boolean
  isHeld: boolean
  stepsPerSecond: number
}

export type SimulationOptions = { stepsPerSecond: number; isRunning?: boolean }

const MAX_STEPS_PER_FRAME = 4

function checkStepsPerSecond(stepsPerSecond: number): number {
  if (!Number.isFinite(stepsPerSecond) || stepsPerSecond <= 0) {
    throw new RangeError(`Invalid steps per second: ${stepsPerSecond}`)
  }

  return stepsPerSecond
}

export function stepsDue(
  remainder: number,
  elapsedSeconds: number,
  stepsPerSecond: number,
): StepsDue {
  const available = Math.min(remainder + elapsedSeconds * stepsPerSecond, MAX_STEPS_PER_FRAME)
  const steps = Math.floor(available)

  return { steps, remainder: available - steps }
}

export class Simulation<TWorld extends SimulatedWorld = World> extends Store<SimulationState> {
  private currentWorld: TWorld
  private holdCount = 0
  private remainder = 0

  constructor(world: TWorld, { stepsPerSecond, isRunning = true }: SimulationOptions) {
    super({ isRunning, isHeld: false, stepsPerSecond: checkStepsPerSecond(stepsPerSecond) })
    this.currentWorld = world
  }

  get world(): TWorld {
    return this.currentWorld
  }

  replaceWorld(world: TWorld) {
    this.currentWorld.dispose()
    this.currentWorld = world
  }

  play() {
    this.update({ isRunning: true })
  }

  pause() {
    this.update({ isRunning: false })
  }

  toggle() {
    this.update({ isRunning: !this.getState().isRunning })
  }

  setStepsPerSecond(stepsPerSecond: number) {
    this.update({ stepsPerSecond: checkStepsPerSecond(stepsPerSecond) })
  }

  stepOnce() {
    this.world.step()
    this.update({ isRunning: false })
  }

  hold(): () => void {
    this.holdCount++
    this.update({ isHeld: true })

    let isReleased = false
    return () => {
      if (isReleased) return

      isReleased = true
      this.holdCount--
      this.update({ isHeld: this.holdCount > 0 })
    }
  }

  advance(elapsedSeconds: number) {
    const { isRunning, isHeld, stepsPerSecond } = this.getState()
    if (!isRunning || isHeld) {
      this.remainder = 0
      return
    }

    const due = stepsDue(this.remainder, elapsedSeconds, stepsPerSecond)
    this.remainder = due.remainder
    if (due.steps > 0) this.world.step(due.steps)
  }

  dispose() {
    this.clearListeners()
    this.world.dispose()
  }

  private update(patch: Partial<SimulationState>) {
    const current = this.getState()
    const next = { ...current, ...patch }
    if (
      next.isRunning === current.isRunning &&
      next.isHeld === current.isHeld &&
      next.stepsPerSecond === current.stepsPerSecond
    ) {
      return
    }

    this.setState(next)
  }
}
