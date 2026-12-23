import type { WorldId } from '@src/game/worlds.ts'

export type PlanetColors = { surface: string; life: readonly string[]; accent: string }

const CYAN = '#5fd8ff'
const YELLOW = '#ffd166'
const CORAL = '#ff6b81'
const BORDER = '#4a3f5c'
const FAINT_BORDER = '#30283b'
const STARLIGHT = '#d8d0e4'
const FOREGROUND = '#f4efe8'

export const SKY_BANDS = ['#040307', '#06050a', '#08060c', '#0a080f', '#0c0912', '#0f0b16']

export const STAR_COLORS = [STARLIGHT, STARLIGHT, STARLIGHT, '#a9d6ff', '#ffd0b0', '#fff3c8']

export const STREAK_COLOR = '#9680d2'

export const CHART_COLOR = STARLIGHT

export const ROUTE_STATES = ['unlocked', 'locked', 'comingSoon'] as const

export type RouteState = (typeof ROUTE_STATES)[number]

export const ROUTE_COLORS: Record<RouteState, string> = {
  unlocked: CYAN,
  locked: BORDER,
  comingSoon: FAINT_BORDER,
}

export const EMPTY_PLANET_COLORS = {
  surface: '#17121d',
  solidOutline: BORDER,
  dashedOutline: FAINT_BORDER,
}

export const ACTIVE_RING_COLORS = { unlocked: FOREGROUND, locked: '#756cad' }

export const SHADOW_COLOR = '#05040f'

export const LIGHT_COLOR = '#fffaf0'

export const SHIP_COLORS: Record<string, string> = {
  C: CYAN,
  W: '#e8fbff',
  B: '#2e2470',
  A: CORAL,
  E: YELLOW,
}

export const LAB_COLORS = {
  accent: '#b9a2ff',
  hull: '#d6cddb',
  hullShade: '#8a7f9c',
  panel: '#3e3a8c',
  panelLine: '#7b72d8',
  light: YELLOW,
}

export const LOCKED_LAB_COLORS = {
  accent: BORDER,
  hull: BORDER,
  hullShade: FAINT_BORDER,
  panel: '#17121d',
  panelLine: FAINT_BORDER,
  light: BORDER,
}

export type LabColors = typeof LAB_COLORS

export const PLANET_COLORS: Record<WorldId, PlanetColors> = {
  firstLight: { surface: '#3d3080', life: [YELLOW], accent: YELLOW },
  gliderYard: { surface: '#20407e', life: [CYAN], accent: CYAN },
  wideEyes: { surface: '#45226e', life: [CORAL], accent: CORAL },
  softLands: {
    surface: '#163a66',
    life: ['#14506a', '#1f9e85', '#3ee6c4', '#d8fff4'],
    accent: '#3ee6c4',
  },
  thePond: {
    surface: '#3f2258',
    life: ['#6e2a52', '#ff7a7a', '#ffa06b', '#ffe7a8'],
    accent: '#ffa06b',
  },
}
