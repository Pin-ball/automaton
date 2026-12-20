import { useStoreState } from '@src/runtime/react/useStoreState.ts'
import type { Simulation, SimulationState } from '@src/runtime/simulation.ts'

const NO_SIMULATION_STATE: SimulationState = { isRunning: false, isHeld: false, stepsPerSecond: 0 }

export function useSimulationState(simulation: Simulation | null): SimulationState {
  return useStoreState(simulation, NO_SIMULATION_STATE)
}
