import { worldPath } from '@src/app/paths.ts'
import { AchievementsModal } from '@src/features/map/AchievementsModal.tsx'
import { MapGreeting } from '@src/features/map/MapGreeting.tsx'
import { worldStops } from '@src/features/map/mapStops.ts'
import { WorldMap } from '@src/features/map/WorldMap.tsx'
import { progressStore } from '@src/game/progress.ts'
import { Button } from '@src/ui/Button.tsx'
import type { MouseEvent } from 'react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useStore } from 'zustand'

const CHEAT_CLICK_COUNT = 5
const CHEAT_CLICK_GAP_MS = 600

export function MapScreen() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false)
  const cheatClicks = useRef({ count: 0, lastAtMs: 0 })
  const progress = useStore(progressStore)
  const stops = worldStops(progress)

  function countCheatClick(event: MouseEvent) {
    const clicks = cheatClicks.current
    clicks.count = event.timeStamp - clicks.lastAtMs < CHEAT_CLICK_GAP_MS ? clicks.count + 1 : 1
    clicks.lastAtMs = event.timeStamp

    if (clicks.count === CHEAT_CLICK_COUNT) progress.unlockAllWorlds()
  }

  return (
    <main className="relative h-full overflow-clip">
      <WorldMap stops={stops} onWorldChosen={(id) => navigate(worldPath(id))} />
      <header className="pointer-events-none absolute top-8 left-10 z-10">
        <h1 className="text-display text-yellow text-shadow-title font-bold uppercase">
          <button
            type="button"
            tabIndex={-1}
            className="pointer-events-auto cursor-default uppercase"
            onClick={countCheatClick}
          >
            {t('app.title')}
          </button>
        </h1>
        <p className="text-foreground-muted mt-2 ml-1">{t('map.tagline')}</p>
      </header>
      <Button
        variant="secondary"
        className="absolute top-8 right-9 z-10"
        onClick={() => setIsAchievementsOpen(true)}
      >
        {t('map.achievements')}
      </Button>
      <MapGreeting stops={stops} areAllWorldsUnlocked={progress.areAllWorldsUnlocked} />
      <AchievementsModal
        open={isAchievementsOpen}
        earnedIds={progress.achievements}
        onClose={() => setIsAchievementsOpen(false)}
      />
    </main>
  )
}
