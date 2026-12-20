import type { CellInspection, Rect, RegionState } from '@src/engine/index.ts'
import { isOnGun, isPointingAtGun } from '@src/game/gun.ts'
import { countAlive, findBlinkers, findPlayerBlobs } from '@src/game/measures.ts'
import type { AchievementId, Task, TaskKind, WorldDefinition } from '@src/game/worlds.ts'
import { CROWD_CELLS } from '@src/game/worlds.ts'
import { rules } from '@src/rules/catalog.ts'
import { Store } from '@src/runtime/store.ts'
import type { Cell } from '@src/runtime/stroke.ts'

export type LevelState = {
  taskIndex: number
  taskValue: number
  elapsedSeconds: number
  isFinished: boolean
}

export type LevelOptions = {
  definition: WorldDefinition
  width: number
  height: number
  gun: Rect | null
  onAchievementEarned: (id: AchievementId) => void
  onFinished: (seconds: number) => void
}

export type HoveredCell = { cell: Cell; inspection: CellInspection }

type Measures = { alive: number; blobs: number; blinkers: readonly Cell[] }

const TASK_ACHIEVEMENTS: Partial<Record<TaskKind, AchievementId>> = {
  blinker: 'blinkerBuilt',
  gun: 'gunFound',
  frozen: 'frozenTimePainted',
  blobs: 'twoBlobsGrown',
  stay: 'pondWatched',
}

const NO_MEASURES: Measures = { alive: 0, blobs: 0, blinkers: [] }

const INITIAL_STATE: LevelState = {
  taskIndex: 0,
  taskValue: 0,
  elapsedSeconds: 0,
  isFinished: false,
}

export function taskTarget(task: Task): number {
  switch (task.kind) {
    case 'paint':
    case 'erase':
      return task.cells
    case 'inspect':
    case 'inspectGrow':
    case 'keep':
    case 'keepBlobs':
    case 'stay':
      return task.seconds
    case 'blobs':
      return task.count
    case 'step':
    case 'blinker':
    case 'gun':
    case 'frozen':
      return 1
  }
}

export function taskUnit(task: Task): 'seconds' | 'count' | null {
  switch (task.kind) {
    case 'inspect':
    case 'inspectGrow':
    case 'keep':
    case 'keepBlobs':
    case 'stay':
      return 'seconds'
    case 'paint':
    case 'erase':
    case 'blobs':
      return 'count'
    case 'step':
    case 'blinker':
    case 'gun':
    case 'frozen':
      return null
  }
}

function blobMinSize(task: Task | undefined): number {
  return task?.kind === 'blobs' || task?.kind === 'keepBlobs' ? task.minSize : 0
}

export class Level extends Store<LevelState> {
  private readonly options: LevelOptions
  private readonly painted = new Set<number>()
  private readonly touchedInTask = new Set<number>()
  private readonly earned = new Set<AchievementId>()
  private owned: Uint8Array
  private measures = NO_MEASURES
  private hover: HoveredCell | null = null
  private idleSeconds = 0
  private hasPaintedWhileFrozen = false
  private holdCount = 0

  constructor(options: LevelOptions) {
    super(INITIAL_STATE)
    this.options = options
    this.owned = new Uint8Array(options.width * options.height)
  }

  get task(): Task | undefined {
    return this.options.definition.tasks[this.getState().taskIndex]
  }

  private get isHeld(): boolean {
    return this.holdCount > 0
  }

  hold(): () => void {
    this.holdCount++
    let isReleased = false
    return () => {
      if (isReleased) return
      isReleased = true
      this.holdCount--
      if (!this.isHeld) this.recordHover(this.hover)
    }
  }

  recordStroke(kind: 'paint' | 'erase', cells: readonly Cell[], isFrozen: boolean) {
    const { width, gun } = this.options
    const cellsOutsideGun = gun ? cells.filter((cell) => !isOnGun(cell, gun)) : cells
    if (cellsOutsideGun.length === 0) return

    if (kind === 'paint') {
      for (const { x, y } of cellsOutsideGun) {
        const index = y * width + x
        this.painted.add(index)
        this.owned[index] = 1
      }
    }
    if (this.isHeld) return

    this.recordGesture()

    const { task } = this
    if (task?.kind === kind) {
      for (const { x, y } of cellsOutsideGun) this.touchedInTask.add(y * width + x)
      this.setTaskValue(this.touchedInTask.size, task.cells)
    }
    if (kind === 'paint') {
      this.earn('firstCellPainted')
      if (isFrozen && task?.kind === 'frozen') this.hasPaintedWhileFrozen = true
    }
  }

