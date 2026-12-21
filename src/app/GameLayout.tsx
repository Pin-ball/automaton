import type { LevelLayer } from '@src/app/levelLayer.ts'
import { loadLevelRoute } from '@src/app/loadLevelRoute.ts'
import { PATHS, worldPath } from '@src/app/paths.ts'
import { MapScreen } from '@src/features/map/MapScreen.tsx'
import { worldWave } from '@src/features/map/worldWave.ts'
import type { WorldId } from '@src/game/worlds.ts'
import type { ScreenPoint } from '@src/ui/screen.ts'
import { WaveLayer } from '@src/ui/WaveLayer.tsx'
import { useEffect, useState } from 'react'
import { Outlet, useLocation, useMatch, useNavigate } from 'react-router'

type Leaving = { pathname: string; worldId: WorldId; planetCenter: ScreenPoint | null }

export function GameLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const worldMatch = useMatch(PATHS.world)
  const [enteringPathname, setEnteringPathname] = useState<string | null>(null)
  const [leaving, setLeaving] = useState<Leaving | null>(null)

  if (enteringPathname && worldMatch && enteringPathname !== pathname) setEnteringPathname(null)
  if (leaving && leaving.pathname !== pathname) setLeaving(null)

  const isEntering = enteringPathname === pathname
  const currentLeaving = leaving?.pathname === pathname ? leaving : null
  const isMapMounted = worldMatch === null || isEntering || currentLeaving !== null
  const levelLayer: LevelLayer = {
    isLeaving: currentLeaving !== null,
    onEntered: () => setEnteringPathname(null),
    leave: (worldId) => {
      if (!currentLeaving) setLeaving({ pathname, worldId, planetCenter: null })
    },
  }

  useEffect(() => {
    loadLevelRoute().catch(() => undefined)
  }, [])

  return (
    <>
      {isMapMounted && (
        <MapScreen
          isCovered={worldMatch !== null}
          initialWorldId={currentLeaving?.worldId ?? null}
          onInitialWorldShown={(planetCenter) =>
            setLeaving((current) => current && { ...current, planetCenter })
          }
          onWorldStarted={(worldId) => {
            const path = worldPath(worldId)
            setEnteringPathname(path)
            navigate(path)
          }}
        />
      )}
      {worldMatch && (
        <WaveLayer
          wave={
            currentLeaving?.planetCenter
              ? worldWave(currentLeaving.worldId, currentLeaving.planetCenter)
              : null
          }
          isShown={!currentLeaving?.planetCenter}
          isInitiallyShown
          onSettled={(isShown) => {
            if (!isShown) navigate(PATHS.map)
          }}
          className="fixed inset-0 z-40"
        >
          <div className="bg-page size-full">
            <Outlet context={levelLayer} />
          </div>
        </WaveLayer>
      )}
    </>
  )
}
