import type { Palette } from '@src/engine/index.ts'

export const PALETTE: Palette = {
  dead: '#000010',
  outside: '#00ff00',
  grid: '#000020',
  alive: '#ff0000',
  trail: '#0000ff',
  gradient: ['#000000', '#202020', '#404040', '#808080', '#ffffff'],
  highlight: '#00ffff',
  eraseHighlight: '#ff8000',
  neighborCount: { alive: '#100000', born: '#ffff00', other: '#ff00ff' },
}
