import { PictureCanvas } from '@src/features/lab/PictureCanvas.tsx'
import type { LabRule } from '@src/game/labRules.ts'
import { worldNumber } from '@src/game/worlds.ts'
import { cn } from '@src/ui/cn.ts'
import { PixelIcon } from '@src/ui/PixelIcon.tsx'
import { useTranslation } from 'react-i18next'

type RuleBannerProps = {
  labRule: LabRule
  picture: ImageData | undefined
  isModified: boolean
  isLibraryOpen: boolean
  onLibraryToggle: () => void
}

export function RuleBanner({
  labRule,
  picture,
  isModified,
  isLibraryOpen,
  onLibraryToggle,
}: RuleBannerProps) {
  const { t } = useTranslation()
  const { origin } = labRule

  function originText(): string {
    if (origin.kind === 'classic') return t('lab.rule.origin.classic')
    if (origin.kind === 'challenge') {
      return t('lab.rule.origin.challenge', { name: t(`challenges.${origin.challengeId}.name`) })
    }

    return t('lab.rule.origin.world', {
      number: worldNumber(origin.worldId),
      name: t(`worlds.${origin.worldId}.name`),
    })
  }

  return (
    <button
      type="button"
      aria-expanded={isLibraryOpen}
      className={cn(
        'group pixel-corners-sm bg-panel-inset relative block h-24 w-full cursor-pointer overflow-hidden text-left',
        isLibraryOpen
          ? 'inset-ring-yellow inset-ring-3'
          : 'inset-ring-control hover:inset-ring-yellow inset-ring-2',
      )}
      onClick={onLibraryToggle}
    >
      <PictureCanvas picture={picture} className="absolute inset-0 size-full object-cover" />
      <span className="pixel-corners-sm bg-shade/85 text-foreground-muted absolute top-2 left-2 px-1.75 pt-0.5 pb-1 font-mono text-lg leading-none">
        {originText()}
      </span>
      <span
        aria-live="polite"
        className="bg-shade/85 absolute inset-x-0 bottom-0 flex items-baseline gap-2 px-2.5 pt-1.5 pb-2"
      >
        <strong className="text-foreground text-lg font-bold">
          {t(`lab.rules.${labRule.id}`)}
        </strong>
        {isModified && <em className="text-yellow text-sm not-italic">{t('lab.rule.modified')}</em>}
        <PixelIcon
          name="grid"
          className={cn(
            'group-hover:text-yellow ml-auto size-3.5 self-center',
            isLibraryOpen ? 'text-yellow' : 'text-foreground-dim',
          )}
        />
      </span>
    </button>
  )
}
