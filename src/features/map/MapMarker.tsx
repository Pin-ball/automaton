import type { Marker } from '@src/features/map/mapMarkers.ts'
import { isMarkerUnlocked } from '@src/features/map/mapMarkers.ts'
import { LAB_UNLOCK_WORLD_ID } from '@src/game/progress.ts'
import { formatClock } from '@src/ui/clock.ts'
import { cn } from '@src/ui/cn.ts'
import { Panel } from '@src/ui/Panel.tsx'
import { Stars } from '@src/ui/Stars.tsx'
import type { TFunction } from 'i18next'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'

type MapMarkerProps = {
  marker: Marker
  isActive: boolean
  isTabStop: boolean
  labelDelayMs: number | null
  onHoverChanged: (isHovered: boolean) => void
  onFocusChanged: (isFocused: boolean) => void
  onKeyboardFocused: () => void
  onChosen: () => void
}

type MarkerTexts = {
  kindLabel: string | null
  form: string
  name: string
  line: string
  note: string | null
}

const LABEL_GAP_PX = 12
const TOOLTIP_GAP_PX = 24
const TOOLTIP_OFFSET_Y_PX = -10
const GLYPH_SIZE_SHARE = 0.6

function markerTexts(marker: Marker, t: TFunction): MarkerTexts {
  switch (marker.kind) {
    case 'world': {
      const { world, openingWorld, isUnlocked, bestSeconds } = marker.stop
      if (!isUnlocked) {
        return {
          kindLabel: null,
          form: t('map.locked.caption'),
          name: t('map.locked.name'),
          line: openingWorld
            ? t('map.locked.line', { world: t(`worlds.${openingWorld.id}.name`) })
            : t('map.locked.closedLine'),
          note: null,
        }
      }

      return {
        kindLabel: null,
        form: t(`worlds.${world.id}.form`),
        name: t(`worlds.${world.id}.name`),
        line: t(`worlds.${world.id}.line`),
        note:
          bestSeconds === null
            ? t('map.notCleared')
            : t('map.bestTime', { time: formatClock(bestSeconds) }),
      }
    }
    case 'comingSoon':
      return {
        kindLabel: null,
        form: t('map.comingSoon.caption'),
        name: t('map.comingSoon.name'),
        line: t('map.comingSoon.line'),
        note: null,
      }
    case 'challenge': {
      const { challenge, worldStop } = marker
      if (!worldStop.isCleared) {
        return {
          kindLabel: t('map.challenge.label'),
          form: t('map.challenge.caption'),
          name: t('map.challenge.hidden.name'),
          line: t('map.challenge.hidden.line', { world: t(`worlds.${worldStop.world.id}.name`) }),
          note: null,
        }
      }

      return {
        kindLabel: t('map.challenge.label'),
        form: t('map.challenge.caption'),
        name: t(`challenges.${challenge.id}.name`),
        line: t(`challenges.${challenge.id}.line`),
        note: t('map.challenge.comingSoon'),
      }
    }
    case 'lab':
      return {
        kindLabel: t('map.lab.label'),
        form: t('map.lab.caption'),
        name: t('map.lab.name'),
        line: marker.isUnlocked
          ? t('map.lab.line')
          : t('map.lab.locked', { world: t(`worlds.${LAB_UNLOCK_WORLD_ID}.name`) }),
        note: null,
      }
  }
}

export function MapMarker({
  marker,
  isActive,
  isTabStop,
  labelDelayMs,
  onHoverChanged,
  onFocusChanged,
  onKeyboardFocused,
  onChosen,
}: MapMarkerProps) {
  const { t } = useTranslation()
  const tooltipId = useId()
  const { spot } = marker
  const texts = markerTexts(marker, t)
  const isUnlocked = isMarkerUnlocked(marker)
  const isSatellite = marker.kind === 'challenge' || marker.kind === 'lab'
  const stars = marker.kind === 'world' && isUnlocked ? marker.stop.stars : null
  const labelRevealClassName = labelDelayMs !== null && 'motion-safe:animate-fade-in'
  const labelRevealStyle =
    labelDelayMs !== null ? { animationDelay: `${labelDelayMs}ms` } : undefined

  return (
    <div className="absolute" style={{ left: spot.x, top: spot.y - spot.radius }}>
      <button
        type="button"
        data-map-marker={marker.key}
        tabIndex={isTabStop ? 0 : -1}
        aria-disabled={!isUnlocked}
        aria-describedby={tooltipId}
        className={cn(
          'absolute flex -translate-x-1/2 flex-col items-center whitespace-nowrap focus-visible:outline-none',
          isUnlocked ? 'cursor-pointer' : 'cursor-default',
        )}
        style={{ gap: LABEL_GAP_PX }}
        onPointerEnter={() => onHoverChanged(true)}
        onPointerLeave={() => onHoverChanged(false)}
        onFocus={(event) => {
          onFocusChanged(true)
          if (event.currentTarget.matches(':focus-visible')) onKeyboardFocused()
        }}
        onBlur={() => onFocusChanged(false)}
        onClick={() => {
          if (isUnlocked) onChosen()
        }}
      >
        <span
          className="grid place-items-center"
          style={{ width: 2 * spot.radius, height: 2 * spot.radius }}
        >
          {!isUnlocked && !isSatellite && (
            <span
              className={cn('text-border font-bold', labelRevealClassName)}
              style={{ fontSize: spot.radius * GLYPH_SIZE_SHARE, ...labelRevealStyle }}
              aria-hidden
            >
              ?
            </span>
          )}
        </span>
        <span
          className={cn(
            'text-shadow-outline flex flex-col items-center gap-0.5',
            labelRevealClassName,
          )}
          style={labelRevealStyle}
        >
          {texts.kindLabel && (
            <small className="text-foreground-dim tracking-caps text-xs font-semibold uppercase">
              {texts.kindLabel}
            </small>
          )}
          <b
            className={cn(
              isSatellite ? 'text-sm' : 'text-base',
              isUnlocked ? (isActive ? 'text-yellow' : 'text-foreground') : 'text-foreground-dim',
            )}
          >
            {texts.name}
          </b>
          {stars !== null && (
            <Stars
              count={stars}
              size={12}
              label={t('level.starsLabel', { count: stars })}
              className="mt-1"
            />
          )}
        </span>
      </button>
      <Panel
        id={tooltipId}
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-10 flex w-64 flex-col gap-1 px-3.5 py-3',
          !isActive && 'hidden',
        )}
        style={{ left: spot.radius + TOOLTIP_GAP_PX, top: TOOLTIP_OFFSET_Y_PX }}
      >
        <small className="text-cyan tracking-caps text-xs font-semibold uppercase">
          {texts.form}
        </small>
        <b className="text-yellow text-lg leading-tight">{texts.name}</b>
        <span>{texts.line}</span>
        {texts.note && (
          <em className="text-foreground-dim font-mono text-lg not-italic">{texts.note}</em>
        )}
      </Panel>
    </div>
  )
}
