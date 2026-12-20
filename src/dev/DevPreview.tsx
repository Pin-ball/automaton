import { BenchResults } from '@src/dev/BenchResults.tsx'
import { milliseconds } from '@src/dev/bench.ts'
import { HEIGHT, Preview, WIDTH } from '@src/dev/preview.ts'
import { ruleNames } from '@src/rules/catalog.ts'
import { cn } from '@src/ui/cn.ts'
import type { ReactNode } from 'react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'

function Control({
  active = false,
  onClick,
  children,
}: {
  active?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'pixel-corners-sm focus-visible:inset-ring-yellow px-3 py-1.5 text-sm focus-visible:inset-ring-3 focus-visible:outline-none',
        active
          ? 'bg-yellow text-yellow-foreground focus-visible:inset-ring-yellow-foreground'
          : 'bg-control hover:bg-control-hover',
      )}
    >
      {children}
    </button>
  )
}

export function DevPreview() {
  const { t } = useTranslation()
  const [preview] = useState(() => new Preview())
  const hostRef = useRef<HTMLDivElement>(null)
  const snapshot = useSyncExternalStore(preview.subscribe, preview.getSnapshot)
  const drawing = useRef(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    preview.attach(host)
    return () => preview.detach()
  }, [preview])

  const status = [
    `${WIDTH}×${HEIGHT}`,
    t('dev.generation', { value: snapshot.generation }),
    t('dev.population', { value: snapshot.population ?? '—' }),
    t('dev.mass', { value: snapshot.mass?.toFixed(1) ?? '—' }),
    t('dev.stepTime', { value: milliseconds(snapshot.stepTime) }),
  ]

  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-4 p-6">
      <header className="flex w-full max-w-5xl items-baseline justify-between">
        <h1 className="font-medium">{t('dev.title')}</h1>
        <p className="text-foreground-dim font-mono text-lg">{status.join(' · ')}</p>
      </header>

      {snapshot.error ? (
        <p className="text-coral">{snapshot.error}</p>
      ) : (
        <div
          ref={hostRef}
          className="w-full max-w-5xl cursor-crosshair [&>canvas]:block [&>canvas]:size-full"
          style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
          onPointerDown={(event) => {
            drawing.current = true
            event.currentTarget.setPointerCapture(event.pointerId)
            preview.paintAt(event.clientX, event.clientY)
          }}
          onPointerMove={(event) => {
            preview.pointAt(event.clientX, event.clientY)
            if (drawing.current) preview.paintAt(event.clientX, event.clientY)
          }}
          onPointerLeave={() => preview.leave()}
          onLostPointerCapture={() => {
            drawing.current = false
          }}
        />
      )}

      <footer className="flex w-full max-w-5xl flex-wrap items-center gap-2">
        {ruleNames.map((name) => (
          <Control
            key={name}
            active={snapshot.ruleName === name}
            onClick={() => preview.selectRule(name)}
          >
            {t(`rules.${name}`)}
          </Control>
        ))}
        <span className="bg-border mx-2 h-6 w-px" />
        <Control onClick={() => preview.togglePlay()}>
          {snapshot.playing ? t('dev.pause') : t('dev.play')}
        </Control>
        <Control onClick={() => preview.stepOnce()}>{t('dev.step')}</Control>
        <Control onClick={() => preview.restart()}>{t('dev.restart')}</Control>
        <Control onClick={() => preview.clear()}>{t('dev.clear')}</Control>
        <Control active={snapshot.benching} onClick={() => preview.runBench()}>
          {snapshot.benching ? t('dev.benching') : t('dev.bench')}
        </Control>
        <label className="text-foreground-dim ml-auto flex items-center gap-2 font-mono text-lg">
          {t('dev.stepsPerSecond', { value: snapshot.stepsPerSecond })}
          <input
            type="range"
            min={1}
            max={60}
            value={snapshot.stepsPerSecond}
            onChange={(event) => preview.setStepsPerSecond(Number(event.target.value))}
          />
        </label>
      </footer>

      {(snapshot.benching || snapshot.bench.length > 0) && (
        <BenchResults results={snapshot.bench} />
      )}
    </main>
  )
}
