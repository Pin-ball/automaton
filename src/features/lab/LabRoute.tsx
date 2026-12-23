import { PATHS } from '@src/app/paths.ts'
import { useScreenLayer } from '@src/app/screenLayer.ts'
import { LabScreen } from '@src/features/lab/LabScreen.tsx'
import { isLabUnlocked, progressStore } from '@src/game/progress.ts'
import { RuntimeProvider } from '@src/runtime/react/RuntimeProvider.tsx'
import { TooltipProvider } from '@src/ui/Tooltip.tsx'
import { WORLD_PALETTE } from '@src/ui/worldPalette.ts'
import { Navigate } from 'react-router'
import { useStore } from 'zustand'

export function LabRoute() {
  const { isLeaving, onEntered, leave } = useScreenLayer()
  const isUnlocked = useStore(progressStore, isLabUnlocked)

  if (!isUnlocked) return <Navigate to={PATHS.map} replace />

  return (
    <RuntimeProvider palette={WORLD_PALETTE}>
      <TooltipProvider>
        <LabScreen isLeaving={isLeaving} onEntered={onEntered} onMap={() => leave('lab')} />
      </TooltipProvider>
    </RuntimeProvider>
  )
}
