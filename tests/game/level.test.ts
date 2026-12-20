import type { CellInspection } from '@src/engine/index.ts'
import type { LevelOptions } from '@src/game/level.ts'
import { Level } from '@src/game/level.ts'
import type { AchievementId } from '@src/game/worlds.ts'
import { worlds } from '@src/game/worlds.ts'
import { describe, expect, it } from 'vitest'
import { region } from './region.ts'

const [FIRST_LIGHT, GLIDER_YARD] = worlds

function inspection(sum: number): CellInspection {
  return { value: 0, neighborhood: new Float32Array(9), sum, growth: 0, next: 0 }
}

function setUp(options: Pick<LevelOptions, 'definition' | 'width' | 'height' | 'gun'>) {
  const earned: AchievementId[] = []
  const finished: number[] = []
  const level = new Level({
    ...options,
    onAchievementEarned: (id) => earned.push(id),
    onFinished: (seconds) => finished.push(seconds),
  })
  return { level, earned, finished }
}

describe('Level', () => {
  it('plays First light from the first cell to the end', () => {
    const { level, earned, finished } = setUp({
      definition: FIRST_LIGHT,
      width: 7,
      height: 7,
      gun: null,
    })
    const blinker = region([
      '.......',
      '.......',
      '.ooo...',
      '.......',
      '.......',
      '.......',
      '.......',
    ])

    level.recordStroke(
      'paint',
      [0, 1, 2, 3, 4, 5].map((x) => ({ x, y: 2 })),
      false,
    )
    expect(level.task?.kind).toBe('inspect')

    level.recordHover({ cell: { x: 0, y: 0 }, inspection: inspection(2) })
    level.tick(0.6)
    level.tick(0.6)
    expect(level.task?.kind).toBe('step')

    level.recordStep()
    level.recordSample(blinker)
    expect(level.task?.kind).toBe('keep')

    level.recordSample(
      region(['.......', '.......', '.ooo...', '.......', '.......', '....oo.', '....oo.']),
    )
    for (let second = 0; second < 15; second++) level.tick(1)

    expect(level.getState().isFinished).toBe(true)
    expect(finished).toEqual([16])
    expect(earned).toEqual(['firstCellPainted', 'blinkerBuilt'])
  })

  it('plays Glider yard: points at the gun, draws in frozen time, then counts 40 new cells', () => {
    const gun = { x: 4, y: 4, width: 36, height: 9 }
    const { level, earned } = setUp({ definition: GLIDER_YARD, width: 72, height: 45, gun })

    level.recordHover({ cell: { x: 30, y: 20 }, inspection: inspection(0) })
    expect(level.task?.kind).toBe('gun')
    const releaseMenu = level.hold()
    level.recordHover({ cell: { x: 42, y: 15 }, inspection: inspection(0) })
    expect(level.task?.kind).toBe('gun')
    releaseMenu()
    expect(level.task?.kind).toBe('frozen')

    level.recordRunningChange(false)
    level.recordStroke('paint', [{ x: 50, y: 30 }], true)
    level.recordRunningChange(true)
    expect(level.task?.kind).toBe('paint')

    level.recordStroke('paint', [{ x: 5, y: 5 }], false)
    expect(level.getState().taskValue).toBe(0)

    level.recordStroke(
      'paint',
      Array.from({ length: 39 }, (_, x) => ({ x, y: 40 })),
      false,
    )
    expect(level.getState().taskValue).toBe(39)
    level.recordStroke('paint', [{ x: 39, y: 40 }], false)

    expect(level.getState().isFinished).toBe(true)
    expect(earned).toEqual(['gunFound', 'firstCellPainted', 'frozenTimePainted'])
  })

  it('runs the clock and counts gestures only while Luma leaves the player in control', () => {
    const { level } = setUp({ definition: FIRST_LIGHT, width: 7, height: 5, gun: null })
    const releaseIntro = level.hold()

    level.tick(3)
    level.recordStroke('paint', [{ x: 1, y: 1 }], false)
    expect(level.getState().taskValue).toBe(0)
    releaseIntro()
    level.tick(1)
    const releaseExplanation = level.hold()
    level.tick(5)
    releaseExplanation()
    level.tick(1)

    expect(level.getState().elapsedSeconds).toBe(2)
  })
})
