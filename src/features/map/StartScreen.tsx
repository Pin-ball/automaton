import { worldPlanetSpriteAt } from '@src/features/map/mapSprites.ts'
import type { WorldStop } from '@src/features/map/mapStops.ts'
import { PlanetCanvas } from '@src/features/map/PlanetCanvas.tsx'
import { useIsScreenTooSmall } from '@src/layout/useIsScreenTooSmall.ts'
import { animationsFinished } from '@src/ui/animationsFinished.ts'
import { Button } from '@src/ui/Button.tsx'
import { formatClock } from '@src/ui/clock.ts'
import { cn } from '@src/ui/cn.ts'
import { Kbd } from '@src/ui/Kbd.tsx'
import { hasModifier } from '@src/ui/keyboard.ts'
import { Stars } from '@src/ui/Stars.tsx'
import { useEffect, useEffectEvent, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

type StartScreenProps = {
  stop: WorldStop
  worldIndex: number
  worldCount: number
  isClosing: boolean
  onStarted: () => void
  onBack: () => void
}

const PLANET_RADIUS_PX = 64

export function StartScreen({
  stop,
  worldIndex,
  worldCount,
  isClosing,
  onStarted,
  onBack,
}: StartScreenProps) {
  const { t } = useTranslation()
  const titleId = useId()
  const planetRef = useRef<HTMLDivElement>(null)
  const [isStarting, setIsStarting] = useState(false)
  const { world } = stop
  const isScreenTooSmall = useIsScreenTooSmall()
  const canAct = !isStarting && !isClosing && !isScreenTooSmall
  const leaveAnimation = isStarting && 'motion-safe:animate-leave'

  function start() {
    if (canAct) setIsStarting(true)
  }

  const notifyStarted = useEffectEvent(onStarted)

  useEffect(() => {
    if (!isStarting) return

    let isMounted = true

    void animationsFinished(planetRef.current).then(() => {
      if (isMounted) notifyStarted()
    })

    return () => {
      isMounted = false
    }
  }, [isStarting])

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || hasModifier(event) || !canAct) return

    if (event.key === 'Enter') {
      event.preventDefault()
      start()
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      onBack()
    }
  })

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown)

    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <section
      role="dialog"
      aria-modal
      aria-labelledby={titleId}
      className="bg-page flex size-full flex-col items-center justify-center gap-6 p-6 text-center"
    >
      <div ref={planetRef} className={cn('[--leave-order:6]', leaveAnimation)}>
        <PlanetCanvas
          spriteAt={worldPlanetSpriteAt(world.id, worldIndex, PLANET_RADIUS_PX)}
          radius={PLANET_RADIUS_PX}
        />
      </div>
      <div className="flex flex-col items-center gap-2">
        <small
          className={cn(
            'text-cyan tracking-caps text-xs font-semibold uppercase [--leave-order:0]',
            leaveAnimation,
          )}
        >
          {t('map.start.tag', {
            index: worldIndex + 1,
            count: worldCount,
            form: t(`worlds.${world.id}.form`),
          })}
        </small>
        <h1
          id={titleId}
          className={cn(
            'text-yellow text-shadow-title text-xl font-bold [--leave-order:1]',
            leaveAnimation,
          )}
        >
          {t(`worlds.${world.id}.name`)}
        </h1>
        <p className={cn('text-foreground-muted [--leave-order:2]', leaveAnimation)}>
          {t(`worlds.${world.id}.line`)}
        </p>
      </div>
      <dl
        className={cn(
          'bg-panel-inset pixel-corners-sm grid grid-cols-3 gap-8 px-6 py-3 [--leave-order:3]',
          leaveAnimation,
        )}
      >
        {[
          { term: t('map.start.tasks'), detail: world.tasks.length },
          { term: t('map.start.reference'), detail: formatClock(world.referenceSeconds) },
          {
            term: t('map.start.best'),
            detail:
              stop.bestSeconds === null ? (
                t('map.start.noBest')
              ) : (
                <span className="flex items-center gap-2">
                  {formatClock(stop.bestSeconds)}
                  <Stars
                    count={stop.stars}
                    size={10}
                    label={t('level.starsLabel', { count: stop.stars })}
                  />
                </span>
              ),
          },
        ].map(({ term, detail }) => (
          <div key={term} className="flex flex-col items-center gap-1">
            <dt className="text-foreground-dim tracking-caps text-xs uppercase">{term}</dt>
            <dd className="font-mono text-xl">{detail}</dd>
          </div>
        ))}
      </dl>
      <Button
        size="lg"
        autoFocus
        className={cn('[--leave-order:4]', isStarting && 'motion-safe:animate-press-leave')}
        onClick={start}
      >
        {t('map.start.button')}
      </Button>
      <p
        className={cn(
          'text-foreground-dim flex items-center gap-2 text-sm [--leave-order:5]',
          leaveAnimation,
        )}
      >
        <Kbd>{t('keys.enter')}</Kbd>
        {t('map.start.startHint')}
        <span aria-hidden>·</span>
        <Kbd>{t('keys.escape')}</Kbd>
        {t('map.start.backHint')}
      </p>
    </section>
  )
}
