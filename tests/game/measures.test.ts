import { findBlinkers, findPlayerBlobs } from '@src/game/measures.ts'
import { describe, expect, it } from 'vitest'
import { region } from './region.ts'

describe('findPlayerBlobs', () => {
  it('counts the blobs the player touched, diagonals included, from a minimum size', () => {
    const cells = region(['.o....o', '..o...o', 'ooo....', '.......', 'o......'])
    const owned = new Uint8Array(cells.state.length)
    owned[1] = 1
    owned[6] = 1
    owned[28] = 1

    const { count, owned: nextOwned } = findPlayerBlobs(cells, 'bounded', owned, 2)

    expect(count).toBe(2)
    expect(Array.from(nextOwned.keys()).filter((i) => nextOwned[i])).toEqual([
      1, 6, 9, 13, 14, 15, 16, 28,
    ])
  })

  it('keeps following a blob after it moves away from the painted cells', () => {
    const before = region(['oo...', 'oo...'])
    const after = region(['.oo..', '.oo..'])
    const painted = new Uint8Array(before.state.length)
    painted[0] = 1

    const { owned } = findPlayerBlobs(before, 'bounded', painted, 1)

    expect(findPlayerBlobs(after, 'bounded', owned, 4).count).toBe(1)
  })
})

describe('findBlinkers', () => {
  it('finds lone blinkers in both phases, not a line touching other cells', () => {
    const cells = region([
      '...........',
      '.ooo.....o.',
      '.........o.',
      '.........o.',
      '...........',
      '..ooo......',
      '.....o.....',
    ])

    expect(findBlinkers(cells, 'bounded')).toEqual([
      { x: 2, y: 1 },
      { x: 9, y: 2 },
    ])
  })
})

describe('on a wrapping edge', () => {
  it('sees a blob and a blinker across the seam as one', () => {
    const cells = region(['o.....o', 'o.....o', '.......', '.......', '.......', 'o.....o'])
    const owned = new Uint8Array(cells.state.length)
    owned[0] = 1

    expect(findPlayerBlobs(cells, 'wrap', owned, 6).count).toBe(1)
    expect(findPlayerBlobs(cells, 'bounded', owned, 6).count).toBe(0)
    expect(
      findBlinkers(region(['.......', 'o....oo', '.......', '.......', '.......']), 'wrap'),
    ).toEqual([{ x: 6, y: 1 }])
  })
})
