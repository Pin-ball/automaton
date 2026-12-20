import { useMediaQuery } from '@src/hooks/useMediaQuery.ts'

const MIN_WIDTH_PX = 1024
const MIN_HEIGHT_PX = 780

export function useIsScreenTooSmall(): boolean {
  return useMediaQuery(`(max-width: ${MIN_WIDTH_PX - 1}px), (max-height: ${MIN_HEIGHT_PX - 1}px)`)
}
