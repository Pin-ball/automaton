import { BenchResults } from '@src/features/engine/BenchResults.tsx'
import type { BenchResult } from '@src/features/engine/bench.ts'
import { milliseconds, runBench } from '@src/features/engine/bench.ts'
import {
  PREVIEW_HEIGHT,
  PREVIEW_RULE,
  PREVIEW_WIDTH,
  setUpPreviewWorld,
} from '@src/features/engine/preview.ts'
import { useWorldStats } from '@src/features/engine/useWorldStats.ts'
import type { RuleName } from '@src/rules/catalog.ts'
import { ruleNames, rules } from '@src/rules/catalog.ts'
import { restart } from '@src/rules/start.ts'
import { Board } from '@src/runtime/react/Board.tsx'
import { useRuntime } from '@src/runtime/react/runtimeContext.ts'
import { useSimulation } from '@src/runtime/react/useSimulation.ts'
import { useSimulationState } from '@src/runtime/react/useSimulationState.ts'
import type { Cell } from '@src/runtime/stroke.ts'
import { cn } from '@src/ui/cn.ts'
import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

type ControlButtonProps = {
  isActive?: boolean
  isDisabled: boolean
  onClick: () => void
  children: ReactNode
}

function ControlButton({ isActive = false, isDisabled, onClick, children }: ControlButtonProps) {
  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onClick}
      className={cn(
        'pixel-corners-sm focus-visible:inset-ring-yellow px-3 py-1.5 text-sm focus-visible:inset-ring-3 focus-visible:outline-none disabled:opacity-50',
        isActive
          ? 'bg-yellow text-yellow-foreground focus-visible:inset-ring-yellow-foreground'
          : 'bg-control hover:bg-control-hover',
      )}
    >
      {children}
    </button>
  )
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export function EnginePreview() {
  const { t } = useTranslation()
  const { error } = useRuntime()
  const [ruleName, setRuleName] = useState<RuleName>(PREVIEW_RULE)
  const [hoveredCell, setHoveredCell] = useState<Cell | null>(null)
  const [benchResults, setBenchResults] = useState<BenchResult[]>([])
  const [isBenching, setIsBenching] = useState(false)
  const simulation = useSimulation({
    width: PREVIEW_WIDTH,
    height: PREVIEW_HEIGHT,
    rule: rules[PREVIEW_RULE].rule,
    stepsPerSecond: rules[PREVIEW_RULE].stepsPerSecond,
  })
  const simulationState = useSimulationState(simulation)
  const isDisabled = !simulation || Boolean(error)
  const stats = useWorldStats(simulation)

  useEffect(() => {
    if (simulation) setUpPreviewWorld(simulation.world)
  }, [simulation])

  function selectRule(name: RuleName) {
    if (!simulation) return

    simulation.world.adapt(rules[name].rule)
    simulation.setStepsPerSecond(rules[name].stepsPerSecond)
    setRuleName(name)
  }

  function startBench() {
    if (!simulation || isBenching) return

    const release = simulation.hold()
    setIsBenching(true)
    setBenchResults([])
    runBench((result) => setBenchResults((results) => [...results, result]))
      .catch(reportError)
      .finally(() => {
        release()
        setIsBenching(false)
      })
  }

  const status = [
    t('enginePreview.size', { width: PREVIEW_WIDTH, height: PREVIEW_HEIGHT }),
    t('enginePreview.generation', { value: stats.generation }),
    t('enginePreview.population', { value: stats.population ?? '—' }),
    t('enginePreview.mass', { value: stats.mass?.toFixed(1) ?? '—' }),
    t('enginePreview.stepTime', { value: milliseconds(stats.stepTime) }),
    ...(hoveredCell ? [t('enginePreview.cell', hoveredCell)] : []),
  ]

  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-4 p-6">
      <header className="flex w-full max-w-5xl items-baseline justify-between">
        <h1 className="font-medium">{t('enginePreview.title')}</h1>
        <p className="text-foreground-dim font-mono text-lg">{status.join(' · ')}</p>
      </header>

      {error ? (
        <p className="text-coral">{t('enginePreview.error', { message: describe(error) })}</p>
      ) : (
        <Board
          simulation={simulation}
          brush={rules[ruleName].brush}
          showNeighborCounts
          onHoveredCellChange={setHoveredCell}
          className="w-full max-w-5xl"
          style={{ aspectRatio: `${PREVIEW_WIDTH} / ${PREVIEW_HEIGHT}` }}
        />
      )}

      <footer className="flex w-full max-w-5xl flex-wrap items-center gap-2">
        {ruleNames.map((name) => (
          <ControlButton
            key={name}
            isActive={ruleName === name}
            isDisabled={isDisabled}
            onClick={() => selectRule(name)}
          >
            {t(`rules.${name}`)}
          </ControlButton>
        ))}
        <span className="bg-border mx-2 h-6 w-px" />
        <ControlButton isDisabled={isDisabled} onClick={() => simulation?.toggle()}>
          {simulationState.isRunning ? t('enginePreview.pause') : t('enginePreview.play')}
        </ControlButton>
        <ControlButton isDisabled={isDisabled} onClick={() => simulation?.stepOnce()}>
          {t('enginePreview.step')}
        </ControlButton>
        <ControlButton
          isDisabled={isDisabled}
          onClick={() => simulation && restart(simulation.world, ruleName)}
        >
          {t('enginePreview.restart')}
        </ControlButton>
        <ControlButton isDisabled={isDisabled} onClick={() => simulation?.world.clear()}>
          {t('enginePreview.clear')}
        </ControlButton>
        <ControlButton isActive={isBenching} isDisabled={isDisabled} onClick={startBench}>
          {isBenching ? t('enginePreview.benching') : t('enginePreview.bench')}
        </ControlButton>
        <label className="text-foreground-dim ml-auto flex items-center gap-2 font-mono text-lg">
          {t('enginePreview.stepsPerSecond', { value: simulationState.stepsPerSecond })}
          <input
            type="range"
            disabled={isDisabled}
            min={1}
            max={60}
            value={simulationState.stepsPerSecond}
            onChange={(event) => simulation?.setStepsPerSecond(Number(event.target.value))}
          />
        </label>
      </footer>

      {(isBenching || benchResults.length > 0) && <BenchResults results={benchResults} />}
    </main>
  )
}
