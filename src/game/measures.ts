import type { Edge, RegionState } from '@src/engine/index.ts'
import { ALIVE_THRESHOLD } from '@src/engine/index.ts'
import type { Cell } from '@src/runtime/stroke.ts'

export type PlayerBlobs = { count: number; owned: Uint8Array }

const BLINKER_LENGTH = 3

const BLINKER_DIRECTIONS = [
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
] as const

function cellIndex(
  { width, height }: RegionState,
  edge: Edge,
  x: number,
  y: number,
): number | null {
  if (edge === 'wrap')
    return (((y % height) + height) % height) * width + (((x % width) + width) % width)
  if (x < 0 || y < 0 || x >= width || y >= height) return null
  return y * width + x
}

function isAliveAt(region: RegionState, edge: Edge, x: number, y: number): boolean {
  const index = cellIndex(region, edge, x, y)
  return index !== null && (region.state[index] ?? 0) >= ALIVE_THRESHOLD
}

function neighborIndices(region: RegionState, edge: Edge, index: number): number[] {
  const x = index % region.width
  const y = Math.floor(index / region.width)
  const indices: number[] = []
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue
      const neighbor = cellIndex(region, edge, x + dx, y + dy)
      if (neighbor !== null) indices.push(neighbor)
    }
  }
  return indices
}

function isBlinkerAt(
  region: RegionState,
  edge: Edge,
  { x, y }: Cell,
  { dx, dy }: (typeof BLINKER_DIRECTIONS)[number],
): boolean {
  for (let along = -1; along <= BLINKER_LENGTH; along++) {
    for (let across = -2; across <= 2; across++) {
      const isBody = across === 0 && along >= 0 && along < BLINKER_LENGTH
      const isAlive = isAliveAt(
        region,
        edge,
        x + along * dx + across * dy,
        y + along * dy + across * dx,
      )
      if (isAlive !== isBody) return false
    }
  }
  return true
}

export function countAlive(region: RegionState): number {
  return region.state.reduce((count, value) => count + Number(value >= ALIVE_THRESHOLD), 0)
}

export function findPlayerBlobs(
  region: RegionState,
  edge: Edge,
  owned: Uint8Array,
  minSize: number,
): PlayerBlobs {
  const { state } = region
  const isVisited = new Uint8Array(state.length)
  const nextOwned = new Uint8Array(state.length)
  let count = 0

  for (let start = 0; start < state.length; start++) {
    if (isVisited[start] || (state[start] ?? 0) < ALIVE_THRESHOLD) continue

    const blob = [start]
    let isOwned = false
    isVisited[start] = 1

    for (let i = 0; i < blob.length; i++) {
      const index = blob[i] ?? 0
      if (owned[index]) isOwned = true
      for (const neighbor of neighborIndices(region, edge, index)) {
        if (isVisited[neighbor] || (state[neighbor] ?? 0) < ALIVE_THRESHOLD) continue
        isVisited[neighbor] = 1
        blob.push(neighbor)
      }
    }

    if (!isOwned) continue
    for (const index of blob) nextOwned[index] = 1
    if (blob.length >= minSize) count++
  }

  return { count, owned: nextOwned }
}

export function findBlinkers(region: RegionState, edge: Edge): Cell[] {
  const blinkers: Cell[] = []
  for (let y = 0; y < region.height; y++) {
    for (let x = 0; x < region.width; x++) {
      if (!isAliveAt(region, edge, x, y)) continue

      for (const direction of BLINKER_DIRECTIONS) {
        if (!isBlinkerAt(region, edge, { x, y }, direction)) continue
        blinkers.push({
          x: (x + direction.dx) % region.width,
          y: (y + direction.dy) % region.height,
        })
      }
    }
  }
  return blinkers
}
