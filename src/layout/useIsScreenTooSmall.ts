import { useMediaQuery } from '@src/hooks/useMediaQuery.ts'

const MIN_WIDTH = 1024
const MIN_HEIGHT = 780

export function useIsScreenTooSmall(): boolean {
  return useMediaQuery(`(max-width: ${MIN_WIDTH - 1}px), (max-height: ${MIN_HEIGHT - 1}px)`)
}
