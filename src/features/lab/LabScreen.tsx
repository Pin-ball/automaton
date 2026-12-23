import type { Rule } from '@src/engine/index.ts'
import { CoachOverlay } from '@src/features/coach/CoachOverlay.tsx'
import { coachTargetProps } from '@src/features/coach/coachTarget.ts'
import { LabCreatureLibrary } from '@src/features/lab/LabCreatureLibrary.tsx'
import type { LabMenuView } from '@src/features/lab/LabMenu.tsx'
import { LabMenu } from '@src/features/lab/LabMenu.tsx'
import type { LabControl, OpenOptions } from '@src/features/lab/LabRail.tsx'
import { LabRail } from '@src/features/lab/LabRail.tsx'
import { LabReadout } from '@src/features/lab/LabReadout.tsx'
import { LabRuleLibrary } from '@src/features/lab/LabRuleLibrary.tsx'
import { LabRulePanel } from '@src/features/lab/LabRulePanel.tsx'
import type { LabAction } from '@src/features/lab/labShortcuts.ts'
import { labActionFor } from '@src/features/lab/labShortcuts.ts'
import type { LibraryKind } from '@src/features/lab/library/useLabLibraries.ts'
import { useLabLibraries } from '@src/features/lab/library/useLabLibraries.ts'
import { useRulePreviews } from '@src/features/lab/rule/useRulePreviews.ts'
import { useLabCoach } from '@src/features/lab/useLabCoach.ts'
import { useLabSimulation } from '@src/features/lab/useLabSimulation.ts'
import { useShortcutLabel } from '@src/features/lab/useShortcutLabel.ts'
import type { LabCreature, LabCreatureId } from '@src/game/labCreatures.ts'
import { creatureCells, creatureLivesIn, LAB_CREATURES } from '@src/game/labCreatures.ts'
import type { LabLock } from '@src/game/labLocks.ts'
import type { LabRule } from '@src/game/labRules.ts'
import { FIRST_LAB_RULE, openLabRules, ruleTransition, siblingRule } from '@src/game/labRules.ts'
import type { BrushSize, FillAmount, FreeSpan, LabLayout, LabTool } from '@src/game/labSetup.ts'
import { fillLab, labBrush, labLayout, nextBrushSize } from '@src/game/labSetup.ts'
import { progressStore } from '@src/game/progress.ts'
import { ruleFamily } from '@src/game/ruleSettings.ts'
import { BoardStatus } from '@src/layout/BoardStatus.tsx'
import { useIsScreenTooSmall } from '@src/layout/useIsScreenTooSmall.ts'
import type { QuarterTurns } from '@src/patterns/grid.ts'
import { nextQuarterTurn, rotatedGrid } from '@src/patterns/grid.ts'
import { Board } from '@src/runtime/react/Board.tsx'
import { useRuntime } from '@src/runtime/react/runtimeContext.ts'
import { useSimulationState } from '@src/runtime/react/useSimulationState.ts'
import { useSimulationStats } from '@src/runtime/react/useSimulationStats.ts'
import { animationsFinished } from '@src/ui/animationsFinished.ts'
import { Button } from '@src/ui/Button.tsx'
import { cn } from '@src/ui/cn.ts'
import { Kbd } from '@src/ui/Kbd.tsx'
import { Panel } from '@src/ui/Panel.tsx'
import type { ToastMessage } from '@src/ui/Toast.tsx'
import { Toast } from '@src/ui/Toast.tsx'
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from 'zustand'

type LabScreenProps = {
  isLeaving: boolean
  onEntered: () => void
  onMap: () => void
}

const LIBRARY_TITLES = {
  rules: 'lab.library.title',
  creatures: 'lab.bestiary.open',
} as const satisfies Record<LibraryKind, string>

const LIBRARY_PANEL_CLASSES: Record<LibraryKind, string> = {
  rules: 'right-86 w-125',
  creatures: 'left-21 w-120',
}

const EXPANDED_LIBRARY_ACTIONS: readonly LabAction[] = ['menu', 'shortcuts', 'stamp']

function handlesKeyItself(target: EventTarget | null, action: LabAction): boolean {
  if (!(target instanceof Element) || action === 'menu') return false
  const input = target.closest('input')
  if (input) return input.type !== 'range' || action === 'step' || action === 'toggle'

  return action === 'toggle' && target.closest('[role="dialog"]') !== null
}

