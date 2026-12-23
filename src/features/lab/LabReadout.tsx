import type { Stats } from '@src/engine/index.ts'
import { useTranslation } from 'react-i18next'

type LabReadoutProps = { stats: Stats | null; isRunning: boolean; isShades: boolean }

export function LabReadout({ stats, isRunning, isShades }: LabReadoutProps) {
  const { t } = useTranslation()

  if (!stats) return null

  const amount = isShades
    ? t('lab.readout.light', { value: Math.round(stats.mass) })
    : t('lab.readout.cells', { count: stats.population })
  const parts = [t('lab.readout.generation', { count: stats.generation }), amount]

  return (
    <p className="text-foreground-dim bg-shade/70 px-2 pt-0.5 pb-1 font-mono text-lg leading-none">
      {parts.join(' · ')}
      {!isRunning && <span className="text-yellow"> · {t('lab.readout.paused')}</span>}
    </p>
  )
}
