import { PATHS, worldIdFromSlug, worldPath } from '@src/app/paths.ts'
import { useScreenLayer } from '@src/app/screenLayer.ts'
import { LevelScreen } from '@src/features/level/LevelScreen.tsx'
import { isLabUnlocked, isWorldUnlocked, progressStore } from '@src/game/progress.ts'
import { worlds } from '@src/game/worlds.ts'
import { NotFound } from '@src/layout/NotFound.tsx'
import { RuntimeProvider } from '@src/runtime/react/RuntimeProvider.tsx'
import { WORLD_PALETTE } from '@src/ui/worldPalette.ts'
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { useStore } from 'zustand'

export function LevelRoute() {
  const { worldSlug } = useParams()
  const navigate = useNavigate()
  const { isLeaving, onEntered, leave } = useScreenLayer()
  const [runCount, setRunCount] = useState(0)
  const worldId = worldIdFromSlug(worldSlug)
  const index = worlds.findIndex(({ id }) => id === worldId)
  const world = worlds[index]
  const nextWorld = worlds[index + 1]
  const isUnlocked = useStore(progressStore, (state) =>
    worldId === null ? false : isWorldUnlocked(state, worldId),
  )
  const canOpenLab = useStore(progressStore, isLabUnlocked)
  const enteredWorldId = world && isUnlocked ? world.id : null

  useEffect(() => {
    if (enteredWorldId) progressStore.getState().dockShip(enteredWorldId)
  }, [enteredWorldId])

  if (!world) return <NotFound />
  if (!isUnlocked) return <Navigate to={PATHS.map} replace />

  return (
    <RuntimeProvider palette={WORLD_PALETTE}>
      <LevelScreen
        key={`${world.id}:${runCount}`}
        world={world}
        canGoToNextWorld={nextWorld !== undefined}
        canOpenLab={canOpenLab}
        isLeaving={isLeaving}
        onEntered={onEntered}
        onNextWorld={() => nextWorld && navigate(worldPath(nextWorld.id))}
        onRestart={() => setRunCount((count) => count + 1)}
        onMap={() => leave(world.id)}
        onOpenLab={() => navigate(PATHS.lab)}
      />
    </RuntimeProvider>
  )
}
