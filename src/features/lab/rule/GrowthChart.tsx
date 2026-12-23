import { gaussianGrowth } from '@src/engine/index.ts'
import { CHART_COLUMNS, CHART_HEIGHT, ColumnChart } from '@src/features/lab/rule/ColumnChart.tsx'

type GrowthChartProps = { mu: number; sigma: number }

const AXIS_Y = CHART_HEIGHT / 2

export function GrowthChart({ mu, sigma }: GrowthChartProps) {
  const reach = Math.min(1, mu * 2)

  function growthColumn(column: number) {
    const growth = gaussianGrowth(((column + 0.5) / CHART_COLUMNS) * reach, mu, sigma)
    const height = Math.max(0.5, Math.abs(growth) * (AXIS_Y - 1.5))
    const isGrowing = growth > 0

    return {
      y: isGrowing ? AXIS_Y - height : AXIS_Y,
      height,
      className: isGrowing ? 'fill-yellow' : 'fill-foreground-dim',
    }
  }

  return (
    <ColumnChart columnAt={growthColumn}>
      <rect x="0" y={AXIS_Y} width={CHART_COLUMNS} height="0.5" className="fill-border" />
    </ColumnChart>
  )
}
