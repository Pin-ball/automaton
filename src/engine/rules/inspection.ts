import { gaussianGrowth } from '@src/engine/rules/growth.ts'
import { kernelTaps } from '@src/engine/rules/kernel.ts'
import type { Rule } from '@src/engine/rules/rule.ts'
import { isWithin } from '@src/engine/rules/table.ts'
import { ALIVE_THRESHOLD } from '@src/engine/shaders/defines.ts'
import type { RegionState } from '@src/engine/types.ts'

export type CellInspection = {
  value: number
  neighborhood: Float32Array
  sum: number
  growth: number
  next: number
}

function valueAt(region: RegionState, rule: Rule, x: number, y: number): number {
  const { width, height, state } = region
  if (rule.edge === 'wrap') {
    return state[(((y % height) + height) % height) * width + (((x % width) + width) % width)] ?? 0
  }

  if (x < 0 || y < 0 || x >= width || y >= height) return 0
  return state[y * width + x] ?? 0
}

function growthOf(rule: Rule, value: number, sum: number): number {
  const { growth } = rule
  if (growth.kind === 'counts') {
    const intervals = value >= ALIVE_THRESHOLD ? growth.survive : growth.birth
    return (isWithin(Math.round(sum), intervals) ? 1 : 0) - value
  }

  return gaussianGrowth(sum, growth.mu, growth.sigma)
}

function nextValue(rule: Rule, value: number, growth: number): number {
  const next = Math.min(Math.max(value + rule.dt * growth, 0), 1)
  if (!Number.isFinite(rule.states)) return next

  const steps = rule.states - 1
  return Math.floor(next * steps + 0.5) / steps
}

export function inspectCell(rule: Rule, region: RegionState, x: number, y: number): CellInspection {
  const { radius } = rule.kernel
  const side = 2 * radius + 1
  const neighborhood = new Float32Array(side * side)
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      neighborhood[(dy + radius) * side + dx + radius] = valueAt(region, rule, x + dx, y + dy)
    }
  }

  const isCountRule = rule.growth.kind === 'counts'
  let sum = 0
  for (const { dx, dy, weight } of kernelTaps(rule.kernel, !isCountRule)) {
    const neighbor = neighborhood[(dy + radius) * side + dx + radius] ?? 0
    sum += weight * (isCountRule ? Number(neighbor >= ALIVE_THRESHOLD) : neighbor)
  }

  const value = neighborhood[radius * side + radius] ?? 0
  const growth = growthOf(rule, value, sum)

  return { value, neighborhood, sum, growth, next: nextValue(rule, value, growth) }
}
