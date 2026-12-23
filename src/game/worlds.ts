import type { RuleName } from '@src/rules/catalog.ts'
import type { Start } from '@src/rules/start.ts'

export type LevelCoachTarget = 'board' | 'kernel' | 'rule' | 'controls' | 'head' | 'tasks'

export type Task = { id: string; target: LevelCoachTarget } & (
  | { kind: 'paint'; cells: number }
  | { kind: 'erase'; cells: number }
  | { kind: 'inspect'; seconds: number }
  | { kind: 'inspectGrow'; seconds: number }
  | { kind: 'step' }
  | { kind: 'blinker' }
  | { kind: 'keep'; cells: number; seconds: number }
  | { kind: 'gun' }
  | { kind: 'frozen' }
  | { kind: 'blobs'; count: number; minSize: number }
  | { kind: 'keepBlobs'; seconds: number; minSize: number }
  | { kind: 'stay'; seconds: number }
)

export type TaskKind = Task['kind']

export type WorldDefinition = {
  id: string
  rule: RuleName
  columns: number
  stepsPerSecond: number
  referenceSeconds: number
  warmUpSteps: number
  start: Start
  gun?: { x: number; y: number }
  tasks: readonly Task[]
}

export const worlds = [
  {
    id: 'firstLight',
    rule: 'conway',
    columns: 24,
    stepsPerSecond: 3,
    referenceSeconds: 120,
    warmUpSteps: 0,
    start: { kind: 'empty' },
    tasks: [
      { id: 'firstLightPaint', kind: 'paint', cells: 6, target: 'board' },
      { id: 'firstLightInspect', kind: 'inspect', seconds: 1, target: 'kernel' },
      { id: 'firstLightStep', kind: 'step', target: 'controls' },
      { id: 'firstLightBlinker', kind: 'blinker', target: 'rule' },
      { id: 'firstLightKeep', kind: 'keep', cells: 4, seconds: 15, target: 'board' },
    ],
  },
  {
    id: 'gliderYard',
    rule: 'conway',
    columns: 72,
    stepsPerSecond: 10,
    referenceSeconds: 75,
    warmUpSteps: 120,
    start: { kind: 'patches', size: 10, coverage: 0.28, density: 0.35 },
    gun: { x: 0.05, y: 0.08 },
    tasks: [
      { id: 'gliderYardGun', kind: 'gun', target: 'board' },
      { id: 'gliderYardFrozen', kind: 'frozen', target: 'controls' },
      { id: 'gliderYardPaint', kind: 'paint', cells: 40, target: 'board' },
    ],
  },
  {
    id: 'wideEyes',
    rule: 'bosco',
    columns: 128,
    stepsPerSecond: 8,
    referenceSeconds: 90,
    warmUpSteps: 30,
    start: { kind: 'patches', size: 16, coverage: 0.65, density: 0.5 },
    tasks: [
      { id: 'wideEyesInspect', kind: 'inspect', seconds: 1, target: 'kernel' },
      { id: 'wideEyesPaint', kind: 'paint', cells: 120, target: 'board' },
      { id: 'wideEyesBlobs', kind: 'blobs', count: 2, minSize: 25, target: 'board' },
      { id: 'wideEyesKeepBlobs', kind: 'keepBlobs', seconds: 10, minSize: 25, target: 'board' },
    ],
  },
  {
    id: 'softLands',
    rule: 'discreteLenia',
    columns: 160,
    stepsPerSecond: 10,
    referenceSeconds: 75,
    warmUpSteps: 120,
    start: { kind: 'patches', size: 26, coverage: 0.6 },
    tasks: [
      { id: 'softLandsInspectGrow', kind: 'inspectGrow', seconds: 1, target: 'kernel' },
      { id: 'softLandsPaint', kind: 'paint', cells: 300, target: 'board' },
      { id: 'softLandsErase', kind: 'erase', cells: 300, target: 'board' },
    ],
  },
  {
    id: 'thePond',
    rule: 'lenia',
    columns: 240,
    stepsPerSecond: 14,
    referenceSeconds: 60,
    warmUpSteps: 150,
    start: { kind: 'patches', size: 26, coverage: 0.3 },
    tasks: [
      { id: 'thePondPaint', kind: 'paint', cells: 400, target: 'board' },
      { id: 'thePondStay', kind: 'stay', seconds: 8, target: 'board' },
    ],
  },
] as const satisfies readonly WorldDefinition[]

export type GameWorld = (typeof worlds)[number]

export type WorldId = GameWorld['id']

export type TaskId = GameWorld['tasks'][number]['id']

export const CROWD_CELLS = 300

export const achievementIds = [
  'firstCellPainted',
  'blinkerBuilt',
  'gunFound',
  'frozenTimePainted',
  'crowdReached',
  'twoBlobsGrown',
  'pondWatched',
  'referenceTimeBeaten',
  'allWorldsCleared',
  'allStarsEarned',
] as const

export type AchievementId = (typeof achievementIds)[number]

export const challenges = [
  { id: 'gunDuel', worldId: 'gliderYard' },
  { id: 'deepShades', worldId: 'softLands' },
] as const satisfies readonly { id: string; worldId: WorldId }[]

export type Challenge = (typeof challenges)[number]

export type ChallengeId = Challenge['id']

export function worldNumber(worldId: WorldId): number {
  return worlds.findIndex(({ id }) => id === worldId) + 1
}
