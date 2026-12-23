import type { Destination } from '@src/game/destination.ts'
import { useOutletContext } from 'react-router'

export type ScreenLayer = {
  isLeaving: boolean
  onEntered: () => void
  leave: (destination: Destination) => void
}

export function useScreenLayer(): ScreenLayer {
  return useOutletContext<ScreenLayer>()
}
