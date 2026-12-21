import type { PaintKind, Rect } from '@src/engine/index.ts'
import { Level } from '@src/game/level.ts'
import type { ClearedRun } from '@src/game/progress.ts'
import { progressStore } from '@src/game/progress.ts'
import { WorldSampler } from '@src/game/worldSampler.ts'
import type { WorldSize } from '@src/game/worldSetup.ts'
import { restoreWorld, setUpWorld } from '@src/game/worldSetup.ts'
import type { GameWorld } from '@src/game/worlds.ts'
import { rules } from '@src/rules/catalog.ts'
import { useRuntime } from '@src/runtime/react/runtimeContext.ts'
import type { Runtime } from '@src/runtime/runtime.ts'
import type { Simulation } from '@src/runtime/simulation.ts'
import type { Cell } from '@src/runtime/stroke.ts'
import { useEffect, useState } from 'react'

export type LevelGame = {
  simulation: Simulation
  level: Level
  sampler: WorldSampler
  gun: Rect | null
  hold: () => () => void
  start: () => void
  toggleRunning: () => void
  step: () => void
  recordPaint: (cells: readonly Cell[], kind: PaintKind) => void
}

type LevelSession = { game: LevelGame; dispose: () => void }

type LevelGameState = { game: LevelGame | null; clearedRun: ClearedRun | null }

const SAMPLE_INTERVAL_MS = 250

function startLevelSession(
  runtime: Runtime,
  simulation: Simulation,
  world: GameWorld,
  size: WorldSize,
  onCleared: (run: ClearedRun) => void,
): LevelSession {
  const gun = setUpWorld(simulation.world, world)
  const level = new Level({
    definition: world,
    ...size,
    gun,
    onAchievementEarned: (id) => progressStore.getState().earnAchievement(id),
    onFinished: (seconds) =>
      onCleared(progressStore.getState().recordWorldCleared(world.id, seconds)),
  })
  const sampler = new WorldSampler(simulation, SAMPLE_INTERVAL_MS)
  const unsubscribe = sampler.subscribe(() => {
    const region = sampler.getState()
    if (region) level.recordSample(region)
  })
  const removeFrameListener = runtime.addFrameListener((seconds) => level.tick(seconds))
  const removeRestoreListener = runtime.addRestoreListener(() =>
    restoreWorld(simulation.world, world, gun, sampler.getState()),
  )

  const hold = () => {
    const releaseSimulation = simulation.hold()
    const releaseLevel = level.hold()

    return () => {
      releaseSimulation()
      releaseLevel()
    }
  }
  let releaseStart: (() => void) | null = hold()

  const game: LevelGame = {
    simulation,
    level,
    sampler,
    gun,
    hold,
    start: () => {
      releaseStart?.()
      releaseStart = null
    },
    toggleRunning: () => {
      simulation.toggle()
      level.recordRunningChange(simulation.getState().isRunning)
    },
    step: () => {
      simulation.stepOnce()
      level.recordStep()
    },
    recordPaint: (cells, kind) => {
      const isFrozen = !simulation.getState().isRunning
      level.recordStroke(kind === 'erase' ? 'erase' : 'paint', cells, isFrozen)
    },
  }

  return {
    game,
    dispose: () => {
      removeFrameListener()
      removeRestoreListener()
      unsubscribe()
      sampler.dispose()
    },
  }
}

export function useLevelGame(world: GameWorld, size: WorldSize | null): LevelGameState {
  const { runtime, isContextLost } = useRuntime()
  const [readyRuntime, setReadyRuntime] = useState<Runtime | null>(null)
  const [game, setGame] = useState<LevelGame | null>(null)
  const [clearedRun, setClearedRun] = useState<ClearedRun | null>(null)

  if (runtime && !isContextLost && readyRuntime !== runtime) setReadyRuntime(runtime)

  useEffect(() => {
    if (!readyRuntime || !size) return

    const simulation = readyRuntime.createSimulation({
      ...size,
      rule: rules[world.rule].rule,
      stepsPerSecond: world.stepsPerSecond,
    })
    let session: LevelSession
    try {
      session = startLevelSession(readyRuntime, simulation, world, size, setClearedRun)
    } catch (error) {
      readyRuntime.removeSimulation(simulation)
      throw error
    }

    setGame(session.game)

    return () => {
      session.dispose()
      readyRuntime.removeSimulation(simulation)
      setGame(null)
      setClearedRun(null)
    }
  }, [readyRuntime, world, size])

  return { game, clearedRun }
}
