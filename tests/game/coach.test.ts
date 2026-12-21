import { introLines, lineFocus, nextTaskLines } from '@src/game/coach.ts'
import { worlds } from '@src/game/worlds.ts'
import { describe, expect, it } from 'vitest'

const [FIRST_LIGHT, GLIDER_YARD] = worlds

describe('coach lines', () => {
  it('tours the rail in the first world only, then briefs the first task', () => {
    expect(introLines(FIRST_LIGHT, false).map(({ kind }) => kind)).toEqual([
      'intro',
      'tour',
      'task',
    ])
    expect(introLines(GLIDER_YARD, false).map(({ kind }) => kind)).toEqual(['intro', 'task'])
    expect(lineFocus(GLIDER_YARD, { kind: 'intro' })).toEqual(['kernel'])
  })

  it('praises a cleared task and frames the next task with the board', () => {
    const [line] = nextTaskLines(1, false)

    expect(line).toEqual({ kind: 'task', taskIndex: 2, praise: 'great' })
    expect(line && lineFocus(FIRST_LIGHT, line)).toEqual(['controls', 'board'])
  })

  it('stays silent in a world already cleared', () => {
    expect(introLines(FIRST_LIGHT, true)).toEqual([])
    expect(nextTaskLines(0, true)).toEqual([])
  })
})
