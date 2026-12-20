import { readFileSync } from 'node:fs'
import { WORLD_PALETTE } from '@src/ui/worldPalette.ts'
import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('../../src/styles/index.css', import.meta.url), 'utf8')

function token(name: string) {
  return css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1]
}

describe('WORLD_PALETTE', () => {
  it.each([
    ['outside', 'page', WORLD_PALETTE.outside],
    ['live cells', 'yellow', WORLD_PALETTE.alive],
    ['trail', 'coral', WORLD_PALETTE.trail],
    ['highlight', 'cyan', WORLD_PALETTE.highlight],
    ['count on a live cell', 'yellow-foreground', WORLD_PALETTE.neighborCount.alive],
    ['count on a cell about to be born', 'yellow', WORLD_PALETTE.neighborCount.born],
  ])('paints the %s with the %s token', (_, name, color) => {
    expect(color).toBe(token(name))
  })
})
