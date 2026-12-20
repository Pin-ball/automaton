import { isEngineError } from '@src/engine/index.ts'
import type { Simulation } from '@src/runtime/simulation.ts'
import { useEffect, useState } from 'react'

type WorldStats = {
  generation: number
  population: number | null
  mass: number | null
  stepTime: number | null
}

const REFRESH_MS = 100
const NO_STATS: WorldStats = { generation: 0, population: null, mass: null, stepTime: null }

export function useWorldStats(simulation: Simulation | null): WorldStats {
  const [stats, setStats] = useState(NO_STATS)

  useEffect(() => {
    if (!simulation) return

    const { world } = simulation
    const timer = setInterval(() => {
      world
        .stats()
        .then(({ population, mass, generation }) => {
          setStats({ generation, population, mass, stepTime: world.stepTime })
        })
        .catch((error: unknown) => {
          if (!isEngineError(error, 'disposed') && !isEngineError(error, 'contextLost')) {
            reportError(error)
          }
        })
    }, REFRESH_MS)

    return () => clearInterval(timer)
  }, [simulation])

  return stats
}
