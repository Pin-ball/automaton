import { AchievementIcon } from '@src/features/achievements/AchievementIcon.tsx'
import type { ClearedRun } from '@src/game/progress.ts'
import type { AchievementId } from '@src/game/worlds.ts'
import { CROWD_CELLS } from '@src/game/worlds.ts'
import { Button } from '@src/ui/Button.tsx'
import { formatClock } from '@src/ui/clock.ts'
import { Modal } from '@src/ui/Modal.tsx'
import { PanelTitle } from '@src/ui/Panel.tsx'
import { Stars } from '@src/ui/Stars.tsx'
import { useTranslation } from 'react-i18next'

type EndScreenProps = {
  run: ClearedRun | null
  achievements: readonly AchievementId[]
  canGoToNextWorld: boolean
  canOpenLab: boolean
  onNextWorld: () => void
  onStay: () => void
  onRestart: () => void
  onMap: () => void
  onOpenLab: () => void
}

export function EndScreen({
  run,
  achievements,
  canGoToNextWorld,
  canOpenLab,
  onNextWorld,
  onStay,
  onRestart,
  onMap,
  onOpenLab,
}: EndScreenProps) {
  const { t } = useTranslation()

  return (
    <Modal
      open={run !== null}
      onClose={onStay}
      title={t('level.end.title')}
      className="w-[min(480px,92vw)]"
    >
      {run && (
        <div className="flex flex-col items-center gap-5">
          <Stars count={run.stars} size={28} label={t('level.starsLabel', { count: run.stars })} />
          <p className="flex flex-col items-center gap-1 font-mono text-xl">
            {t('level.end.time', { time: formatClock(run.seconds) })}
            <span className="text-cyan">
              {run.isNewRecord
                ? t('level.end.newRecord')
                : t('level.end.best', { time: formatClock(run.bestSeconds) })}
            </span>
          </p>
          {achievements.length > 0 && (
            <section className="flex w-full flex-col gap-2">
              <PanelTitle>{t('level.end.achievements')}</PanelTitle>
              <ul className="flex flex-col gap-1.5">
                {achievements.map((id) => (
                  <li
                    key={id}
                    className="bg-panel-inset pixel-corners-sm flex items-center gap-3 px-3 py-2"
                  >
                    <AchievementIcon id={id} isEarned />
                    <span className="flex flex-col">
                      <b className="text-yellow">{t(`achievements.${id}.name`)}</b>
                      <small className="text-foreground-dim">
                        {t(`achievements.${id}.description`, { count: CROWD_CELLS })}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <div className="flex w-full flex-col gap-3">
            {canGoToNextWorld && <Button onClick={onNextWorld}>{t('level.end.next')}</Button>}
            <Button variant="secondary" onClick={onStay}>
              {t('level.end.stay')}
            </Button>
            <Button variant="secondary" onClick={onRestart}>
              {t('level.end.restart')}
            </Button>
            {canOpenLab && (
              <Button variant="secondary" onClick={onOpenLab}>
                {t('level.end.lab')}
              </Button>
            )}
            <Button variant="secondary" onClick={onMap}>
              {t('level.end.map')}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
