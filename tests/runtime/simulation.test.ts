import { Simulation, stepsDue } from '@src/runtime/simulation.ts'
import { describe, expect, it } from 'vitest'

function createSimulation(stepsPerSecond = 10) {
  const world = {
    stepped: 0,
    step(count = 1) {
      this.stepped += count
    },
    dispose() {},
  }

  return { world, simulation: new Simulation(world, { stepsPerSecond }) }
}

describe('stepsDue', () => {
  it('carries the fraction of a step to the next frame', () => {
    const first = stepsDue(0, 1 / 60, 30)
    const second = stepsDue(first.remainder, 1 / 60, 30)

    expect(first.steps).toBe(0)
    expect(second.steps).toBe(1)
    expect(second.remainder).toBeCloseTo(0, 6)
  })

  it('caps the steps of a slow frame and drops the backlog', () => {
    expect(stepsDue(0.5, 1, 60)).toEqual({ steps: 4, remainder: 0 })
  })
})

describe('Simulation', () => {
  it('steps at its own pace', () => {
    const { world, simulation } = createSimulation(10)

    for (let frame = 0; frame < 4; frame++) simulation.advance(0.25)

    expect(world.stepped).toBe(10)
  })

  it('does not step while paused, and steps once on demand', () => {
    const { world, simulation } = createSimulation()

    simulation.pause()
    simulation.advance(1)
    simulation.stepOnce()

    expect(world.stepped).toBe(1)
    expect(simulation.getState().isRunning).toBe(false)
  })

  it('stays held until every hold is released, without touching the pause', () => {
    const { world, simulation } = createSimulation(10)
    const releaseFirst = simulation.hold()
    const releaseSecond = simulation.hold()

    simulation.advance(1)
    releaseSecond()
    releaseSecond()
    simulation.advance(1)

    expect(world.stepped).toBe(0)
    expect(simulation.getState()).toMatchObject({ isRunning: true, isHeld: true })

    releaseFirst()
    simulation.advance(0.1)

    expect(world.stepped).toBe(1)
    expect(simulation.getState().isHeld).toBe(false)
  })
})
