import { inspectCell } from '@src/engine/index.ts'
import { AchievementBanner } from '@src/features/level/AchievementBanner.tsx'
import { EndScreen } from '@src/features/level/EndScreen.tsx'
import { errorMessage } from '@src/features/level/errorMessage.ts'
import { KernelPanel } from '@src/features/level/KernelPanel.tsx'
import { LevelHeader } from '@src/features/level/LevelHeader.tsx'
import { PauseMenu } from '@src/features/level/PauseMenu.tsx'
import { TaskList } from '@src/features/level/TaskList.tsx'
import { TimeControls } from '@src/features/level/TimeControls.tsx'
import { useLevelGame } from '@src/features/level/useLevelGame.ts'
import { useRunAchievements } from '@src/features/level/useRunAchievements.ts'
import { isPointingAtGun } from '@src/game/gun.ts'
import type { WorldSize } from '@src/game/worldSetup.ts'
import { worldSize } from '@src/game/worldSetup.ts'
import type { GameWorld } from '@src/game/worlds.ts'
import { rules } from '@src/rules/catalog.ts'
import { Board } from '@src/runtime/react/Board.tsx'
import { useRuntime } from '@src/runtime/react/runtimeContext.ts'
import { useSimulationState } from '@src/runtime/react/useSimulationState.ts'
import { useStoreState } from '@src/runtime/react/useStoreState.ts'
import type { Cell } from '@src/runtime/stroke.ts'
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

type LevelScreenProps = {
  world: GameWorld
  hasNextWorld: boolean
  onNextWorld: () => void
  onRestart: () => void
  onMap: () => void
}

function hasModifier(event: KeyboardEvent): boolean {
  return event.altKey || event.ctrlKey || event.metaKey
}

export function LevelScreen({
  world,
  hasNextWorld,
  onNextWorld,
  onRestart,
  onMap,
}: LevelScreenProps) {
  const { t } = useTranslation()
  const { error } = useRuntime()
  const frameRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<WorldSize | null>(null)
  const [hoveredCell, setHoveredCell] = useState<Cell | null>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const runAchievements = useRunAchievements()
  const { game, clearedRun } = useLevelGame(world, size)
  const simulationState = useSimulationState(game?.simulation ?? null)
  const region = useStoreState(game?.sampler ?? null, null)
  const { rule, brush } = rules[world.rule]
  const gun = game?.gun ?? null
  const level = game?.level ?? null
  const isProtected = Boolean(hoveredCell && gun && isPointingAtGun(hoveredCell, gun))
  const inspection =
    hoveredCell && region ? inspectCell(rule, region, hoveredCell.x, hoveredCell.y) : null
  const isPlaying = game !== null && !isMenuOpen && clearedRun === null && !error

  useLayoutEffect(() => {
    const bounds = frameRef.current?.getBoundingClientRect()
    if (bounds && bounds.width > 0 && bounds.height > 0) {
      setSize(worldSize(world.columns, bounds.width, bounds.height))
    }
  }, [world])

  useEffect(() => {
    game?.level.recordHover(hoveredCell && inspection ? { cell: hoveredCell, inspection } : null)
  }, [game, hoveredCell, inspection])

  useEffect(() => {
    if (!game || !isMenuOpen) return

    return game.hold()
  }, [game, isMenuOpen])

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!game || !isPlaying || event.repeat || hasModifier(event)) return

    if (event.key === ' ') {
      event.preventDefault()
      game.toggleRunning()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      game.step()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setIsMenuOpen(true)
    }
  })

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <main className="grid h-full grid-cols-[minmax(0,1fr)_400px] gap-4 p-4">
      <div
        className="pixel-corners-md shadow-panel-framed relative p-1.5"
        data-coach-target="board"
      >
        <div ref={frameRef} className="size-full">
          {error ? (
            <p className="text-coral p-4">{t('level.error', { message: errorMessage(error) })}</p>
          ) : (
            size && (
              <Board
                simulation={game?.simulation ?? null}
                brush={brush}
                showNeighborCounts
                onHoveredCellChange={setHoveredCell}
                onPaint={game?.recordPaint}
                className="size-full"
              />
            )
          )}
        </div>
        <AchievementBanner achievements={runAchievements} />
      </div>

      <aside className="flex min-h-0 flex-col gap-4">
        <LevelHeader world={world} level={level} onMenuOpen={() => setIsMenuOpen(true)} />
        <TaskList world={world} level={level} />
        <KernelPanel rule={rule} inspection={inspection} isProtected={isProtected} />
        <TimeControls
          isRunning={simulationState.isRunning}
          isDisabled={!isPlaying}
          onToggle={() => game?.toggleRunning()}
          onStep={() => game?.step()}
        />
      </aside>

      <PauseMenu
        open={isMenuOpen}
        onResume={() => setIsMenuOpen(false)}
        onRestart={onRestart}
        onMap={onMap}
      />
      <EndScreen
        run={clearedRun}
        achievements={runAchievements}
        hasNextWorld={hasNextWorld}
        onNextWorld={onNextWorld}
        onRestart={onRestart}
        onMap={onMap}
      />
    </main>
  )
}
