import type { AchievementId } from '@src/game/worlds.ts'
import { achievementIds, CROWD_CELLS } from '@src/game/worlds.ts'
import { cn } from '@src/ui/cn.ts'
import { Modal } from '@src/ui/Modal.tsx'
import { useTranslation } from 'react-i18next'

type AchievementsModalProps = {
  open: boolean
  earnedIds: readonly AchievementId[]
  onClose: () => void
}

export function AchievementsModal({ open, earnedIds, onClose }: AchievementsModalProps) {
  const { t } = useTranslation()

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('map.achievements')}
      aside={
        <span className="text-foreground-dim font-mono text-lg">
          {t('map.achievementCount', { earned: earnedIds.length, total: achievementIds.length })}
        </span>
      }
    >
      <ul className="grid grid-cols-2 gap-2">
        {achievementIds.map((id) => {
          const isEarned = earnedIds.includes(id)

          return (
            <li
              key={id}
              className={cn(
                'bg-panel-inset pixel-corners-sm flex flex-col px-3 py-2',
                !isEarned && 'opacity-60',
              )}
            >
              <b className={isEarned ? 'text-yellow' : 'text-foreground-dim'}>
                {t(`achievements.${id}.name`)}
              </b>
              <small className="text-foreground-dim">
                {t(`achievements.${id}.description`, { count: CROWD_CELLS })}
              </small>
            </li>
          )
        })}
      </ul>
    </Modal>
  )
}
