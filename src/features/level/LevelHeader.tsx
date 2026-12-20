import { formatClock } from '@src/features/level/clock.ts'
import { coachTargetProps } from '@src/features/level/coachTarget.ts'
import type { Level } from '@src/game/level.ts'
import { starsFor } from '@src/game/progress.ts'
import type { GameWorld } from '@src/game/worlds.ts'
import { useStoreValue } from '@src/runtime/react/useStoreState.ts'
import { Button } from '@src/ui/Button.tsx'
import { Panel } from '@src/ui/Panel.tsx'
import { Stars } from '@src/ui/Stars.tsx'
import { useTranslation } from 'react-i18next'

type LevelHeaderProps = {
  world: GameWorld
  level: Level | null
  onMenuOpen: () => void
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 7 6" className="size-4" shapeRendering="crispEdges" aria-hidden>
      <path fill="currentColor" d="M0 0h7v1H0zM0 2.5h7v1H0zM0 5h7v1H0z" />
    </svg>
  )
}

export function LevelHeader({ world, level, onMenuOpen }: LevelHeaderProps) {
  const { t } = useTranslation()
  const seconds = useStoreValue(level, (state) => Math.floor(state.elapsedSeconds), 0)
  const stars = starsFor(seconds, world.referenceSeconds)

  return (
    <Panel className="flex items-center gap-4 px-4 py-3" {...coachTargetProps('head')}>
      <Button
        variant="secondary"
        size="icon"
        aria-label={t('level.menu')}
        title={t('level.menu')}
        onClick={onMenuOpen}
      >
        <MenuIcon />
      </Button>
      <h1 className="text-yellow line-clamp-2 min-h-[2lh] min-w-0 flex-1 content-center text-lg leading-tight font-bold">
        {t(`worlds.${world.id}.name`)}
      </h1>
      <span className="flex items-center gap-3">
        <span
          className="min-w-[5ch] text-right font-mono text-xl"
          role="timer"
          aria-label={t('level.clock')}
        >
          {formatClock(seconds)}
        </span>
        <Stars count={stars} label={t('level.starsLabel', { count: stars })} />
      </span>
    </Panel>
  )
}
