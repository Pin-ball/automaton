import { FIRST_LAB_RULE } from '@src/game/labRules.ts'
import type { LabLayout } from '@src/game/labSetup.ts'
import { LAB_START_SPEED, restoreLab, setUpLab } from '@src/game/labSetup.ts'
import { useReadyRuntime } from '@src/runtime/react/useReadyRuntime.ts'
import type { Simulation } from '@src/runtime/simulation.ts'
import { useEffect, useState } from 'react'

export function useLabSimulation(layout: LabLayout | null): Simulation | null {
  const readyRuntime = useReadyRuntime()
  const [simulation, setSimulation] = useState<Simulation | null>(null)

  useEffect(() => {
    if (!readyRuntime || !layout) return

    const created = readyRuntime.createSimulation({
      ...layout.size,
      rule: FIRST_LAB_RULE.rule,
      stepsPerSecond: LAB_START_SPEED,
    })
    setUpLab(created.world, layout.demoArea)

    const removeRestoreListener = readyRuntime.addRestoreListener(() =>
      restoreLab(created.world, layout.demoArea),
    )
    setSimulation(created)

    return () => {
      removeRestoreListener()
      readyRuntime.removeSimulation(created)
      setSimulation(null)
    }
  }, [readyRuntime, layout])

  return simulation
}
