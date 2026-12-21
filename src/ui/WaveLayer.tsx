import { useIsMotionReduced } from '@src/hooks/useIsMotionReduced.ts'
import { cn } from '@src/ui/cn.ts'
import type { Wave, WaveMotion } from '@src/ui/waveMotion.ts'
import { createWaveMotion } from '@src/ui/waveMotion.ts'
import type { ReactNode } from 'react'
import { useEffectEvent, useLayoutEffect, useRef } from 'react'

type WaveLayerProps = {
  wave: Wave | null
  isShown: boolean
  isInitiallyShown?: boolean
  onSettled: (isShown: boolean) => void
  className?: string
  children: ReactNode
}

export function WaveLayer({
  wave,
  isShown,
  isInitiallyShown = false,
  onSettled,
  className,
  children,
}: WaveLayerProps) {
  const layerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const motion = useRef<WaveMotion | null>(null)
  const isMotionReduced = useIsMotionReduced()

  const notifySettled = useEffectEvent((isSettledShown: boolean) => onSettled(isSettledShown))

  const createMotion = useEffectEvent(() => {
    const layer = layerRef.current
    const content = contentRef.current
    const canvas = canvasRef.current
    if (!layer || !content || !canvas) return null

    return createWaveMotion({ layer, content, canvas }, isInitiallyShown)
  })

  const moveMotion = useEffectEvent((isTargetShown: boolean) => {
    motion.current?.moveTo(isTargetShown, wave, isMotionReduced, (isSettledShown) =>
      notifySettled(isSettledShown),
    )
  })

  useLayoutEffect(() => {
    const created = createMotion()
    motion.current = created

    return () => {
      created?.stop()
      motion.current = null
    }
  }, [])

  useLayoutEffect(() => moveMotion(isShown), [isShown])

  return (
    <div ref={layerRef} inert={!isShown} className={cn('relative isolate', className)}>
      <div ref={contentRef} className="size-full">
        {children}
      </div>
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 z-10 size-full"
        aria-hidden
      />
    </div>
  )
}
