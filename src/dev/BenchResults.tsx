import type { BenchResult } from '@src/dev/bench.ts'
import { BENCH_HEIGHT, BENCH_WIDTH, BUDGET_MS, milliseconds, scenarios } from '@src/dev/bench.ts'
import { cn } from '@src/ui/cn.ts'
import { useTranslation } from 'react-i18next'

export function BenchResults({ results }: { results: BenchResult[] }) {
  const { t } = useTranslation()

  return (
    <table className="w-full max-w-5xl font-mono text-lg">
      <thead className="text-foreground-dim text-left">
        <tr>
          <th className="py-2 font-normal">
            {t('dev.benchTitle', { width: BENCH_WIDTH, height: BENCH_HEIGHT, budget: BUDGET_MS })}
          </th>
          <th className="py-2 text-right font-normal">{t('dev.benchWallTime')}</th>
          <th className="py-2 text-right font-normal">{t('dev.benchStepTime')}</th>
          <th className="py-2 text-right font-normal">{t('dev.benchPopulation')}</th>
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
