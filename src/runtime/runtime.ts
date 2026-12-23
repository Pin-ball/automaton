import type { Engine, Region, Rule, WorldOptions } from '@src/engine/index.ts'
import { createEngine, EngineError, isEngineError } from '@src/engine/index.ts'
import type { BoardOptions } from '@src/runtime/boardController.ts'
import { BoardController } from '@src/runtime/boardController.ts'
import type { SimulationOptions } from '@src/runtime/simulation.ts'
import { Simulation } from '@src/runtime/simulation.ts'
import { Store } from '@src/runtime/store.ts'

export type RuntimeState = { error: unknown; isContextLost: boolean }

type FrameListener = (seconds: number) => void

type RestoreListener = () => void

export type PreviewOptions = {
  width: number
  height: number
  rule: Rule
  state: Float32Array
  steps: number
}

const MAX_PIXEL_RATIO = 2
const MAX_ELAPSED_SECONDS = 0.25
const CONTEXT_RESTORE_TIMEOUT_MS = 10_000

export class Runtime extends Store<RuntimeState> {
  private readonly canvas: HTMLCanvasElement
  private engine: Engine
  private readonly background: string
  private simulations = new Set<Simulation>()
  private boards = new Set<BoardController>()
  private frameListeners = new Set<FrameListener>()
  private restoreListeners = new Set<RestoreListener>()
  private frameRequest = 0
  private restoreTimeout: ReturnType<typeof setTimeout> | undefined
  private lastFrameTime = 0

  constructor(host: HTMLElement, background: string) {
    super({ error: null, isContextLost: false })
    const canvas = document.createElement('canvas')
    this.engine = createEngine(canvas)
    canvas.hidden = true
    canvas.addEventListener('webglcontextlost', this.onContextLost)
    canvas.addEventListener('webglcontextrestored', this.onContextRestored)
    host.append(canvas)
    this.canvas = canvas
    this.background = background
    document.addEventListener('visibilitychange', this.onVisibilityChange)
    this.start()
  }

  createSimulation(options: WorldOptions & SimulationOptions): Simulation {
    const { stepsPerSecond, isRunning, ...worldOptions } = options
    const world = this.engine.createWorld(worldOptions)
    const simulation = new Simulation(world, { stepsPerSecond, isRunning })
    this.simulations.add(simulation)

    return simulation
  }

  async previewRegion({ width, height, rule, state, steps }: PreviewOptions): Promise<Region> {
    const world = this.engine.createWorld({ width, height, rule })
    try {
      world.clear({ state })
      world.step(steps)
      return await world.readRegion()
    } finally {
      world.dispose()
    }
  }

  removeSimulation(simulation: Simulation) {
    for (const board of this.boards) {
      if (board.simulation === simulation) this.removeBoard(board)
    }
    this.simulations.delete(simulation)
    simulation.dispose()
  }

  addBoard(element: HTMLElement, simulation: Simulation, options: BoardOptions): BoardController {
    const board = new BoardController(element, simulation, options)
    this.boards.add(board)
    this.showCanvasWithBoards()

    return board
  }

  removeBoard(board: BoardController) {
    this.boards.delete(board)
    board.dispose()
    this.showCanvasWithBoards()
  }

  addFrameListener(listener: FrameListener): () => void {
    this.frameListeners.add(listener)

    return () => this.frameListeners.delete(listener)
  }

  addRestoreListener(listener: RestoreListener): () => void {
    this.restoreListeners.add(listener)

    return () => this.restoreListeners.delete(listener)
  }

  dispose() {
    this.stop()
    clearTimeout(this.restoreTimeout)
    document.removeEventListener('visibilitychange', this.onVisibilityChange)
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost)
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestored)
    for (const board of this.boards) board.dispose()
    this.boards.clear()
    this.simulations.clear()
    this.frameListeners.clear()
    this.restoreListeners.clear()
    this.clearListeners()
    this.engine.dispose()
    this.canvas.remove()
  }

  private start() {
    const { error, isContextLost } = this.getState()
    if (this.frameRequest || error || isContextLost) return

    this.lastFrameTime = 0
    this.frameRequest = requestAnimationFrame(this.tick)
  }

  private stop() {
    cancelAnimationFrame(this.frameRequest)
    this.frameRequest = 0
  }

  private tick = (time: number) => {
    this.frameRequest = requestAnimationFrame(this.tick)
    const elapsed = this.lastFrameTime
      ? Math.min((time - this.lastFrameTime) / 1000, MAX_ELAPSED_SECONDS)
      : 0
    this.lastFrameTime = time

    try {
      for (const simulation of this.simulations) simulation.advance(elapsed)
      for (const listener of this.frameListeners) listener(elapsed)
      if (this.boards.size > 0) this.draw()
    } catch (error) {
      this.stop()
      if (!isEngineError(error, 'contextLost')) this.fail(error)
    }
  }

  private showCanvasWithBoards() {
    this.canvas.hidden = this.boards.size === 0
  }

  private fail(error: unknown) {
    clearTimeout(this.restoreTimeout)
    this.canvas.hidden = true
    reportError(error)
    this.setState({ error, isContextLost: false })
  }

  private rebuildEngine() {
    this.engine.dispose()
    this.engine = createEngine(this.canvas)
    for (const simulation of this.simulations) {
      const { width, height, rule, trailFade } = simulation.world
      simulation.replaceWorld(this.engine.createWorld({ width, height, rule, trailFade }))
    }
    for (const listener of this.restoreListeners) listener()
  }

  private draw() {
    const pixelRatio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1)
    const width = Math.round(this.canvas.clientWidth * pixelRatio)
    const height = Math.round(this.canvas.clientHeight * pixelRatio)
    if (width === 0 || height === 0) return

    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width
      this.canvas.height = height
    }
    this.engine.fill(this.background)
    for (const board of this.boards) {
      const view = board.viewAt(pixelRatio)
      if (view) board.simulation.world.render(view)
    }
  }

  private onContextLost = (event: Event) => {
    event.preventDefault()
    this.stop()
    this.canvas.hidden = true
    for (const board of this.boards) board.cancelStroke()
    this.restoreTimeout = setTimeout(
      () => this.fail(new EngineError('contextLost')),
      CONTEXT_RESTORE_TIMEOUT_MS,
    )
    this.setState({ ...this.getState(), isContextLost: true })
  }

  private onContextRestored = () => {
    clearTimeout(this.restoreTimeout)
    try {
      this.rebuildEngine()
    } catch (error) {
      this.fail(error)
      return
    }

    this.showCanvasWithBoards()
    this.setState({ ...this.getState(), isContextLost: false })
    this.start()
  }

  private onVisibilityChange = () => {
    if (document.hidden) this.stop()
    else this.start()
  }
}
