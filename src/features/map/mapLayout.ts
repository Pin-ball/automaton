import type { ChallengeId } from '@src/game/worlds.ts'
import type { ScreenPoint, ScreenSize } from '@src/ui/screen.ts'

export type Spot = ScreenPoint & { radius: number }

type StopPlacement = { offsetX: number; yShare: number; radius: number }

type SatellitePlacement = { offsetX: number; offsetYShare: number; radius: number }

export const MAP_PIXEL_PX = 2

const FIRST_SLOT_X_SHARE = 0.3
const FOCUS_X_SHARE = 0.45
const SHIP_GAP_PX = 28
const TOOLTIP_ROOM_PX = 360

const SLOT_PLACEMENTS: readonly StopPlacement[] = [
  { offsetX: 0, yShare: 0.57, radius: 80 },
  { offsetX: 330, yShare: 0.33, radius: 56 },
  { offsetX: 730, yShare: 0.45, radius: 86 },
  { offsetX: 1040, yShare: 0.64, radius: 82 },
  { offsetX: 1460, yShare: 0.4, radius: 90 },
  { offsetX: 1790, yShare: 0.55, radius: 64 },
]

const CHALLENGE_PLACEMENTS: Record<ChallengeId, SatellitePlacement> = {
  gunDuel: { offsetX: 110, offsetYShare: 0.2, radius: 26 },
  deepShades: { offsetX: 112, offsetYShare: -0.22, radius: 24 },
}

const LAB_PLACEMENT: SatellitePlacement = { offsetX: -200, offsetYShare: 0, radius: 30 }

export const SLOT_COUNT = SLOT_PLACEMENTS.length

function satelliteSpot(placement: SatellitePlacement, worldSpot: Spot, viewport: ScreenSize): Spot {
  return {
    x: worldSpot.x + placement.offsetX,
    y: worldSpot.y + placement.offsetYShare * viewport.height,
    radius: placement.radius,
  }
}

export function snapToPixel(value: number): number {
  return Math.round(value / MAP_PIXEL_PX) * MAP_PIXEL_PX
}

export function slotSpot(index: number, viewport: ScreenSize): Spot {
  const placement = SLOT_PLACEMENTS[index]
  if (!placement) throw new RangeError(`No map stop at index ${index}`)

  return {
    x: viewport.width * FIRST_SLOT_X_SHARE + placement.offsetX,
    y: viewport.height * placement.yShare,
    radius: placement.radius,
  }
}

export function challengeSpot(id: ChallengeId, worldSpot: Spot, viewport: ScreenSize): Spot {
  return satelliteSpot(CHALLENGE_PLACEMENTS[id], worldSpot, viewport)
}

export function labSpot(worldSpot: Spot, viewport: ScreenSize): Spot {
  return satelliteSpot(LAB_PLACEMENT, worldSpot, viewport)
}

export function mapWidth(viewport: ScreenSize): number {
  const lastSlot = slotSpot(SLOT_COUNT - 1, viewport)

  return (
    lastSlot.x + Math.max(viewport.width * FIRST_SLOT_X_SHARE, lastSlot.radius + TOOLTIP_ROOM_PX)
  )
}

export function clampCameraX(x: number, viewport: ScreenSize): number {
  return Math.max(0, Math.min(mapWidth(viewport) - viewport.width, x))
}

export function cameraXOn(point: ScreenPoint, viewport: ScreenSize): number {
  return clampCameraX(point.x - viewport.width * FOCUS_X_SHARE, viewport)
}

export function shipPosition(spot: Spot): ScreenPoint {
  return { x: spot.x - spot.radius * 0.2, y: spot.y - spot.radius * 1.25 - SHIP_GAP_PX }
}
