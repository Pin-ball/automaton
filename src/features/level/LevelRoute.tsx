import { PATHS, worldIdFromSlug, worldPath } from '@src/app/paths.ts'
import { LevelScreen } from '@src/features/level/LevelScreen.tsx'
import { isWorldUnlocked, progressStore } from '@src/game/progress.ts'
import { worlds } from '@src/game/worlds.ts'
import { NotFound } from '@src/layout/NotFound.tsx'
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { useStore } from 'zustand'

export function LevelRoute() {
  const { worldSlug } = useParams()
  const navigate = useNavigate()
  const [runCount, setRunCount] = useState(0)
  const worldId = worldIdFromSlug(worldSlug)
  const index = worlds.findIndex(({ id }) => id === worldId)
  const world = worlds[index]
  const nextWorld = worlds[index + 1]
  const isUnlocked = useStore(progressStore, (state) =>
    worldId === null ? false : isWorldUnlocked(state, worldId),
  )

  if (!world) return <NotFound />
  if (!isUnlocked) return <Navigate to={PATHS.map} replace />

  return (
    <LevelScreen
      key={`${world.id}:${runCount}`}
      world={world}
      canGoToNextWorld={nextWorld !== undefined}
      onNextWorld={() => nextWorld && navigate(worldPath(nextWorld.id))}
      onRestart={() => setRunCount((count) => count + 1)}
      onMap={() => navigate(PATHS.map)}
    />
  )
}
