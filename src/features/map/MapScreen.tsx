import { AchievementsModal } from '@src/features/map/AchievementsModal.tsx'
import { destinationWave } from '@src/features/map/destinationWave.ts'
import { MapGreeting } from '@src/features/map/MapGreeting.tsx'
import { dockedStopIndex, stopIndexOf, worldStops } from '@src/features/map/mapStops.ts'
import { StartScreen } from '@src/features/map/StartScreen.tsx'
import { WorldMap } from '@src/features/map/WorldMap.tsx'
import { SettingsModal } from '@src/features/settings/SettingsModal.tsx'
import type { Destination } from '@src/game/destination.ts'
import { isLabUnlocked, progressStore } from '@src/game/progress.ts'
import type { WorldId } from '@src/game/worlds.ts'
import { Button } from '@src/ui/Button.tsx'
import { PixelIcon } from '@src/ui/PixelIcon.tsx'
import type { ScreenPoint } from '@src/ui/screen.ts'
import { WaveLayer } from '@src/ui/WaveLayer.tsx'
import type { MouseEvent } from 'react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from 'zustand'

type MapScreenProps = {
  isCovered: boolean
  initialDestination: Destination | null
  onInitialDestinationShown: (spotCenter: ScreenPoint) => void
  onWorldStarted: (worldId: WorldId) => void
  onLabStarted: () => void
}

type Travel = { worldId: WorldId; planetCenter: ScreenPoint | null; isClosing: boolean }

const CHEAT_CLICK_COUNT = 5
const CHEAT_CLICK_GAP_MS = 600

export function MapScreen({
  isCovered,
  initialDestination,
  onInitialDestinationShown,
  onWorldStarted,
  onLabStarted,
}: MapScreenProps) {
  const { t } = useTranslation()
  const [travel, setTravel] = useState<Travel | null>(null)
  const [labWaveOrigin, setLabWaveOrigin] = useState<ScreenPoint | null>(null)
  const [wasCovered, setWasCovered] = useState(isCovered)
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const cheatClicks = useRef({ count: 0, lastAtMs: 0 })
  const progress = useStore(progressStore)
  const stops = worldStops(progress)
  const travelIndex = stopIndexOf(stops, travel?.worldId ?? null)
  const travelStop = stops[travelIndex] ?? null

  if (wasCovered !== isCovered) {
    setWasCovered(isCovered)
    if (!isCovered) {
      setTravel(null)
      setLabWaveOrigin(null)
    }
  }

  function countCheatClick(event: MouseEvent) {
    const clicks = cheatClicks.current
    clicks.count = event.timeStamp - clicks.lastAtMs < CHEAT_CLICK_GAP_MS ? clicks.count + 1 : 1
    clicks.lastAtMs = event.timeStamp

    if (clicks.count === CHEAT_CLICK_COUNT) progress.unlockAllWorlds()
  }

  return (
    <div inert={isCovered} className="contents">
      <main
        inert={travel !== null || labWaveOrigin !== null}
        className="relative h-full overflow-clip"
      >
        <WorldMap
          stops={stops}
          dockedIndex={dockedStopIndex(stops, progress.shipWorldId)}
          travelWorldId={travel?.worldId ?? null}
          initialDestination={initialDestination}
          isLabUnlocked={isLabUnlocked(progress)}
          isCovered={isCovered}
          onInitialDestinationShown={onInitialDestinationShown}
          onWorldChosen={(worldId) => setTravel({ worldId, planetCenter: null, isClosing: false })}
          onWorldLanded={(worldId, planetCenter) =>
            setTravel({ worldId, planetCenter, isClosing: false })
          }
          onLabChosen={setLabWaveOrigin}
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
        <div className="absolute top-8 right-9 z-10 flex gap-3">
          <Button variant="secondary" onClick={() => setIsAchievementsOpen(true)}>
            {t('map.achievements')}
          </Button>
          <Button
            variant="secondary"
            aria-label={t('menu.settings')}
            title={t('menu.settings')}
            className="w-11.5 px-0"
            onClick={() => setIsSettingsOpen(true)}
          >
            <PixelIcon name="sliders" />
          </Button>
        </div>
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
        <SettingsModal open={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      </main>
      {travel?.planetCenter && travelStop && (
        <WaveLayer
          wave={destinationWave(travel.worldId, travel.planetCenter)}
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
      {labWaveOrigin && (
        <WaveLayer
          wave={destinationWave('lab', labWaveOrigin)}
          isShown
          onSettled={(isShown) => {
            if (isShown) onLabStarted()
          }}
          className="fixed inset-0 z-30"
        >
          <div className="bg-page size-full" />
        </WaveLayer>
      )}
    </div>
  )
}
