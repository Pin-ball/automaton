import type { CellInspection } from '@src/engine/index.ts'
import { ALIVE_THRESHOLD } from '@src/engine/index.ts'

export type CellVerdict = 'born' | 'survives' | 'dies' | 'empty'

export function cellVerdict({ value, next }: Pick<CellInspection, 'value' | 'next'>): CellVerdict {
  const willLive = next >= ALIVE_THRESHOLD
  if (value >= ALIVE_THRESHOLD) return willLive ? 'survives' : 'dies'
  return willLive ? 'born' : 'empty'
}
