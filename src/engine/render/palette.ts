import { GRADIENT_STOPS } from '@src/engine/shaders/defines.ts'
import { parseInput } from '@src/engine/validation.ts'
import { z } from 'zod'

export type Rgb = [red: number, green: number, blue: number]

export const colorSchema = z
  .string()
  .regex(/^#[0-9a-f]{6}$/i, 'Expected a #rrggbb color')
  .transform((hex): Rgb => {
    const value = Number.parseInt(hex.slice(1), 16)
    return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
  })

export const paletteSchema = z.object({
  dead: colorSchema,
  outside: colorSchema,
  grid: colorSchema,
  alive: colorSchema,
  trail: colorSchema,
  gradient: z.array(colorSchema).length(GRADIENT_STOPS),
  highlight: colorSchema,
  neighborCount: z.object({ alive: colorSchema, born: colorSchema, other: colorSchema }),
})

export type Palette = z.input<typeof paletteSchema>

type PaletteUniforms = Record<string, number[]>

const uniformsByPalette = new WeakMap<Palette, PaletteUniforms>()

export function paletteUniforms(palette: Palette): PaletteUniforms {
  const known = uniformsByPalette.get(palette)
  if (known) return known
  const { gradient, neighborCount, ...colors } = parseInput(paletteSchema, palette, 'palette')
  const uniforms: PaletteUniforms = {
    uDead: colors.dead,
    uOutside: colors.outside,
    uGrid: colors.grid,
    uAlive: colors.alive,
    uTrail: colors.trail,
    uHighlight: colors.highlight,
    uGradient: gradient.flat(),
    uNeighborCountAlive: neighborCount.alive,
    uNeighborCountBorn: neighborCount.born,
    uNeighborCountOther: neighborCount.other,
  }
  uniformsByPalette.set(palette, uniforms)
  return uniforms
}
