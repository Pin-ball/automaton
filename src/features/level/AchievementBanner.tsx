import { AchievementIcon } from '@src/features/achievements/AchievementIcon.tsx'
import type { AchievementId } from '@src/game/worlds.ts'
import { useTranslation } from 'react-i18next'

type AchievementBannerProps = { achievements: readonly AchievementId[] }

export function AchievementBanner({ achievements }: AchievementBannerProps) {
  const { t } = useTranslation()

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-4 grid justify-items-center"
      aria-live="polite"
    >
      {achievements.map((id) => (
        <p
          key={id}
          className="animate-announce pixel-corners-md bg-panel shadow-panel-highlighted flex items-center gap-3 px-5 py-2.5 [grid-area:1/1]"
        >
          <AchievementIcon id={id} isEarned />
          <span className="text-foreground-muted tracking-caps text-xs font-bold uppercase">
            {t('level.achievementUnlocked')}
          </span>
          <b className="text-yellow">{t(`achievements.${id}.name`)}</b>
        </p>
      ))}
    </div>
  )
}
