import type { Rule } from '@src/engine/index.ts'
import type { Grid } from '@src/patterns/grid.ts'
import type { Pattern } from '@src/patterns/pattern.ts'

type LeniaParams = { R: number; T: number; b: string; m: number; s: number; kn: number; gn: number }

type LeniaSource = { id: string; name: string; params: LeniaParams; cells: string }

const TOKEN = /(\d*)([p-y]?[A-Xbo.$!])/g
const MAX_VALUE = 255
const SINGLE_LETTER_VALUES = 24
const EXPONENTIAL_BUMP = 1
const GAUSSIAN_GROWTH = 1

function tokenValue(token: string): number {
  if (token === '.' || token === 'b') return 0
  if (token === 'o') return MAX_VALUE
  if (token.length === 1) return token.charCodeAt(0) - 'A'.charCodeAt(0) + 1

  const prefix = token.charCodeAt(0) - 'p'.charCodeAt(0)
  const letter = token.charCodeAt(1) - 'A'.charCodeAt(0)

  return prefix * SINGLE_LETTER_VALUES + letter + SINGLE_LETTER_VALUES + 1
}

export function parseLeniaCells(text: string): Grid {
  const body = text.replace(/\s/g, '')
  const unknown = body.replace(TOKEN, '')
  if (unknown !== '') throw new SyntaxError(`Unexpected Lenia cells "${unknown}"`)

  const rows: number[][] = [[]]
  for (const [, digits, token = ''] of body.matchAll(TOKEN)) {
    if (token === '!') break
    const count = digits ? Number(digits) : 1
    if (token === '$') {
      for (let row = 0; row < count; row++) rows.push([])
      continue
    }
    rows.at(-1)?.push(...Array<number>(count).fill(tokenValue(token) / MAX_VALUE))
  }

  const width = Math.max(...rows.map((row) => row.length))
  const height = rows.length
  const state = new Float32Array(width * height)
  for (const [y, row] of rows.entries()) state.set(row, y * width)

  return { width, height, state }
}

function leniaRule({ R, T, b, m, s, kn, gn }: LeniaParams): Rule {
  if (b !== '1' || kn !== EXPONENTIAL_BUMP || gn !== GAUSSIAN_GROWTH) {
    throw new RangeError('Only single-ring Lenia creatures with the default kernel are supported')
  }

  return {
    kernel: { shape: 'ring', radius: R },
    growth: { kind: 'gaussian', mu: m, sigma: s },
    dt: 1 / T,
    states: Number.POSITIVE_INFINITY,
    edge: 'wrap',
  }
}

function defineLeniaPattern({ params, cells, ...pattern }: LeniaSource): Pattern {
  return Object.freeze({ ...pattern, rule: leniaRule(params), ...parseLeniaCells(cells) })
}

export const orbium = defineLeniaPattern({
  id: 'orbium',
  name: 'Orbium unicaudatus',
  params: { R: 13, T: 10, b: '1', m: 0.15, s: 0.015, kn: 1, gn: 1 },
  cells: `
    7.MD6.qL$6.pKqEqFURpApBRAqQ$5.VqTrSsBrOpXpWpTpWpUpCrQ$4.CQrQsTsWsApITNPpGqGvL$
    3.IpIpWrOsGsBqXpJ4.LsFrL$A.DpKpSpJpDqOqUqSqE5.ExD$qL.pBpTT2.qCrGrVrWqM5.sTpP$
    .pGpWpD3.qUsMtItQtJ6.tL$.uFqGH3.pXtOuR2vFsK5.sM$.tUqL4.GuNwAwVxBwNpC4.qXpA$
    2.uH5.vBxGyEyMyHtW4.qIpL$2.wV5.tIyG3yOxQqW2.FqHpJ$2.tUS4.rM2yOyJyOyHtVpPMpFqNV$
    2.HsR4.pUxAyOxLxDxEuVrMqBqGqKJ$3.sLpE3.pEuNxHwRwGvUuLsHrCqTpR$
    3.TrMS2.pFsLvDvPvEuPtNsGrGqIP$4.pRqRpNpFpTrNtGtVtStGsMrNqNpF$
    5.pMqKqLqRrIsCsLsIrTrFqJpHE$6.RpSqJqPqVqWqRqKpRXE$8.OpBpIpJpFTK!
  `,
})

export const orbiumBicaudatus = defineLeniaPattern({
  id: 'orbium-bicaudatus',
  name: 'Orbium bicaudatus',
  params: { R: 13, T: 10, b: '1', m: 0.15, s: 0.014, kn: 1, gn: 1 },
  cells: `
    13.pK$14.qV$6.VpA.MpEpKpITqV$4.BpPpNrIrEqDpWpOpLpUqNvT$4.IqRrNsPsKqHJ3.GqOuC$
    4.TrLsTrPrLpS6.uUD$3.SpWqNrBqLpRqPqE6.vA$2.FpTpMLpHqPqHrVsPrS5.qUqA$
    K.pCpRG.ErFsRsVuSuPqN4.CrR$pA.pTU3.rWuBuRvXwTwKpF4.rCH$.tPqHH3.qFvAwUwVyJyKwNL2.DqLR$
    .pGsGA4.vPxSyDxE2yOuHS.XqJT$2.xIE4.sCyHyOvLvRyFxCsGpVpXqGP$2.VsU4.DxQyOvVuSwDwQuBrMqSqCF$
    3.vG5.tEyKwVvIvKvMtVrXqTpM$4.sU4.qFvDwMvNuUuDsUrKqDO$4.qCrDJ2.pPsKuGuHtOsQrNqKpC$
    5.pTqTpVpNqFrJsGsKrVrDqFpFD$6.QqCqJqPqVqXqRqHpOTC$8.LWpFpEXPG!
  `,
})
