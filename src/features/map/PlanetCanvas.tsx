import { MAP_PIXEL_PX } from '@src/features/map/mapLayout.ts'
import type { SpriteAt } from '@src/features/map/spritePainters.ts'
import { spriteSide, spriteTime } from '@src/features/map/spritePainters.ts'
import { useIsMotionReduced } from '@src/hooks/useIsMotionReduced.ts'
import { repeatEveryFrame } from '@src/ui/repeatEveryFrame.ts'
import { useEffect, useEffectEvent, useRef } from 'react'

type PlanetCanvasProps = { spriteAt: SpriteAt; radius: number }

export function PlanetCanvas({ spriteAt, radius }: PlanetCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isMotionReduced = useIsMotionReduced()
  const side = spriteSide(radius)

  const drawFrame = useEffectEvent((now: number) => {
    const context = canvasRef.current?.getContext('2d')
    if (!context) return

    context.clearRect(0, 0, side, side)
    context.drawImage(spriteAt(spriteTime(now, isMotionReduced)), 0, 0)
  })

  useEffect(() => repeatEveryFrame(drawFrame), [])

  return (
    <canvas
      ref={canvasRef}
      width={side}
      height={side}
      className="[image-rendering:pixelated]"
      style={{ width: side * MAP_PIXEL_PX, height: side * MAP_PIXEL_PX }}
      aria-hidden
    />
  )
}