function sideLibraryBounds(
  kind: LibraryKind,
  library: HTMLElement,
  gap: number,
): Partial<FreeSpan> {
  return kind === 'rules'
    ? { right: library.offsetLeft - gap }
    : { left: library.offsetLeft + library.offsetWidth + gap }
}

function freeSpanBetween(rail: HTMLElement, rulePanel: HTMLElement): FreeSpan {
  const edgeGap = rail.offsetLeft

  return {
    left: rail.offsetLeft + rail.offsetWidth + edgeGap,
    right: rulePanel.offsetLeft - edgeGap,
  }
}

export function LabScreen({ isLeaving, onEntered, onMap }: LabScreenProps) {
  const { t } = useTranslation()
  const shortcutLabel = useShortcutLabel()
  const { error, isContextLost } = useRuntime()
  const boardAreaRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const rulePanelRef = useRef<HTMLElement>(null)
  const libraryRef = useRef<HTMLElement>(null)
  const lastToastId = useRef(0)
  const [layout, setLayout] = useState<LabLayout | null>(null)
  const [freeSpan, setFreeSpan] = useState<FreeSpan | null>(null)
  const [isBooted, setIsBooted] = useState(false)
  const [menuView, setMenuView] = useState<LabMenuView | null>(null)
  const [isUiHidden, setIsUiHidden] = useState(false)
  const [pressedControl, setPressedControl] = useState<LabControl | null>(null)
  const [openOptions, setOpenOptions] = useState<OpenOptions | null>(null)
  const [tool, setTool] = useState<LabTool>('brush')
  const [brushSize, setBrushSize] = useState<BrushSize>('small')
  const [fillAmount, setFillAmount] = useState<FillAmount>('medium')
  const [showTrails, setShowTrails] = useState(true)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [labRule, setLabRule] = useState<LabRule>(FIRST_LAB_RULE)
  const [rule, setRule] = useState<Rule>(FIRST_LAB_RULE.rule)
  const [creatureId, setCreatureId] = useState<LabCreatureId | null>(null)
  const [rotation, setRotation] = useState<QuarterTurns>(0)
  const [libraryBounds, setLibraryBounds] = useState<Partial<FreeSpan> | null>(null)
  const progress = useStore(progressStore)
  const openRules = openLabRules(progress)
  const previews = useRulePreviews(labRule.id)
  const simulation = useLabSimulation(layout)
  const simulationState = useSimulationState(simulation)
  const stats = useSimulationStats(simulation)
  const isScreenTooSmall = useIsScreenTooSmall()
  const isPaused = menuView !== null || isScreenTooSmall || isLeaving || isContextLost
  const isPlaying = isBooted && simulation !== null && !isPaused && !error
  const { coach, replayTour } = useLabCoach(simulation !== null && !error, !isPlaying)

  const isBoardEmpty = stats !== null && stats.population === 0 && stats.mass === 0
  const family = ruleFamily(rule)
  const bootAnimation = !isBooted && 'motion-safe:animate-boot motion-reduce:animate-fade-in'
  const hiddenUi = isUiHidden && 'pointer-events-none opacity-0'
  const libraries = useLabLibraries(isUiHidden)
  const { shownKind, isExpanded } = libraries
  const creature = LAB_CREATURES.find(({ id }) => id === creatureId) ?? null
  const stamp = creature
    ? { creature, cells: rotatedGrid(creatureCells(creature, rule), rotation) }
    : null
  const freeLeft = Math.max(freeSpan?.left ?? 0, libraryBounds?.left ?? 0)
  const freeRight = Math.min(freeSpan?.right ?? 0, libraryBounds?.right ?? Number.POSITIVE_INFINITY)

  if (openOptions && (isUiHidden || !isPlaying)) setOpenOptions(null)

  useLayoutEffect(() => {
    const boardArea = boardAreaRef.current
    const rail = railRef.current
    const rulePanel = rulePanelRef.current
    if (!boardArea || !rail || !rulePanel) return

    const { offsetWidth: width, offsetHeight: height } = boardArea
    if (width === 0 || height === 0) return

    const measuredSpan = freeSpanBetween(rail, rulePanel)
    setLayout(labLayout(width, height, measuredSpan))
    setFreeSpan(measuredSpan)
  }, [])

  const measureFreeSpan = useEffectEvent(() => {
    const rail = railRef.current
    const rulePanel = rulePanelRef.current
    const library = libraryRef.current
    if (!rail || !rulePanel) return

    setFreeSpan(freeSpanBetween(rail, rulePanel))
    if (library && shownKind && !isExpanded) {
      setLibraryBounds(sideLibraryBounds(shownKind, library, rail.offsetLeft))
    }
  })

  useEffect(() => {
    window.addEventListener('resize', measureFreeSpan)

    return () => window.removeEventListener('resize', measureFreeSpan)
  }, [])

  useLayoutEffect(() => {
    const library = libraryRef.current
    const rail = railRef.current
    if (!library || !rail || !shownKind || isExpanded) {
      setLibraryBounds(null)
      return
    }

    setLibraryBounds(sideLibraryBounds(shownKind, library, rail.offsetLeft))
  }, [shownKind, isExpanded])

  useEffect(() => {
    let isMounted = true

    void Promise.all([
      animationsFinished(railRef.current),
      animationsFinished(rulePanelRef.current),
    ]).then(() => {
      if (isMounted) setIsBooted(true)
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
    if (!simulation || !isPaused) return

    return simulation.hold()
  }, [simulation, isPaused])

  function showToast(text: string) {
    lastToastId.current += 1
    setToast({ id: lastToastId.current, text })
  }

  function toggleTrails() {
    showToast(showTrails ? t('lab.view.trails.hidden') : t('lab.view.trails.shown'))
    setShowTrails(!showTrails)
  }

  function fill() {
    if (simulation) fillLab(simulation.world, fillAmount)
  }

  function applyRule(next: Rule) {
    simulation?.world.setRule(next)
    setRule(next)
  }

  function withCurrentEdge(chosen: LabRule): Rule {
    return { ...chosen.rule, edge: rule.edge }
  }

  function chooseRule(chosen: LabRule) {
    if (!simulation) return

    const { world } = simulation
    const next = withCurrentEdge(chosen)
    const occupiedShare = stats ? stats.mass / (world.width * world.height) : 1
    const transition = ruleTransition(rule, next, occupiedShare)

    if (transition === 'adapt') world.adapt(next)
    else world.setRule(next)

    if (transition === 'fill') {
      fillLab(world, fillAmount)
      showToast(t('lab.rule.filled', { name: t(`lab.rules.${chosen.id}`) }))
    }

    setLabRule(chosen)
    setRule(next)
    if (creature && !creatureLivesIn(creature, chosen.id)) dropCreature()
  }

  function dropCreature() {
    setCreatureId(null)
    if (tool === 'stamp') setTool('brush')
  }

  function chooseRuleFromLibrary(chosen: LabRule) {
    if (chosen !== labRule) chooseRule(chosen)
    libraries.closeIfExpanded()
  }

  function chooseCreature(chosen: LabCreature) {
    setCreatureId(chosen.id)
    setRotation(0)
    setTool('stamp')
    libraries.closeIfExpanded()
  }

  function chooseTool(chosen: LabTool) {
    if (openOptions && openOptions.kind !== chosen) setOpenOptions(null)
    if (chosen !== 'stamp') {
      setTool(chosen)
      return
    }

    if (creature) setTool('stamp')
    libraries.open('creatures')
  }

  function rotate() {
    if (creature) setRotation(nextQuarterTurn(rotation))
  }

  function showLocked(name: string, lock: LabLock) {
    showToast(
      lock.kind === 'world'
        ? t('lab.library.lockedWorld', { world: t(`worlds.${lock.worldId}.name`), name })
        : t('lab.library.lockedChallenge', {
            challenge: t(`challenges.${lock.challengeId}.name`),
            name,
          }),
    )
  }

  function runAction(action: LabAction) {
    if (!simulation) return

    switch (action) {
      case 'toggle':
        setPressedControl('toggle')
        simulation.toggle()
        break
      case 'step':
        setPressedControl('step')
        simulation.stepOnce()
        break
      case 'brush':
      case 'eraser':
      case 'stamp':
        chooseTool(action)
        break
      case 'rotate':
        rotate()
        break
      case 'smaller':
        setBrushSize((size) => nextBrushSize(size, -1))
        break
      case 'larger':
        setBrushSize((size) => nextBrushSize(size, 1))
        break
      case 'trails':
        toggleTrails()
        break
      case 'hideUi':
        setIsUiHidden((isHidden) => !isHidden)
        break
      case 'menu':
        if (shownKind) libraries.close()
        else setMenuView('menu')
        break
      case 'shortcuts':
        setMenuView('shortcuts')
        break
    }
  }

  function replayLabTour() {
    setMenuView(null)
    setIsUiHidden(false)
    libraries.close()
    replayTour()
  }

  const openToolOptions = useEffectEvent((event: MouseEvent) => {
    event.preventDefault()
    if (isPlaying && !isUiHidden && !coach.isActive) {
      setOpenOptions({ kind: tool, anchor: { x: event.clientX, y: event.clientY } })
    }
  })

  useEffect(() => {
    const boardArea = boardAreaRef.current
    boardArea?.addEventListener('contextmenu', openToolOptions)

    return () => boardArea?.removeEventListener('contextmenu', openToolOptions)
  }, [])

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const action = labActionFor(event)
    if (!action || event.repeat || !isBooted || isLeaving) return
    if (handlesKeyItself(event.target, action)) return

    if (action === 'shortcuts' && menuView !== null) {
      event.preventDefault()
      setMenuView(menuView === 'shortcuts' ? null : 'shortcuts')
      return
    }
    if (!isPlaying || (coach.isActive && action !== 'menu')) return
    if (isExpanded && !EXPANDED_LIBRARY_ACTIONS.includes(action)) return

    event.preventDefault()
    runAction(action)
  })

  const pauseOnBlur = useEffectEvent(() => {
    setPressedControl(null)
    if (isPlaying) setMenuView('menu')
  })

  useEffect(() => {
    const releaseControl = () => setPressedControl(null)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', releaseControl)
    window.addEventListener('blur', pauseOnBlur)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', releaseControl)
      window.removeEventListener('blur', pauseOnBlur)
    }
  }, [])

  return (
    <main inert={!isBooted || isLeaving} className="relative h-full overflow-clip">
      <div ref={boardAreaRef} className="absolute inset-0">
        {!error && layout && (
          <Board
            simulation={simulation}
            brush={labBrush(tool, brushSize, family)}
            stamp={tool === 'stamp' ? (stamp?.cells ?? null) : null}
            showBrushOutline
            showTrails={showTrails}
            className="size-full"
          />
        )}
        <BoardStatus error={error} isContextLost={isContextLost} />
      </div>

      {freeSpan && (
        <div
          className="@container pointer-events-none absolute inset-y-0"
          style={{ left: freeLeft, width: freeRight - freeLeft }}
          {...coachTargetProps('freeArea')}
        >
          {isBoardEmpty && !error && !isContextLost && (
            <p className="text-foreground-dim absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-sm">
              <b className="text-foreground mb-1 block text-lg">{t('lab.empty.title')}</b>
              {t('lab.empty.line')}
            </p>
          )}
          <div
            inert={isUiHidden}
            className={cn(
              'absolute bottom-4 left-0 transition-opacity duration-150 @max-xs:invisible',
              hiddenUi,
            )}
          >
            <LabReadout
              stats={stats}
              isRunning={simulationState.isRunning}
              isShades={family === 'shades'}
            />
          </div>
        </div>
      )}

      {freeSpan && (
        <div
          className="pointer-events-none absolute inset-y-0 z-30"
          style={{ left: freeSpan.left, width: freeSpan.right - freeSpan.left }}
        >
          <Toast
            message={toast}
            onDone={() => setToast(null)}
            className="absolute inset-x-0 bottom-14"
          />
        </div>
      )}

      <div
        ref={railRef}
        inert={isUiHidden || isExpanded || coach.message !== null}
        {...coachTargetProps('tools')}
        className={cn(
          'absolute inset-y-3 left-3 w-15 transition-opacity duration-150',
          bootAnimation,
          hiddenUi,
        )}
      >
        <Panel className="h-full">
          <LabRail
            tool={tool}
            stamp={stamp}
            rule={rule}
            brushSize={brushSize}
            fillAmount={fillAmount}
            isRunning={simulationState.isRunning}
            speed={simulationState.stepsPerSecond}
            showTrails={showTrails}
            pressedControl={pressedControl}
            isDisabled={!isPlaying}
            openOptions={openOptions}
            onMenuOpen={() => setMenuView('menu')}
            onOptionsChange={setOpenOptions}
            onToolChange={chooseTool}
            onBrushSizeChange={setBrushSize}
            onFillAmountChange={setFillAmount}
            onFill={fill}
            onClear={() => simulation?.world.clear()}
            onToggle={() => simulation?.toggle()}
            onStep={() => simulation?.stepOnce()}
            onSpeedChange={(speed) => simulation?.setStepsPerSecond(speed)}
            onTrailsToggle={toggleTrails}
            onUiHide={() => setIsUiHidden(true)}
            onRotate={rotate}
            onCreatureLibraryOpen={() => libraries.open('creatures')}
          />
        </Panel>
      </div>

      <Panel
        ref={rulePanelRef}
        inert={isUiHidden || !isPlaying || isExpanded || coach.message !== null}
        {...coachTargetProps('rule')}
        className={cn(
          'absolute inset-y-3 right-3 w-80 transition-opacity duration-150 [--boot-order:1]',
          bootAnimation,
          hiddenUi,
        )}
      >
        <LabRulePanel
          labRule={labRule}
          rule={rule}
          position={{ index: openRules.indexOf(labRule) + 1, total: openRules.length }}
          previews={previews}
          isLibraryOpen={shownKind === 'rules'}
          onLibraryToggle={() => libraries.toggle('rules')}
          onSiblingChoose={(step) => chooseRule(siblingRule(openRules, labRule, step))}
          onRuleEdit={applyRule}
          onEdgeToggle={() =>
            applyRule({ ...rule, edge: rule.edge === 'wrap' ? 'bounded' : 'wrap' })
          }
          onReset={() => applyRule(withCurrentEdge(labRule))}
        />
      </Panel>

      {isExpanded && (
        <div
          aria-hidden
          className="bg-shade/55 absolute inset-0 z-20"
          onPointerDown={libraries.close}
        />
      )}
      {shownKind && (
        <Panel
          ref={libraryRef}
          inert={!isPlaying}
          role={isExpanded ? 'dialog' : undefined}
          aria-modal={isExpanded || undefined}
          aria-label={t(LIBRARY_TITLES[shownKind])}
          className={cn(
            'absolute',
            isExpanded
              ? 'inset-x-12 inset-y-9 z-21 mx-auto max-w-6xl'
              : cn('inset-y-3 z-10', LIBRARY_PANEL_CLASSES[shownKind]),
          )}
        >
          {shownKind === 'rules' ? (
            <LabRuleLibrary
              current={labRule}
              previews={previews}
              progress={progress}
              isExpanded={isExpanded}
              onExpandToggle={libraries.toggleExpanded}
              onClose={libraries.close}
              onRuleChoose={chooseRuleFromLibrary}
              onLockedRuleChoose={(locked, lock) => showLocked(t(`lab.rules.${locked.id}`), lock)}
            />
          ) : (
            <LabCreatureLibrary
              labRule={labRule}
              rule={rule}
              creatureId={creatureId}
              progress={progress}
              isExpanded={isExpanded}
              onExpandToggle={libraries.toggleExpanded}
              onClose={libraries.close}
              onCreatureChoose={chooseCreature}
              onLockedCreatureChoose={(locked, lock) =>
                showLocked(t(`lab.creatures.${locked.id}`), lock)
              }
            />
          )}
        </Panel>
      )}

      {isUiHidden && (
        <Button
          variant="secondary"
          size="sm"
          className="absolute right-4 bottom-4"
          onClick={() => setIsUiHidden(false)}
        >
          {t('lab.showUi')}
          <Kbd>{shortcutLabel('hideUi')}</Kbd>
        </Button>
      )}

      <LabMenu
        view={isScreenTooSmall || isLeaving ? null : menuView}
        onResume={() => setMenuView(null)}
        onShortcutsOpen={() => setMenuView('shortcuts')}
        onSettingsOpen={() => setMenuView('settings')}
        onSettingsClose={() => setMenuView('menu')}
        onTourReplay={replayLabTour}
        onMap={onMap}
      />
      <CoachOverlay coach={coach} isSuspended={!isPlaying} />
    </main>
  )
}
