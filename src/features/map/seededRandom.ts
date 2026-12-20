import { randomSequence } from '@src/engine/index.ts'

const UINT32_RANGE = 2 ** 32

export function seededRandom(seed: number): () => number {
  const next = randomSequence(seed)

  return () => next() / UINT32_RANGE
}
