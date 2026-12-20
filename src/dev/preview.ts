import type { BenchResult } from '@src/dev/bench.ts'
import { runBench as runBenchScenarios } from '@src/dev/bench.ts'
import type { Camera, Engine, World } from '@src/engine/index.ts'
import { cellAt, coverCamera, createEngine, isEngineError } from '@src/engine/index.ts'
import { gosperGun } from '@src/patterns/conway.ts'
import type { RuleName } from '@src/rules/catalog.ts'
import { rules } from '@src/rules/catalog.ts'
import { restart as restartWorld } from '@src/rules/start.ts'
import { WORLD_PALETTE } from '@src/ui/worldPalette.ts'

export type Snapshot = {
  ruleName: RuleName
  playing: boolean
  stepsPerSecond: number
  generation: number
  population: number | null
  mass: number | null
  stepTime: number | null
  bench: BenchResult[]
  benching: boolean
  error: string | null
}

export const WIDTH = 256
export const HEIGHT = 160

const MAX_STEPS_PER_FRAME = 4
const SNAPSHOT_INTERVAL_MS = 100
const MAX_PIXEL_RATIO = 2
const NEIGHBOR_COUNTS_FROM_PX = 30

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export class Preview {
  private engine: Engine | null = null
  private world: World | null = null
  private canvas: HTMLCanvasElement | null = null
  private highlightedCell: { x: number; y: number } | null = null
  private camera: Camera | null = null
  private snapshot: Snapshot = {
    ruleName: 'conway',
    playing: true,
    stepsPerSecond: rules.conway.stepsPerSecond,
    generation: 0,
    population: null,
    mass: null,
    stepTime: null,
    bench: [],
    benching: false,
    error: null,
  }
  private listeners = new Set<() => void>()
  private frame = 0
  private lastTime = 0
  private lastEmit = 0
  private budget = 0

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  getSnapshot = () => this.snapshot

  attach(host: HTMLElement) {
    const canvas = document.createElement('canvas')
    host.append(canvas)
    this.canvas = canvas
    try {
      this.engine = createEngine(canvas)
      this.world = this.engine.createWorld({
        width: WIDTH,
        height: HEIGHT,
        rule: rules[this.snapshot.ruleName].rule,
      })
      this.world.protect({
        rect: {
          x: Math.floor((WIDTH - gosperGun.width) / 2),
          y: Math.floor((HEIGHT - gosperGun.height) / 2),
          width: gosperGun.width,
          height: gosperGun.height,
        },
        state: gosperGun.state,
        rule: gosperGun.rule,
      })
      this.restart()
      this.frame = requestAnimationFrame(this.tick)
    } catch (error) {
      this.update({ error: describe(error) })
    }
  }

  detach() {
    cancelAnimationFrame(this.frame)
    this.engine?.dispose()
    this.engine = null
    this.world = null
    this.canvas?.remove()
    this.canvas = null
    this.highlightedCell = null
    this.camera = null
    this.lastTime = 0
    this.budget = 0
  }

  selectRule(ruleName: RuleName) {
    this.withWorld((world) => world.adapt(rules[ruleName].rule))
    this.update({ ruleName, stepsPerSecond: rules[ruleName].stepsPerSecond })
  }

  setStepsPerSecond(stepsPerSecond: number) {
    this.update({ stepsPerSecond })
  }

  togglePlay() {
    this.update({ playing: !this.snapshot.playing })
  }

  stepOnce() {
    this.withWorld((world) => world.step())
    this.update({ playing: false })
  }

  clear() {
    this.withWorld((world) => world.clear())
    this.emit()
  }

  restart() {
    this.withWorld((world) => restartWorld(world, this.snapshot.ruleName))
    this.emit()
  }

  paintAt(clientX: number, clientY: number) {
    const cell = this.cellAt(clientX, clientY)
    if (!cell) return
    const { brush } = rules[this.snapshot.ruleName]
    this.withWorld((world) => world.paint([{ x: cell.x + 0.5, y: cell.y + 0.5, ...brush }]))
  }

  pointAt(clientX: number, clientY: number) {
    this.highlightedCell = this.cellAt(clientX, clientY)
  }

  leave() {
    this.highlightedCell = null
  }

  runBench() {
    if (this.snapshot.benching) return
    this.update({ benching: true, bench: [] })
    runBenchScenarios((result) => this.update({ bench: [...this.snapshot.bench, result] }))
      .catch((error: unknown) => this.update({ error: describe(error) }))
      .finally(() => {
        this.lastTime = 0
        this.update({ benching: false })
      })
  }

  private tick = (time: number) => {
    this.frame = requestAnimationFrame(this.tick)
    const world = this.world
    if (!world || this.snapshot.benching) return

    const elapsed = this.lastTime ? (time - this.lastTime) / 1000 : 0
    this.lastTime = time
    try {
      if (this.snapshot.playing) {
        this.budget = Math.min(
          this.budget + elapsed * this.snapshot.stepsPerSecond,
          MAX_STEPS_PER_FRAME,
        )
        const steps = Math.floor(this.budget)
        this.budget -= steps
        world.step(steps)
      }
      this.draw(world)
    } catch (error) {
      cancelAnimationFrame(this.frame)
      this.update({ error: describe(error) })
      return
    }

    if (time - this.lastEmit > SNAPSHOT_INTERVAL_MS) {
      this.lastEmit = time
      this.emit()
      this.refreshStats(world)
    }
  }

  private cellAt(clientX: number, clientY: number) {
    const { canvas, camera } = this
    if (!canvas || !camera) return null
    const rect = canvas.getBoundingClientRect()
    return cellAt(camera, { x: clientX - rect.left, y: clientY - rect.top })
  }

  private draw(world: World) {
    const canvas = this.canvas
    if (!canvas) return
    const pixelRatio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1)
    const rect = { x: 0, y: 0, width: canvas.clientWidth, height: canvas.clientHeight }
    if (rect.width === 0 || rect.height === 0) return
    const width = Math.round(rect.width * pixelRatio)
    const height = Math.round(rect.height * pixelRatio)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    const camera = coverCamera(world, rect, pixelRatio)
    this.camera = camera
    world.render({
      rect,
      camera,
      pixelRatio,
      palette: WORLD_PALETTE,
      highlightedCell: this.highlightedCell,
      neighborCounts: camera.cellSize >= NEIGHBOR_COUNTS_FROM_PX,
    })
  }

  private refreshStats(world: World) {
    world
      .stats()
      .then(({ population, mass }) => {
        if (world === this.world) this.update({ population, mass })
      })
      .catch(this.report)
  }

  private report = (error: unknown) => {
    if (isEngineError(error, 'disposed') || isEngineError(error, 'contextLost')) return
    this.update({ error: describe(error) })
  }

  private withWorld(action: (world: World) => void) {
    if (!this.world) return
    try {
      action(this.world)
    } catch (error) {
      this.update({ error: describe(error) })
    }
  }

  private emit() {
    this.update({})
  }

  private update(patch: Partial<Snapshot>) {
    this.snapshot = {
      ...this.snapshot,
      generation: this.world?.generation ?? 0,
      stepTime: this.world?.stepTime ?? null,
      ...patch,
    }
    for (const listener of this.listeners) listener()
  }
}
