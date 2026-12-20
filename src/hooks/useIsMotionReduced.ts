import { useMediaQuery } from '@src/hooks/useMediaQuery.ts'

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

export function useIsMotionReduced(): boolean {
  return useMediaQuery(REDUCED_MOTION_QUERY)
}
