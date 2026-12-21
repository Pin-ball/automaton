import type { Spot } from '@src/features/map/mapLayout.ts'
import { shipPosition } from '@src/features/map/mapLayout.ts'
import type { ScreenPoint } from '@src/ui/screen.ts'

export type ShipFlight = { from: Spot; to: Spot; startedAtMs: number }

type FlightPhase = 'flying' | 'diving' | 'landed'

type FlightFrame = { ship: ScreenPoint; phase: FlightPhase }

type ShipRise = { planet: Spot; startedAtMs: number }

type RiseFrame = { ship: ScreenPoint; isRisen: boolean }

const FLIGHT_BASE_MS = 600
const FLIGHT_MS_PER_PX = 0.8
const FLIGHT_MAX_MS = 1800
const DOCK_MS = 420

function smoothStep(share: number): number {
  return share * share * (3 - 2 * share)
}

function easeIn(share: number): number {
  return share * share
}

function easeOut(share: number): number {
  return 1 - (1 - share) * (1 - share)
}

function between(from: ScreenPoint, to: ScreenPoint, share: number): ScreenPoint {
  return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share }
}

export function flightDuration(from: Spot, to: Spot): number {
  return Math.min(FLIGHT_MAX_MS, FLIGHT_BASE_MS + Math.abs(to.x - from.x) * FLIGHT_MS_PER_PX)
}

export function flightFrame({ from, to, startedAtMs }: ShipFlight, now: number): FlightFrame {
  const elapsed = now - startedAtMs
  const duration = flightDuration(from, to)
  const arrival = shipPosition(to)

  if (elapsed < duration) {
    const share = smoothStep(Math.max(0, elapsed) / duration)

    return { ship: between(shipPosition(from), arrival, share), phase: 'flying' }
  }

  const diveShare = Math.min(1, (elapsed - duration) / DOCK_MS)
  const ship = between(arrival, to, easeIn(diveShare))

  return { ship, phase: diveShare < 1 ? 'diving' : 'landed' }
}

export function riseFrame({ planet, startedAtMs }: ShipRise, now: number): RiseFrame {
  const share = Math.min(1, Math.max(0, now - startedAtMs) / DOCK_MS)
  const ship = between(planet, shipPosition(planet), easeOut(share))

  return { ship, isRisen: share === 1 }
}
