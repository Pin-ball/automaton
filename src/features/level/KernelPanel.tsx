import type { CellInspection, Interval, Rule } from '@src/engine/index.ts'
import { coachTargetProps } from '@src/features/coach/coachTarget.ts'
import { NeighborhoodGrid } from '@src/features/level/NeighborhoodGrid.tsx'
import type { CellVerdict } from '@src/game/cellVerdict.ts'
import { cellVerdict } from '@src/game/cellVerdict.ts'
import { cn } from '@src/ui/cn.ts'
import { Panel, PanelTitle } from '@src/ui/Panel.tsx'
import { WORLD_PALETTE } from '@src/ui/worldPalette.ts'
import { useTranslation } from 'react-i18next'

type KernelPanelProps = {
  rule: Rule
  inspection: CellInspection | null
  isProtected: boolean
}

type RuleLine = { text: string; isApplied: boolean }

type Outcome = { text: string; textClass: string }

const VERDICT_TEXT_CLASSES: Record<CellVerdict, string> = {
  born: 'text-cyan',
  survives: 'text-cyan',
  dies: 'text-coral',
  empty: 'text-foreground-dim',
}

function formatIntervals(list: readonly Interval[]): string {
  return list.map(([min, max]) => (min === max ? `${min}` : `${min}–${max}`)).join(', ')
}

function CellSwatch({ value, label }: { value: number; label: string }) {
  return (
    <i
      role="img"
      aria-label={label}
      className="pixel-corners-sm inset-ring-border size-6 shrink-0 inset-ring-2"
      style={{
        background: `color-mix(in srgb, ${WORLD_PALETTE.alive} ${Math.round(value * 100)}%, ${WORLD_PALETTE.dead})`,
      }}
    />
  )
}

export function KernelPanel({ rule, inspection, isProtected }: KernelPanelProps) {
  const { t } = useTranslation()
  const { growth, kernel } = rule
  const shown = isProtected ? null : inspection

  function summary(reading: CellInspection): string {
    if (growth.kind === 'gaussian')
      return t('level.kernel.weightedSum', { value: reading.sum.toFixed(2) })

    const count = Math.round(reading.sum)
    return kernel.radius === 1
      ? t('level.kernel.liveNeighbors', { count })
      : t('level.kernel.liveInReach', { count })
  }

  function outcome(reading: CellInspection): Outcome {
    if (growth.kind === 'counts') {
      const verdict = cellVerdict(reading)
      return { text: t(`level.kernel.${verdict}`), textClass: VERDICT_TEXT_CLASSES[verdict] }
    }

    if (reading.growth > 0) return { text: t('level.kernel.grows'), textClass: 'text-cyan' }

    const text = reading.sum < growth.mu ? t('level.kernel.tooEmpty') : t('level.kernel.tooCrowded')
    return { text, textClass: 'text-coral' }
  }

  function ruleLines(): RuleLine[] {
    if (growth.kind === 'gaussian') {
      const isGrowing = (shown?.growth ?? 0) > 0
      return [
        {
          text: t('level.kernel.growsNear', { value: growth.mu }),
          isApplied: Boolean(shown) && isGrowing,
        },
        { text: t('level.kernel.fadesOtherwise'), isApplied: Boolean(shown) && !isGrowing },
      ]
    }

    const verdict = shown ? cellVerdict(shown) : null
    return [
      {
        text: t('level.kernel.bornWith', { counts: formatIntervals(growth.birth) }),
        isApplied: verdict === 'born',
      },
      {
        text: t('level.kernel.survivesWith', { counts: formatIntervals(growth.survive) }),
        isApplied: verdict === 'survives',
      },
      { text: t('level.kernel.otherCounts'), isApplied: verdict === 'dies' || verdict === 'empty' },
    ]
  }

  const shownOutcome = shown ? outcome(shown) : null

  return (
    <Panel className="flex flex-col gap-3 px-4 py-3.5" {...coachTargetProps('kernel')}>
      <PanelTitle>{t('level.kernel.title')}</PanelTitle>
      <div className="flex items-center gap-4">
        <NeighborhoodGrid side={2 * kernel.radius + 1} neighborhood={shown?.neighborhood ?? null} />
        <div className="grid min-w-0 flex-1">
          <div
            className={cn('flex flex-col gap-2 [grid-area:1/1]', !shown && 'invisible')}
            aria-hidden={!shown}
          >
            <b className="min-h-[2lh] font-mono text-xl leading-tight">{shown && summary(shown)}</b>
            <span className="flex items-center gap-2">
              <CellSwatch value={shown?.value ?? 0} label={t('level.kernel.now')} />
              <span className="text-foreground-dim" aria-hidden>
                ▶
              </span>
              <CellSwatch value={shown?.next ?? 0} label={t('level.kernel.next')} />
            </span>
            <span className={cn('min-h-[2lh] leading-tight', shownOutcome?.textClass)}>
              {shownOutcome?.text}
            </span>
          </div>
          {!shown && (
            <span className="text-foreground-dim self-center [grid-area:1/1]">
              {isProtected ? t('level.kernel.protected') : t('level.kernel.idle')}
            </span>
          )}
        </div>
      </div>
      <ul
        className="flex min-h-[calc(3lh+2rem)] flex-col gap-1 text-sm"
        {...coachTargetProps('rule')}
      >
        {ruleLines().map(({ text, isApplied }) => (
          <li
            key={text}
            className={cn(
              'pixel-corners-sm px-2 py-1',
              isApplied ? 'bg-yellow text-yellow-foreground font-bold' : 'text-foreground-muted',
            )}
          >
            {text}
          </li>
        ))}
      </ul>
    </Panel>
  )
}
