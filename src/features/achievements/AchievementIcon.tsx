import type { IconColorKey } from '@src/features/achievements/achievementIcons.ts'
import {
  ACHIEVEMENT_ICONS,
  ICON_COLORS,
  ICON_PIXELS,
  UNEARNED_ICON_COLOR,
} from '@src/features/achievements/achievementIcons.ts'
import type { AchievementId } from '@src/game/worlds.ts'

type AchievementIconProps = { id: AchievementId; isEarned: boolean }

type PixelRun = { x: number; y: number; width: number; color: IconColorKey }

function isIconColorKey(key: string): key is IconColorKey {
  return key in ICON_COLORS
}

function pixelRuns(rows: readonly string[]): PixelRun[] {
  const runs: PixelRun[] = []

  rows.forEach((row, y) => {
    let x = 0

    while (x < row.length) {
      const key = row[x] ?? '.'
      let width = 1
      while (row[x + width] === key) width++

      if (isIconColorKey(key)) runs.push({ x, y, width, color: key })
      x += width
    }
  })

  return runs
}

export function AchievementIcon({ id, isEarned }: AchievementIconProps) {
  return (
    <svg
      viewBox={`0 0 ${ICON_PIXELS} ${ICON_PIXELS}`}
      shapeRendering="crispEdges"
      className="size-8.25 shrink-0"
      aria-hidden
    >
      {pixelRuns(ACHIEVEMENT_ICONS[id]).map(({ x, y, width, color }) => (
        <rect
          key={`${x}:${y}`}
          x={x}
          y={y}
          width={width}
          height={1}
          fill={isEarned ? ICON_COLORS[color] : UNEARNED_ICON_COLOR}
        />
      ))}
    </svg>
  )
}
