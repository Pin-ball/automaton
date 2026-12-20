import { useMediaQuery } from '@src/hooks/useMediaQuery.ts'
import { ScreenTooSmall } from '@src/layout/ScreenTooSmall.tsx'
import { RuntimeProvider } from '@src/runtime/react/RuntimeProvider.tsx'
import { WORLD_PALETTE } from '@src/ui/worldPalette.ts'
import { Outlet } from 'react-router'

const MIN_WIDTH = 1024
const MIN_HEIGHT = 780

export function Shell() {
  const isTooSmall = useMediaQuery(
    `(max-width: ${MIN_WIDTH - 1}px), (max-height: ${MIN_HEIGHT - 1}px)`,
  )

  return (
    <RuntimeProvider palette={WORLD_PALETTE}>
      {isTooSmall ? <ScreenTooSmall /> : <Outlet />}
    </RuntimeProvider>
  )
}
