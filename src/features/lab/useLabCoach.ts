import type { CoachTarget } from '@src/features/coach/coachTarget.ts'
import type { Coach } from '@src/features/coach/useCoach.ts'
import { INTRO_DELAY_MS, useCoach } from '@src/features/coach/useCoach.ts'
import { useShortcutLabel } from '@src/features/lab/useShortcutLabel.ts'
import { progressStore } from '@src/game/progress.ts'
import { useEffect, useEffectEvent } from 'react'
import { useTranslation } from 'react-i18next'

type LabTourLine = (typeof LAB_TOUR)[number]

type LabCoach = { coach: Coach<LabTourLine>; replayTour: () => void }

const LAB_TOUR = [
  { id: 'welcome', focus: ['freeArea'] },
  { id: 'tools', focus: ['tools'] },
  { id: 'stamp', focus: ['stampTool'] },
  { id: 'rule', focus: ['rule'] },
  { id: 'play', focus: ['freeArea'] },
] as const satisfies readonly { id: string; focus: readonly CoachTarget[] }[]

export function useLabCoach(isBoardReady: boolean, isSuspended: boolean): LabCoach {
  const { t } = useTranslation()
  const shortcutLabel = useShortcutLabel()
  const coach = useCoach<LabTourLine>(
    ({ id, focus }) => ({
      text: t(`lab.tour.${id}`, { rotateKey: shortcutLabel('rotate') }),
      focus,
      praise: null,
      title: null,
    }),
    () => progressStore.getState().finishLabTour(),
    isSuspended,
  )

  const queueFirstTour = useEffectEvent(() => {
    if (!progressStore.getState().hasSeenLabTour) coach.queue(LAB_TOUR, INTRO_DELAY_MS)
  })

  useEffect(() => {
    if (isBoardReady) queueFirstTour()
  }, [isBoardReady])

  return {
    coach,
    replayTour: () => coach.queue(LAB_TOUR, 0),
  }
}
