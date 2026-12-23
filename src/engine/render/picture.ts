import type { Palette, Rgb } from '@src/engine/render/palette.ts'
import { parsedPalette } from '@src/engine/render/palette.ts'
import { stateKindOf } from '@src/engine/render/view.ts'
import type { Rule } from '@src/engine/rules/rule.ts'
import { ALIVE_THRESHOLD, GRADIENT_AT } from '@src/engine/shaders/defines.ts'
import type { RegionState } from '@src/engine/types.ts'

function mixed(from: Rgb, to: Rgb, share: number): Rgb {
  return [
    from[0] + (to[0] - from[0]) * share,
    from[1] + (to[1] - from[1]) * share,
    from[2] + (to[2] - from[2]) * share,
  ]
}

function gradientColor(stops: readonly Rgb[], value: number, fallback: Rgb): Rgb {
  for (let index = 1; index < GRADIENT_AT.length; index++) {
    const at = GRADIENT_AT[index] ?? 1
    if (value > at) continue

    const previousAt = GRADIENT_AT[index - 1] ?? 0
    const from = stops[index - 1] ?? fallback

    return mixed(from, stops[index] ?? from, (value - previousAt) / (at - previousAt))
  }

  return stops.at(-1) ?? fallback
}

export function regionPicture(region: RegionState, rule: Rule, palette: Palette): ImageData {
  const { dead, alive, gradient } = parsedPalette(palette)
  const stateKind = stateKindOf(rule)
  const levels = rule.states - 1
  const pixels = new Uint8ClampedArray(region.width * region.height * 4)

  region.state.forEach((value, index) => {
    let color = dead
    if (stateKind === 'binary') {
      if (value >= ALIVE_THRESHOLD) color = alive
    } else if (stateKind === 'discrete') {
      const level = Math.floor(value * levels + 0.5)
      if (level > 0) color = gradientColor(gradient, level / levels, dead)
    } else {
      color = gradientColor(gradient, value, dead)
    }

    pixels.set([...color.map((channel) => channel * 255), 255], index * 4)
  })

  return new ImageData(pixels, region.width, region.height)
}
