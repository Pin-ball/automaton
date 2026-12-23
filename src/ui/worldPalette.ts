import type { Palette } from '@src/engine/index.ts'

export const WORLD_PALETTE: Palette = {
  dead: '#09080c',
  outside: '#0e0b13',
  grid: '#17151c',
  alive: '#ffd166',
  trail: '#ff6b81',
  gradient: ['#09080c', '#1f1238', '#6e2a52', '#ff7a7a', '#ffe7a8'],
  highlight: '#5fd8ff',
  eraseHighlight: '#ff6b81',
  neighborCount: { alive: '#2a1d00', born: '#ffd166', other: '#6c6a74' },
}
