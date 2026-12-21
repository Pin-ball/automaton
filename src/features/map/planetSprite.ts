import type { PlanetColors } from '@src/features/map/mapColors.ts'
import { LIGHT_COLOR, SHADOW_COLOR } from '@src/features/map/mapColors.ts'
import { seededRandom } from '@src/features/map/seededRandom.ts'
import type { SpriteAt } from '@src/features/map/spritePainters.ts'
import { createSprite, paintDisc, spriteSide } from '@src/features/map/spritePainters.ts'
import type { NoiseFunction3D } from 'simplex-noise'
import { createNoise3D } from 'simplex-noise'

type Rgb = readonly [number, number, number]

type Vector = readonly [number, number, number]

type Point = { x: number; y: number; z: number }

type SurfaceTexture = { colorIndexes: Uint8Array; columns: number }

type SurfacePixel = {
  dataOffset: number
  row: number
  columnFromCenter: number
  palette: readonly Rgb[]
}

type Lighting = 'lit' | 'dusk' | 'night' | 'rim'

const REFERENCE_PIXEL_TURN_MS = 80
const REFERENCE_SIDE_PIXELS = 64
const TURN_SPREAD_SHARE = 0.2
const LIFE_FEATURE_PIXELS = 18
const LIFE_THRESHOLD = 0.15
const SHADE_FEATURE_PIXELS = 26
const DETAIL_SHARE = 0.25
const LIGHT_DIRECTION = unitVector(-0.67, -0.26, 0.7)
const LIT_FROM = 0.22
const DUSK_FROM = 0.02
const RIM_DEPTH_PIXELS = 1
const LIGHTING_MIXES: Record<Lighting, { color: string; share: number }> = {
  lit: { color: LIGHT_COLOR, share: 0 },
  dusk: { color: SHADOW_COLOR, share: 0.4 },
  night: { color: SHADOW_COLOR, share: 0.7 },
  rim: { color: LIGHT_COLOR, share: 0.35 },
}

function unitVector(x: number, y: number, z: number): Vector {
  const length = Math.hypot(x, y, z)

  return [x / length, y / length, z / length]
}

function rgb(hex: string): Rgb {
  const channel = (index: number) => Number.parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16)

  return [channel(0), channel(1), channel(2)]
}

function mixRgb(from: Rgb, to: Rgb, share: number): Rgb {
  const mix = (index: 0 | 1 | 2) => Math.round(from[index] * (1 - share) + to[index] * share)

  return [mix(0), mix(1), mix(2)]
}

function featureNoise(noise: NoiseFunction3D, point: Point, featurePixels: number): number {
  const [x, y, z] = [point.x / featurePixels, point.y / featurePixels, point.z / featurePixels]
  const detail = noise(2 * x, 2 * y, 2 * z)

  return (noise(x, y, z) + DETAIL_SHARE * detail) / (1 + DETAIL_SHARE)
}

function surfaceColorIndex(
  colors: PlanetColors,
  noises: { life: NoiseFunction3D; shade: NoiseFunction3D },
  point: Point,
): number {
  if (colors.life.length === 1) {
    return featureNoise(noises.life, point, LIFE_FEATURE_PIXELS) > LIFE_THRESHOLD ? 1 : 0
  }

  const shade = featureNoise(noises.shade, point, SHADE_FEATURE_PIXELS)
  const level = Math.floor(((shade + 1) / 2) * (colors.life.length + 1))

  return Math.max(0, Math.min(colors.life.length, level))
}

function surfaceTexture(colors: PlanetColors, random: () => number, side: number): SurfaceTexture {
  const noises = { life: createNoise3D(random), shade: createNoise3D(random) }
  const columns = Math.round(Math.PI * side)
  const cylinderRadius = columns / (2 * Math.PI)
  const colorIndexes = new Uint8Array(columns * side)

  for (let row = 0; row < side; row++) {
    const latitude = Math.asin((2 * (row + 0.5)) / side - 1)

    for (let column = 0; column < columns; column++) {
      const angle = (2 * Math.PI * column) / columns
      const point = {
        x: cylinderRadius * Math.sin(angle),
        y: (side / 2) * latitude,
        z: cylinderRadius * Math.cos(angle),
      }

      colorIndexes[row * columns + column] = surfaceColorIndex(colors, noises, point)
    }
  }

  return { colorIndexes, columns }
}

function lightingAt(dx: number, dy: number, distance: number, side: number): Lighting {
  const dz = Math.sqrt(Math.max(0, 1 - distance * distance))
  const [lightX, lightY, lightZ] = LIGHT_DIRECTION
  const intensity = dx * lightX + dy * lightY + dz * lightZ
  const isOnRim = distance > 1 - (2 * RIM_DEPTH_PIXELS) / side

  if (intensity >= LIT_FROM) return isOnRim ? 'rim' : 'lit'
  if (intensity >= DUSK_FROM) return 'dusk'

  return 'night'
}

function pixelTurnDuration(side: number, spread: number): number {
  const sizeFactor = Math.sqrt(side / REFERENCE_SIDE_PIXELS)

  return REFERENCE_PIXEL_TURN_MS * sizeFactor * (1 + TURN_SPREAD_SHARE * (2 * spread - 1))
}

function lightingPalettes(surfaceColors: readonly Rgb[]): Record<Lighting, readonly Rgb[]> {
  const palette = (lighting: Lighting) => {
    const { color, share } = LIGHTING_MIXES[lighting]

    return surfaceColors.map((surfaceColor) => mixRgb(surfaceColor, rgb(color), share))
  }

  return {
    lit: palette('lit'),
    dusk: palette('dusk'),
    night: palette('night'),
    rim: palette('rim'),
  }
}

function surfacePixels(side: number, palettes: Record<Lighting, readonly Rgb[]>): SurfacePixel[] {
  const pixels: SurfacePixel[] = []

  paintDisc(side, (x, y, dx, dy, distance) => {
    pixels.push({
      dataOffset: 4 * (y * side + x),
      row: y,
      columnFromCenter: x - side / 2,
      palette: palettes[lightingAt(dx, dy, distance, side)],
    })
  })

  return pixels
}

export function planetSpriteAt(colors: PlanetColors, seed: number, radius: number): SpriteAt {
  const side = spriteSide(radius)
  const [sprite, context] = createSprite(side)
  const image = context.createImageData(side, side)
  const random = seededRandom(seed)
  const texture = surfaceTexture(colors, random, side)
  const pixelTurnMs = pixelTurnDuration(side, random())
  const pixels = surfacePixels(side, lightingPalettes([colors.surface, ...colors.life].map(rgb)))
  let paintedStep: number | null = null

  for (const { dataOffset } of pixels) image.data[dataOffset + 3] = 255

  function paint(step: number) {
    const { columns } = texture

    for (const { dataOffset, row, columnFromCenter, palette } of pixels) {
      const shifted = (((columnFromCenter - step) % columns) + columns) % columns
      const color = palette[texture.colorIndexes[row * columns + shifted] ?? 0]
      if (!color) continue

      image.data[dataOffset] = color[0]
      image.data[dataOffset + 1] = color[1]
      image.data[dataOffset + 2] = color[2]
    }

    context.putImageData(image, 0, 0)
  }

  return (now) => {
    const step = Math.floor(now / pixelTurnMs)

    if (step !== paintedStep) {
      paint(step)
      paintedStep = step
    }

    return sprite
  }
}
