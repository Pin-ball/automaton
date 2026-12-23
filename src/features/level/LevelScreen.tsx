import { inspectCell } from '@src/engine/index.ts'
import { CoachOverlay } from '@src/features/coach/CoachOverlay.tsx'
import type { CoachTarget } from '@src/features/coach/coachTarget.ts'
import { coachTargetProps } from '@src/features/coach/coachTarget.ts'
import { AchievementBanner } from '@src/features/level/AchievementBanner.tsx'
import { EndScreen } from '@src/features/level/EndScreen.tsx'
import { KernelPanel } from '@src/features/level/KernelPanel.tsx'
import { LevelHeader } from '@src/features/level/LevelHeader.tsx'
import type { PauseMenuView } from '@src/features/level/PauseMenu.tsx'
import { PauseMenu } from '@src/features/level/PauseMenu.tsx'
import { TaskList } from '@src/features/level/TaskList.tsx'
import type { TimeControl } from '@src/features/level/TimeControls.tsx'
import { TimeControls } from '@src/features/level/TimeControls.tsx'
import { useLevelCoach } from '@src/features/level/useLevelCoach.ts'
import { useLevelGame } from '@src/features/level/useLevelGame.ts'
import { useRunAchievements } from '@src/features/level/useRunAchievements.ts'
import { isPointingAtGun } from '@src/game/gun.ts'
import type { WorldSize } from '@src/game/worldSetup.ts'
import { worldSize } from '@src/game/worldSetup.ts'
import type { GameWorld } from '@src/game/worlds.ts'
import { BoardStatus } from '@src/layout/BoardStatus.tsx'
import { useIsScreenTooSmall } from '@src/layout/useIsScreenTooSmall.ts'
import { rules } from '@src/rules/catalog.ts'
import { Board } from '@src/runtime/react/Board.tsx'
import { useRuntime } from '@src/runtime/react/runtimeContext.ts'
import { useSimulationState } from '@src/runtime/react/useSimulationState.ts'
import { useStoreState } from '@src/runtime/react/useStoreState.ts'
import type { Cell } from '@src/runtime/stroke.ts'
import { animationsFinished } from '@src/ui/animationsFinished.ts'
import { cn } from '@src/ui/cn.ts'
import { hasModifier } from '@src/ui/keyboard.ts'
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'

type LevelScreenProps = {
  world: GameWorld
  canGoToNextWorld: boolean
  canOpenLab: boolean
  isLeaving: boolean
  onEntered: () => void
  onNextWorld: () => void
  onRestart: () => void
  onMap: () => void
  onOpenLab: () => void
}

