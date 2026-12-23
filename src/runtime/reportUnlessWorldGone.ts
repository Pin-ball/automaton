import { isEngineError } from '@src/engine/index.ts'

export function isWorldGone(error: unknown): boolean {
  return isEngineError(error, 'contextLost') || isEngineError(error, 'disposed')
}

export function reportUnlessWorldGone(error: unknown) {
  if (!isWorldGone(error)) reportError(error)
}
