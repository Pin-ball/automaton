import type { Interval } from '@src/engine/index.ts'

type RangeChartProps = { neighborTotal: number; birth: Interval; survive: Interval }

const WIDTH = 100

const QUARTERS = [0, 1, 2, 3, 4]

function bar([min, max]: Interval, neighborTotal: number) {
  const x = (min / neighborTotal) * WIDTH

  return { x, width: Math.max(1, ((max - min) / neighborTotal) * WIDTH) }
}

export function RangeChart({ neighborTotal, birth, survive }: RangeChartProps) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} 14`}
      preserveAspectRatio="none"
      className="bg-panel-inset inset-ring-control h-14 w-full inset-ring-2"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <rect y="2" height="4" className="fill-yellow" {...bar(birth, neighborTotal)} />
      <rect y="7.5" height="4" className="fill-foreground" {...bar(survive, neighborTotal)} />
      {QUARTERS.map((quarter) => (
        <rect
          key={quarter}
          x={(quarter / 4) * (WIDTH - 0.5)}
          y="12.5"
          width="0.5"
          height="1.5"
          className="fill-border"
        />
      ))}
    </svg>
  )
}
