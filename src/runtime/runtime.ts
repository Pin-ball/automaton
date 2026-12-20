import type { Engine, WorldOptions } from '@src/engine/index.ts'
import { createEngine } from '@src/engine/index.ts'
import type { BoardOptions } from '@src/runtime/boardController.ts'
import { BoardController } from '@src/runtime/boardController.ts'
import type { SimulationOptions } from '@src/runtime/simulation.ts'
import { Simulation } from '@src/runtime/simulation.ts'
import { Store } from '@src/runtime/store.ts'

export type RuntimeState = { error: unknown }

type FrameListener = (seconds: number) => void

const MAX_PIXEL_RATIO = 2
const MAX_ELAPSED_SECONDS = 0.25

export class Runtime extends Store<RuntimeState> {
  private readonly canvas: HTMLCanvasElement
  private readonly engine: Engine
  private readonly background: string
  private simulations = new Set<Simulation>()
  private boards = new Set<BoardController>()
  private frameListeners = new Set<FrameListener>()
  private frameRequest = 0
  private lastFrameTime = 0

  constructor(host: HTMLElement, background: string) {
    super({ error: null })
    const canvas = document.createElement('canvas')
    this.engine = createEngine(canvas)
    canvas.hidden = true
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
    this.canvas.hidden = false

    return board
  }

  removeBoard(board: BoardController) {
    this.boards.delete(board)
    board.dispose()
    this.canvas.hidden = this.boards.size === 0
  }

  addFrameListener(listener: FrameListener): () => void {
    this.frameListeners.add(listener)

    return () => this.frameListeners.delete(listener)
  }

  dispose() {
    this.stop()
    document.removeEventListener('visibilitychange', this.onVisibilityChange)
    for (const board of this.boards) board.dispose()
    this.boards.clear()
    this.simulations.clear()
    this.frameListeners.clear()
    this.clearListeners()
    this.engine.dispose()
    this.canvas.remove()
  }

  private start() {
    if (this.frameRequest || this.getState().error) return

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
      this.canvas.hidden = true
      reportError(error)
      this.setState({ error })
    }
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

  private onVisibilityChange = () => {
    if (document.hidden) this.stop()
    else this.start()
  }
}
