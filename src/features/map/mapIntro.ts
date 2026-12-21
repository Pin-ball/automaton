export type MapIntroStart = { cameraX: number; viewportWidth: number }

export type MapIntro = MapIntroStart & { startedAtMs: number }

const SWEEP_MS = 900
const REVEAL_MS = 480
const SHIP_DROP_MS = 360
const SHIP_DROP_PX = 24
const DITHER_SIZE = 4
const DITHER_LEVELS = 16
const BAYER_THRESHOLDS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

function clampShare(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function revealDelayMs(intro: MapIntroStart, x: number): number {
  return clampShare((x - intro.cameraX) / intro.viewportWidth) * SWEEP_MS
}

function elapsedSinceReveal(intro: MapIntro, x: number, now: number): number {
  return now - intro.startedAtMs - revealDelayMs(intro, x)
}

export function labelDelayMs(intro: MapIntroStart, x: number): number {
  return revealDelayMs(intro, x) + REVEAL_MS / 2
}

export function isRevealed(intro: MapIntro | null, x: number, now: number): boolean {
  return !intro || elapsedSinceReveal(intro, x, now) >= 0
}

export function revealShare(intro: MapIntro | null, x: number, now: number): number {
  return intro ? clampShare(elapsedSinceReveal(intro, x, now) / REVEAL_MS) : 1
}

export function shipDropPx(intro: MapIntro | null, x: number, now: number): number | null {
  if (!intro) return 0

  const share = (elapsedSinceReveal(intro, x, now) - REVEAL_MS) / SHIP_DROP_MS
  if (share < 0) return null

  const remaining = 1 - clampShare(share)
  return remaining * remaining * SHIP_DROP_PX
}

export function isIntroOver(intro: MapIntro, now: number): boolean {
  return now - intro.startedAtMs >= SWEEP_MS + REVEAL_MS + SHIP_DROP_MS
}

export function revealLevel(share: number): number {
  return Math.round(share * DITHER_LEVELS)
}

export function isPixelRevealed(x: number, y: number, size: number, level: number): boolean {
  const center = (size - 1) / 2
  const distanceShare = Math.hypot(x - center, y - center) / (center * Math.SQRT2 || 1)
  const threshold = BAYER_THRESHOLDS[(y % DITHER_SIZE) * DITHER_SIZE + (x % DITHER_SIZE)] ?? 0
  const ditherShare = (threshold + 0.5) / BAYER_THRESHOLDS.length

  return (distanceShare + ditherShare) / 2 < level / DITHER_LEVELS
}
