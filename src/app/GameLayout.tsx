import { loadLabRoute, loadLevelRoute } from '@src/app/loadRoutes.ts'
import { PATHS, worldPath } from '@src/app/paths.ts'
import type { ScreenLayer } from '@src/app/screenLayer.ts'
import { destinationWave } from '@src/features/map/destinationWave.ts'
import { MapScreen } from '@src/features/map/MapScreen.tsx'
import type { Destination } from '@src/game/destination.ts'
import type { ScreenPoint } from '@src/ui/screen.ts'
import { WaveLayer } from '@src/ui/WaveLayer.tsx'
import { useEffect, useState } from 'react'
import { Outlet, useLocation, useMatch, useNavigate } from 'react-router'

type Leaving = { pathname: string; destination: Destination; spotCenter: ScreenPoint | null }

export function GameLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const worldMatch = useMatch(PATHS.world)
  const labMatch = useMatch(PATHS.lab)
  const isScreenShown = worldMatch !== null || labMatch !== null
  const [enteringPathname, setEnteringPathname] = useState<string | null>(null)
  const [leaving, setLeaving] = useState<Leaving | null>(null)

  if (enteringPathname && isScreenShown && enteringPathname !== pathname) {
    setEnteringPathname(null)
  }
  if (leaving && leaving.pathname !== pathname) setLeaving(null)

  const isEntering = enteringPathname === pathname
  const currentLeaving = leaving?.pathname === pathname ? leaving : null
  const isMapMounted = !isScreenShown || isEntering || currentLeaving !== null
  const screenLayer: ScreenLayer = {
    isLeaving: currentLeaving !== null,
    onEntered: () => setEnteringPathname(null),
    leave: (destination) => {
      if (!currentLeaving) setLeaving({ pathname, destination, spotCenter: null })
    },
  }

  function enter(path: string) {
    setEnteringPathname(path)
    navigate(path)
  }

  useEffect(() => {
    loadLevelRoute().catch(() => undefined)
    loadLabRoute().catch(() => undefined)
  }, [])

  return (
    <>
      {isMapMounted && (
        <MapScreen
          isCovered={isScreenShown}
          initialDestination={currentLeaving?.destination ?? null}
          onInitialDestinationShown={(spotCenter) =>
            setLeaving((current) => current && { ...current, spotCenter })
          }
          onWorldStarted={(worldId) => enter(worldPath(worldId))}
          onLabStarted={() => enter(PATHS.lab)}
        />
      )}
      {isScreenShown && (
        <WaveLayer
          wave={
            currentLeaving?.spotCenter
              ? destinationWave(currentLeaving.destination, currentLeaving.spotCenter)
              : null
          }
          isShown={!currentLeaving?.spotCenter}
          isInitiallyShown
          onSettled={(isShown) => {
            if (!isShown) navigate(PATHS.map)
          }}
          className="fixed inset-0 z-40"
        >
          <div className="bg-page size-full">
            <Outlet context={screenLayer} />
          </div>
        </WaveLayer>
      )}
    </>
  )
}
