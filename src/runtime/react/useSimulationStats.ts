import type { Stats } from '@src/engine/index.ts'
import { reportUnlessWorldGone } from '@src/runtime/reportUnlessWorldGone.ts'
import type { Simulation } from '@src/runtime/simulation.ts'
import { useEffect, useState } from 'react'

const STATS_INTERVAL_MS = 250

export function useSimulationStats(simulation: Simulation | null): Stats | null {
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    if (!simulation) return

    let isMounted = true
    const read = () => {
      simulation.world.stats().then((current) => {
        if (isMounted) setStats(current)
      }, reportUnlessWorldGone)
    }

    read()
    const interval = window.setInterval(read, STATS_INTERVAL_MS)

    return () => {
      isMounted = false
      window.clearInterval(interval)
      setStats(null)
    }
  }, [simulation])

  return stats
}
