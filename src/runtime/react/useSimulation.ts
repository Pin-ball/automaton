import type { WorldOptions } from '@src/engine/index.ts'
import { useRuntime } from '@src/runtime/react/runtimeContext.ts'
import type { Simulation, SimulationOptions } from '@src/runtime/simulation.ts'
import { useEffect, useState } from 'react'

export function useSimulation(options: WorldOptions & SimulationOptions): Simulation | null {
  const { runtime } = useRuntime()
  const [initialOptions] = useState(options)
  const [simulation, setSimulation] = useState<Simulation | null>(null)

  useEffect(() => {
    if (!runtime) return

    const created = runtime.createSimulation(initialOptions)
    setSimulation(created)

    return () => {
      runtime.removeSimulation(created)
      setSimulation(null)
    }
  }, [runtime, initialOptions])

  return simulation
}