export function LevelScreen({
  world,
  canGoToNextWorld,
  canOpenLab,
  isLeaving,
  onEntered,
  onNextWorld,
  onRestart,
  onMap,
  onOpenLab,
}: LevelScreenProps) {
  const { error, isContextLost } = useRuntime()
  const boardFrameRef = useRef<HTMLDivElement>(null)
  const boardAreaRef = useRef<HTMLDivElement>(null)
  const lastPanelRef = useRef<HTMLDivElement>(null)
  const [isFrameBooted, setIsFrameBooted] = useState(false)
  const [arePanelsBooted, setArePanelsBooted] = useState(false)
  const [size, setSize] = useState<WorldSize | null>(null)
  const [hoveredCell, setHoveredCell] = useState<Cell | null>(null)
  const [menuView, setMenuView] = useState<PauseMenuView | null>(null)
  const [isStaying, setIsStaying] = useState(false)
  const [pressedControl, setPressedControl] = useState<TimeControl | null>(null)
  const [isWindowBlurred, setIsWindowBlurred] = useState(false)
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
  const isScreenTooSmall = useIsScreenTooSmall()
  const isBooted = isFrameBooted && arePanelsBooted
  const isEndScreenOpen = clearedRun !== null && !isStaying
  const isPaused =
    menuView !== null ||
    isScreenTooSmall ||
    isLeaving ||
    isContextLost ||
    (isEndScreenOpen && isWindowBlurred)
  const canShowDialogs = !isScreenTooSmall && !isLeaving
  const isPlaying = isBooted && game !== null && !isPaused && !isEndScreenOpen && !error
  const bootAnimation = !isBooted && 'motion-safe:animate-boot motion-reduce:animate-fade-in'
  const panelBootAnimation =
    !isBooted && '*:motion-safe:animate-boot *:motion-reduce:animate-fade-in'
  const { coach, askLuma } = useLevelCoach(world, game, !isPlaying)

  function isLocked(target: CoachTarget): boolean {
    return coach.message !== null && !coach.playableTargets.includes(target)
  }

  useLayoutEffect(() => {
    const bounds = boardAreaRef.current?.getBoundingClientRect()
    if (bounds && bounds.width > 0 && bounds.height > 0) {
      setSize(worldSize(world.columns, bounds.width, bounds.height))
    }
  }, [world])

  useEffect(() => {
    let isMounted = true

    void animationsFinished(boardFrameRef.current).then(() => {
      if (isMounted) setIsFrameBooted(true)
    })
    void animationsFinished(lastPanelRef.current?.firstElementChild).then(() => {
      if (isMounted) setArePanelsBooted(true)
    })

    return () => {
      isMounted = false
    }
  }, [])

  const notifyEntered = useEffectEvent(onEntered)

  useEffect(() => {
    if (isBooted) notifyEntered()
  }, [isBooted])

  useEffect(() => {
    game?.level.recordHover(hoveredCell && inspection ? { cell: hoveredCell, inspection } : null)
  }, [game, hoveredCell, inspection])

  useEffect(() => {
    if (!game || !isPaused) return

    return game.hold()
  }, [game, isPaused])

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!game || !isPlaying || event.repeat || hasModifier(event)) return

    if (event.key === ' ') {
      event.preventDefault()
      setPressedControl('toggle')
      game.toggleRunning()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      setPressedControl('step')
      game.step()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setMenuView('menu')
    }
  })

  const pauseOnBlur = useEffectEvent(() => {
    setPressedControl(null)
    setIsWindowBlurred(true)
    if (isPlaying) setMenuView('menu')
  })

  useEffect(() => {
    const releaseControl = () => setPressedControl(null)
    const resumeOnFocus = () => setIsWindowBlurred(false)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', releaseControl)
    window.addEventListener('blur', pauseOnBlur)
    window.addEventListener('focus', resumeOnFocus)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', releaseControl)
      window.removeEventListener('blur', pauseOnBlur)
      window.removeEventListener('focus', resumeOnFocus)
    }
  }, [])

  return (
    <main
      inert={!isBooted || isLeaving}
      className="grid h-full grid-cols-[minmax(0,1fr)_400px] gap-4 p-4"
    >
      <div
        ref={boardFrameRef}
        className={cn('pixel-corners-md shadow-panel-framed relative p-1.5', bootAnimation)}
        {...coachTargetProps('board')}
      >
        <div ref={boardAreaRef} className="relative size-full">
          {!error && size && isFrameBooted && (
            <Board
              simulation={game?.simulation ?? null}
              brush={brush}
              showNeighborCounts
              onHoveredCellChange={setHoveredCell}
              onPaint={game?.recordPaint}
              className="size-full"
            />
          )}
          <BoardStatus error={error} isContextLost={isContextLost} />
        </div>
        <AchievementBanner achievements={runAchievements} />
      </div>

      <aside className="flex min-h-0 flex-col gap-4">
        <div
          className={cn('contents [--boot-order:1]', panelBootAnimation)}
          inert={isLocked('head')}
        >
          <LevelHeader world={world} level={level} onMenuOpen={() => setMenuView('menu')} />
        </div>
        <div
          className={cn('contents [--boot-order:2]', panelBootAnimation)}
          inert={isLocked('tasks')}
        >
          <TaskList
            world={world}
            level={level}
            canAskLuma={isPlaying && !coach.isActive}
            onAskLuma={askLuma}
          />
        </div>
        <div
          className={cn('contents [--boot-order:3]', panelBootAnimation)}
          inert={isLocked('kernel')}
        >
          <KernelPanel rule={rule} inspection={inspection} isProtected={isProtected} />
        </div>
        <div
          ref={lastPanelRef}
          className={cn('contents [--boot-order:4]', panelBootAnimation)}
          inert={isLocked('controls')}
        >
          <TimeControls
            isRunning={simulationState.isRunning}
            pressedControl={pressedControl}
            isDisabled={!isPlaying}
            onToggle={() => game?.toggleRunning()}
            onStep={() => game?.step()}
          />
        </div>
      </aside>

      <CoachOverlay coach={coach} isSuspended={!isPlaying} />
      <PauseMenu
        view={canShowDialogs ? menuView : null}
        canGoToNextWorld={canGoToNextWorld && clearedRun !== null}
        onResume={() => setMenuView(null)}
        onSettingsOpen={() => setMenuView('settings')}
        onSettingsClose={() => setMenuView('menu')}
        onNextWorld={onNextWorld}
        onRestart={onRestart}
        onMap={onMap}
      />
      <EndScreen
        run={isEndScreenOpen && canShowDialogs ? clearedRun : null}
        achievements={runAchievements}
        canGoToNextWorld={canGoToNextWorld}
        canOpenLab={canOpenLab}
        onNextWorld={onNextWorld}
        onStay={() => setIsStaying(true)}
        onRestart={onRestart}
        onMap={onMap}
        onOpenLab={onOpenLab}
      />
    </main>
  )
}
