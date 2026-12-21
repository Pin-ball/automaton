import { ScreenTooSmall } from '@src/layout/ScreenTooSmall.tsx'
import { useIsScreenTooSmall } from '@src/layout/useIsScreenTooSmall.ts'
import { useState } from 'react'
import { Outlet } from 'react-router'

export function Shell() {
  const isTooSmall = useIsScreenTooSmall()
  const [hasBeenLargeEnough, setHasBeenLargeEnough] = useState(!isTooSmall)
  if (!isTooSmall && !hasBeenLargeEnough) setHasBeenLargeEnough(true)

  return (
    <>
      {hasBeenLargeEnough && (
        <div className="contents" inert={isTooSmall}>
          <Outlet />
        </div>
      )}
      {isTooSmall && (
        <div className="bg-page fixed inset-0 z-60 overflow-y-auto">
          <ScreenTooSmall />
        </div>
      )}
    </>
  )
}
