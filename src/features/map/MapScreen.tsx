import { AchievementsModal } from '@src/features/map/AchievementsModal.tsx'
import { MapGreeting } from '@src/features/map/MapGreeting.tsx'
import { dockedStopIndex, stopIndexOf, worldStops } from '@src/features/map/mapStops.ts'
import { StartScreen } from '@src/features/map/StartScreen.tsx'
import { WorldMap } from '@src/features/map/WorldMap.tsx'
import { worldWave } from '@src/features/map/worldWave.ts'
import { progressStore } from '@src/game/progress.ts'
import type { WorldId } from '@src/game/worlds.ts'
import { Button } from '@src/ui/Button.tsx'
import type { ScreenPoint } from '@src/ui/screen.ts'
import { WaveLayer } from '@src/ui/WaveLayer.tsx'
import type { MouseEvent } from 'react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from 'zustand'

type MapScreenProps = {
  isCovered: boolean
  initialWorldId: WorldId | null
  onInitialWorldShown: (planetCenter: ScreenPoint) => void
  onWorldStarted: (worldId: WorldId) => void
}

type Travel = { worldId: WorldId; planetCenter: ScreenPoint | null; isClosing: boolean }

const CHEAT_CLICK_COUNT = 5
const CHEAT_CLICK_GAP_MS = 600

export function MapScreen({
  isCovered,
  initialWorldId,
  onInitialWorldShown,
  onWorldStarted,
}: MapScreenProps) {
  const { t } = useTranslation()
  const [travel, setTravel] = useState<Travel | null>(null)
  const [wasCovered, setWasCovered] = useState(isCovered)
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false)
  const cheatClicks = useRef({ count: 0, lastAtMs: 0 })
  const progress = useStore(progressStore)
  const stops = worldStops(progress)
  const travelIndex = stopIndexOf(stops, travel?.worldId ?? null)
  const travelStop = stops[travelIndex] ?? null

  if (wasCovered !== isCovered) {
    setWasCovered(isCovered)
    if (!isCovered) setTravel(null)
  }

  function countCheatClick(event: MouseEvent) {
    const clicks = cheatClicks.current
    clicks.count = event.timeStamp - clicks.lastAtMs < CHEAT_CLICK_GAP_MS ? clicks.count + 1 : 1
    clicks.lastAtMs = event.timeStamp

    if (clicks.count === CHEAT_CLICK_COUNT) progress.unlockAllWorlds()
  }

  return (
    <div inert={isCovered} className="contents">
      <main inert={travel !== null} className="relative h-full overflow-clip">
        <WorldMap
          stops={stops}
          dockedIndex={dockedStopIndex(stops, progress.shipWorldId)}
          travelWorldId={travel?.worldId ?? null}
          initialWorldId={initialWorldId}
          isCovered={isCovered}
          onInitialWorldShown={onInitialWorldShown}
          onWorldChosen={(worldId) => setTravel({ worldId, planetCenter: null, isClosing: false })}
          onWorldLanded={(worldId, planetCenter) =>
            setTravel({ worldId, planetCenter, isClosing: false })
          }
        />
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
        <MapGreeting
          stops={stops}
          areAllWorldsUnlocked={progress.areAllWorldsUnlocked}
          travelWorldId={travel?.worldId ?? null}
        />
        <AchievementsModal
          open={isAchievementsOpen}
          earnedIds={progress.achievements}
          onClose={() => setIsAchievementsOpen(false)}
        />
      </main>
      {travel?.planetCenter && travelStop && (
        <WaveLayer
          wave={worldWave(travel.worldId, travel.planetCenter)}
          isShown={!travel.isClosing}
          onSettled={(isShown) => {
            if (isShown) return

            progress.dockShip(travel.worldId)
            setTravel(null)
          }}
          className="fixed inset-0 z-30"
        >
          <StartScreen
            stop={travelStop}
            worldIndex={travelIndex}
            worldCount={stops.length}
            isClosing={travel.isClosing}
            onStarted={() => onWorldStarted(travel.worldId)}
            onBack={() => setTravel({ ...travel, isClosing: true })}
          />
        </WaveLayer>
      )}
    </div>
  )
}
