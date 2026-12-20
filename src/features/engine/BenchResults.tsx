import type { BenchResult } from '@src/features/engine/bench.ts'
import {
  BENCH_HEIGHT,
  BENCH_WIDTH,
  BUDGET_MS,
  milliseconds,
  scenarios,
} from '@src/features/engine/bench.ts'
import { cn } from '@src/ui/cn.ts'
import { useTranslation } from 'react-i18next'

export function BenchResults({ results }: { results: BenchResult[] }) {
  const { t } = useTranslation()

  return (
    <table className="w-full max-w-5xl font-mono text-lg">
      <thead className="text-foreground-dim text-left">
        <tr>
          <th className="py-2 font-normal">
            {t('enginePreview.benchTitle', {
              width: BENCH_WIDTH,
              height: BENCH_HEIGHT,
              budget: BUDGET_MS,
            })}
          </th>
          <th className="py-2 text-right font-normal">{t('enginePreview.benchWallTime')}</th>
          <th className="py-2 text-right font-normal">{t('enginePreview.benchStepTime')}</th>
          <th className="py-2 text-right font-normal">{t('enginePreview.benchPopulation')}</th>
        </tr>
      </thead>
      <tbody>
        {scenarios.map(({ name }) => {
          const result = results.find((entry) => entry.name === name)
          return (
            <tr key={name} className="border-border border-t">
              <td className="py-2">{name}</td>
              <td
                className={cn(
                  'py-2 text-right',
                  result && result.wallTime > BUDGET_MS && 'text-coral',
                )}
              >
                {result ? milliseconds(result.wallTime) : '…'}
              </td>
              <td className="py-2 text-right">{result ? milliseconds(result.stepTime) : '…'}</td>
              <td className="py-2 text-right">{result?.population ?? '…'}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
