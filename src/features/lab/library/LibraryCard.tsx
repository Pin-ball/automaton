import { WorldsProgressPips } from '@src/features/lab/library/WorldsProgressPips.tsx'
import { PictureCanvas } from '@src/features/lab/PictureCanvas.tsx'
import type { LabLock, LabOrigin, WorldsProgress } from '@src/game/labLocks.ts'
import { worldNumber } from '@src/game/worlds.ts'
import { cn } from '@src/ui/cn.ts'
import { PixelIcon } from '@src/ui/PixelIcon.tsx'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

export type LibraryCardState = {
  lock: LabLock | null
  worldsProgress: WorldsProgress | null
  isNudged: boolean
  onChoose: () => void
  onNudgeEnd: () => void
}

type LibraryCardProps = LibraryCardState & {
  name: string
  origin: LabOrigin
  picture: ImageData | undefined
  pictureClassName: string
  isCurrent: boolean
  children: ReactNode
}

export function LibraryCard({
  name,
  origin,
  picture,
  pictureClassName,
  isCurrent,
  lock,
  worldsProgress,
  isNudged,
  onChoose,
  onNudgeEnd,
  children,
}: LibraryCardProps) {
  const { t } = useTranslation()

  function tag(): string | null {
    if (origin.kind === 'world') {
      return t('lab.library.worldTag', { number: worldNumber(origin.worldId) })
    }

    return origin.kind === 'challenge' ? t('lab.library.challengeTag') : null
  }

  function lockText(locked: LabLock): string {
    return locked.kind === 'world'
      ? t('lab.library.worldLock', { world: t(`worlds.${locked.worldId}.name`) })
      : t('lab.library.challengeLock', { challenge: t(`challenges.${locked.challengeId}.name`) })
  }

  const tagText = tag()

  return (
    <button
      type="button"
      aria-pressed={isCurrent}
      aria-disabled={lock !== null}
      className={cn(
        'pixel-corners-sm relative grid min-w-0 cursor-pointer content-start gap-1 p-1.5 pb-2.5 text-left',
        lock
          ? 'bg-panel-inset inset-ring-control cursor-not-allowed inset-ring-2'
          : 'bg-control hover:bg-control-hover shadow-button-secondary',
        isCurrent && 'inset-ring-yellow inset-ring-3',
        isNudged && 'animate-nudge',
      )}
      onClick={onChoose}
      onAnimationEnd={onNudgeEnd}
    >
      <span className="bg-panel-inset relative mb-0.5 aspect-square overflow-hidden">
        <PictureCanvas
          picture={picture}
          className={cn('absolute inset-0 size-full', pictureClassName, lock && 'opacity-50')}
        />
        {lock && (
          <>
            <span className="absolute inset-0 bg-[repeating-conic-gradient(color-mix(in_srgb,var(--color-panel-inset)_80%,transparent)_0_25%,transparent_0_50%)] bg-size-[4px_4px]" />
            <PixelIcon
              name="lock"
              className="text-foreground absolute top-1/4 left-1/2 size-6.5 -translate-x-1/2 drop-shadow-[0_2px_0_var(--color-shade)]"
            />
          </>
        )}
        {tagText && (
          <span
            className={cn(
              'bg-shade/85 absolute top-1 right-1 px-1.25 pt-0.5 pb-0.75 font-mono text-base leading-none',
              lock ? 'text-foreground-dim' : 'text-foreground inset-ring-border inset-ring-1',
            )}
          >
            {tagText}
          </span>
        )}
      </span>
      <strong
        className={cn(
          'truncate text-sm leading-tight font-semibold',
          lock ? 'text-foreground-dim' : isCurrent ? 'text-yellow' : 'text-foreground',
        )}
      >
        {name}
      </strong>
      {lock ? (
        <small className="text-foreground-dim font-mono text-base leading-none">
          {lockText(lock)}
        </small>
      ) : (
        children
      )}
      {worldsProgress && <WorldsProgressPips progress={worldsProgress} />}
    </button>
  )
}
