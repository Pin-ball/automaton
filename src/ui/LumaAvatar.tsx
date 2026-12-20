import { cn } from '@src/ui/cn.ts'

type LumaAvatarProps = { isHappy: boolean; isBlinking: boolean; className?: string }

type PixelRun = { x: number; y: number; length: number; color: string }

const COLORS: Record<string, string> = {
  O: 'var(--color-border)',
  S: 'var(--color-panel-inset)',
  P: 'var(--color-panel)',
  C: 'var(--color-cyan)',
  W: 'var(--color-foreground)',
  Y: 'var(--color-yellow)',
  y: 'var(--color-yellow-shade)',
}

const SCREEN_ROWS = [
  '..OOOOOOOOOOOO..',
  '.OSSSSSSSSSSSSO.',
  'OSSSSSSSSSSSSSSO',
  'OSPPPPPPPPPPPPSO',
  'OSSSSSSSSSSSSSSO',
  'OSPPPPPPPPPPPPSO',
  'OSSSSSSSSSSSSSSO',
  'OSPPPPPPPPPPPPSO',
  'OSSSSSSSSSSSSSSO',
  'OSPPPPPPPPPPPPSO',
  'OSSSSSSSSSSSSSSO',
  'OSPPPPPPPPPPPPSO',
  'OSSSSSSSSSSSSSSO',
  'OSPPPPPPPPPyYPSO',
  '.OSSSSSSSSSSSSO.',
  '..OOOOOOOOOOOO..',
]

const OPEN_EYES_TOP = 4
const OPEN_EYES_ROWS = [
  '....WC....WC....',
  '....CC....CC....',
  '....CC....CC....',
  '....CC....CC....',
  '....CC....CC....',
]

const CLOSED_EYES_TOP = 7
const CLOSED_EYES_ROWS = ['....CC....CC....']

const HAPPY_EYES_TOP = 6
const HAPPY_EYES_ROWS = ['....WC....WC....', '...C..C..C..C...']

function pixelRuns(rows: readonly string[], top = 0): PixelRun[] {
  return rows.flatMap((row, index) => {
    const y = top + index
    const runs: PixelRun[] = []

    for (let x = 0; x < row.length; x++) {
      const color = COLORS[row.charAt(x)]
      if (!color) continue

      const previous = runs.at(-1)
      if (previous && previous.color === color && previous.x + previous.length === x) {
        previous.length++
      } else {
        runs.push({ x, y, length: 1, color })
      }
    }

    return runs
  })
}

const SCREEN_RUNS = pixelRuns(SCREEN_ROWS)
const OPEN_EYES_RUNS = pixelRuns(OPEN_EYES_ROWS, OPEN_EYES_TOP)
const CLOSED_EYES_RUNS = pixelRuns(CLOSED_EYES_ROWS, CLOSED_EYES_TOP)
const HAPPY_EYES_RUNS = pixelRuns(HAPPY_EYES_ROWS, HAPPY_EYES_TOP)

function PixelRuns({ runs, className }: { runs: readonly PixelRun[]; className?: string }) {
  return (
    <g className={className}>
      {runs.map(({ x, y, length, color }) => (
        <rect key={`${x}:${y}`} x={x} y={y} width={length} height={1} fill={color} />
      ))}
    </g>
  )
}

export function LumaAvatar({ isHappy, isBlinking, className }: LumaAvatarProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={cn('size-12', className)}
      aria-hidden
    >
      <PixelRuns runs={SCREEN_RUNS} />
      {isHappy ? (
        <PixelRuns runs={HAPPY_EYES_RUNS} />
      ) : (
        <>
          <PixelRuns
            runs={OPEN_EYES_RUNS}
            className={cn(isBlinking && 'animate-eyes-open motion-reduce:animate-none')}
          />
          {isBlinking && (
            <PixelRuns
              runs={CLOSED_EYES_RUNS}
              className="animate-eyes-closed opacity-0 motion-reduce:animate-none"
            />
          )}
        </>
      )}
    </svg>
  )
}
