import { ringWeight } from '@src/engine/index.ts'
import { CHART_COLUMNS, CHART_HEIGHT, ColumnChart } from '@src/features/lab/rule/ColumnChart.tsx'

function ringColumn(column: number) {
  const distance = Math.abs((column + 0.5 - CHART_COLUMNS / 2) / (CHART_COLUMNS / 2))
  const weight = distance > 0 && distance < 1 ? ringWeight(distance) : 0
  const height = Math.round(weight * (CHART_HEIGHT - 3))

  return { y: CHART_HEIGHT - 1.5 - height, height, className: 'fill-yellow' }
}

export function RingChart() {
  return <ColumnChart columnAt={ringColumn} />
}