  recordStep() {
    if (this.isHeld) return

    this.recordGesture()
    if (this.task?.kind === 'step') this.completeTask()
  }

  recordRunningChange(isRunning: boolean) {
    if (this.isHeld) return

    this.recordGesture()
    if (!isRunning) {
      this.hasPaintedWhileFrozen = false
      return
    }

    if (this.hasPaintedWhileFrozen && this.task?.kind === 'frozen') this.completeTask()
  }

  recordHover(hover: HoveredCell | null) {
    this.hover = hover
    if (this.isHeld) return

    const { gun } = this.options
    if (this.task?.kind === 'gun' && hover && gun && isPointingAtGun(hover.cell, gun)) {
      this.completeTask()
    }
  }

  recordSample(region: RegionState) {
    if (this.isHeld) return

    if (region.width !== this.options.width || region.height !== this.options.height) {
      throw new RangeError('A sample must cover the whole world of its level')
    }

    const { edge } = rules[this.options.definition.rule].rule
    const blobs = findPlayerBlobs(region, edge, this.owned, blobMinSize(this.task))
    this.owned = blobs.owned
    this.measures = {
      alive: countAlive(region),
      blobs: blobs.count,
      blinkers: this.task?.kind === 'blinker' ? findBlinkers(region, edge) : [],
    }

    if (blobs.owned.reduce((count, isOwned) => count + isOwned, 0) >= CROWD_CELLS) {
      this.earn('crowdReached')
    }

    const { task } = this
    if (
      task?.kind === 'blinker' &&
      this.measures.blinkers.some((cell) => this.isNearPainted(cell))
    ) {
      this.completeTask()
    }
    if (task?.kind === 'blobs') this.setTaskValue(blobs.count, task.count)
  }

  tick(seconds: number) {
    if (this.isHeld || this.getState().isFinished) return

    this.update({ elapsedSeconds: this.getState().elapsedSeconds + seconds })
    this.idleSeconds += seconds

    const { task } = this
    if (!task) return
    switch (task.kind) {
      case 'inspect':
        this.accumulateWhile((this.hover?.inspection.sum ?? 0) > 0, seconds, task.seconds)
        return
      case 'inspectGrow':
        this.accumulateWhile((this.hover?.inspection.growth ?? 0) > 0, seconds, task.seconds)
        return
      case 'keep':
        this.accumulateWhile(
          this.painted.size > 0 && this.measures.alive >= task.cells,
          seconds,
          task.seconds,
        )
        return
      case 'keepBlobs':
        this.accumulateWhile(this.measures.blobs >= 1, seconds, task.seconds)
        return
      case 'stay':
        this.setTaskValue(this.idleSeconds, task.seconds)
        return
      default:
        return
    }
  }

  private recordGesture() {
    this.idleSeconds = 0
    if (this.task?.kind === 'stay') this.update({ taskValue: 0 })
  }

  private isNearPainted({ x, y }: Cell): boolean {
    const { width, height } = this.options
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nearX = (x + dx + width) % width
        const nearY = (y + dy + height) % height
        if (this.painted.has(nearY * width + nearX)) return true
      }
    }
    return false
  }

  private accumulateWhile(isCounting: boolean, seconds: number, target: number) {
    this.setTaskValue(isCounting ? this.getState().taskValue + seconds : 0, target)
  }

  private setTaskValue(value: number, target: number) {
    if (value >= target) {
      this.completeTask()
      return
    }
    this.update({ taskValue: value })
  }

  private completeTask() {
    const { task } = this
    if (!task) return

    const achievement = TASK_ACHIEVEMENTS[task.kind]
    if (achievement) this.earn(achievement)

    const taskIndex = this.getState().taskIndex + 1
    const isFinished = taskIndex >= this.options.definition.tasks.length
    this.idleSeconds = 0
    this.touchedInTask.clear()
    this.update({ taskIndex, taskValue: 0, isFinished })
    if (isFinished) this.options.onFinished(Math.floor(this.getState().elapsedSeconds))
  }

  private earn(id: AchievementId) {
    if (this.earned.has(id)) return
    this.earned.add(id)
    this.options.onAchievementEarned(id)
  }

  private update(patch: Partial<LevelState>) {
    this.setState({ ...this.getState(), ...patch })
  }
}
