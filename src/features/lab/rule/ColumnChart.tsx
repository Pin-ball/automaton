import type { ReactNode } from 'react'

type ChartColumn = { y: number; height: number; className: string }

type ColumnChartProps = { columnAt: (column: number) => ChartColumn; children?: ReactNode }

export const CHART_COLUMNS = 60

export const CHART_HEIGHT = 22

const COLUMN_INDEXES = Array.from({ length: CHART_COLUMNS }, (_, column) => column)

export function ColumnChart({ columnAt, children }: ColumnChartProps) {
  return (
    <svg
      viewBox={`0 0 ${CHART_COLUMNS} ${CHART_HEIGHT}`}
      preserveAspectRatio="none"
      className="bg-panel-inset inset-ring-control h-22 w-full inset-ring-2"
      shapeRendering="crispEdges"
      aria-hidden
    >
      {children}
      {COLUMN_INDEXES.map((column) => (
        <rect key={column} x={column} width="1" {...columnAt(column)} />
      ))}
    </svg>
  )
}
