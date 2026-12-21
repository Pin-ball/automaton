import type { WorldId } from '@src/game/worlds.ts'
import { useOutletContext } from 'react-router'

export type LevelLayer = {
  isLeaving: boolean
  onEntered: () => void
  leave: (worldId: WorldId) => void
}

export function useLevelLayer(): LevelLayer {
  return useOutletContext<LevelLayer>()
}
