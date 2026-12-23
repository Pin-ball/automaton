import type { WorldStop } from '@src/features/map/mapStops.ts'
import type { WorldId } from '@src/game/worlds.ts'
import { useIsMotionReduced } from '@src/hooks/useIsMotionReduced.ts'
import { LumaAvatar } from '@src/ui/LumaAvatar.tsx'
import { Panel } from '@src/ui/Panel.tsx'
import { TypedText } from '@src/ui/TypedText.tsx'
import type { TFunction } from 'i18next'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

type MapGreetingProps = {
  stops: readonly WorldStop[]
  travelWorldId: WorldId | null
  loopCount: number
}

const LOOP_LINES = ['map.greeting.loop1', 'map.greeting.loop2', 'map.greeting.loop3'] as const

function greeting(
  stops: readonly WorldStop[],
  travelWorldId: WorldId | null,
  loopCount: number,
  t: TFunction,
): string {
  if (travelWorldId) {
    return t('map.greeting.travel', {
      world: t(`worlds.${travelWorldId}.name`),
      line: t(`worlds.${travelWorldId}.line`),
    })
  }

  const loopLine = loopCount > 0 ? LOOP_LINES[(loopCount - 1) % LOOP_LINES.length] : undefined
  if (loopLine) return t(loopLine)

  if (stops.every((stop) => stop.isCleared)) return t('map.greeting.allCleared')

  const next = stops.find((stop) => stop.isUnlocked && !stop.isCleared)
  if (!next) return t('map.greeting.pickWorld')

  const world = t(`worlds.${next.world.id}.name`)
  if (stops.every((stop) => !stop.isCleared)) return t('map.greeting.welcome', { world })

  return t('map.greeting.welcomeBack', { world, line: t(`worlds.${next.world.id}.line`) })
}

export function MapGreeting({ stops, travelWorldId, loopCount }: MapGreetingProps) {
  const { t } = useTranslation()
  const [fullyTypedText, setTypedText] = useState<string | null>(null)
  const isMotionReduced = useIsMotionReduced()
  const text = greeting(stops, travelWorldId, loopCount, t)

  return (
    <Panel className="shadow-panel-highlighted absolute bottom-5 left-5 z-20 flex w-[min(440px,calc(100vw-40px))] items-start gap-4 px-4.5 py-4">
      <LumaAvatar
        isHappy={loopCount > 0 && travelWorldId === null}
        isBlinking
        className="size-16 shrink-0"
      />
      <div className="flex flex-col gap-2">
        <b className="pixel-corners-sm bg-cyan text-shade tracking-caps self-start px-2.5 py-0.5 text-xs uppercase">
          {t('coach.name')}
        </b>
        <p className="font-mono text-lg leading-tight">
          <span className="sr-only">{text}</span>
          <TypedText
            key={text}
            text={text}
            isTyped={fullyTypedText === text || isMotionReduced}
            isSuspended={false}
            onTyped={() => setTypedText(text)}
          />
        </p>
      </div>
    </Panel>
  )
}
