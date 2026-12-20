import { WORLD_PALETTE } from '@src/ui/worldPalette.ts'
import { useEffect, useRef } from 'react'

type NeighborhoodGridProps = {
  side: number
  neighborhood: Float32Array | null
}

const SIZE_PX = 132

export function NeighborhoodGrid({ side, neighborhood }: NeighborhoodGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d')
    if (!context) return

    const cellPx = Math.floor(SIZE_PX / side)
    const gap = cellPx > 6 ? 1 : 0
    const squarePx = cellPx - 2 * gap
    context.clearRect(0, 0, SIZE_PX, SIZE_PX)

    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        const left = x * cellPx + gap
        const top = y * cellPx + gap
        context.globalAlpha = 1
        context.fillStyle = WORLD_PALETTE.dead
        context.fillRect(left, top, squarePx, squarePx)
        context.globalAlpha = neighborhood?.[y * side + x] ?? 0
        context.fillStyle = WORLD_PALETTE.alive
        context.fillRect(left, top, squarePx, squarePx)
      }
    }

    const center = Math.floor(side / 2) * cellPx
    context.globalAlpha = 1
    context.strokeStyle = WORLD_PALETTE.highlight
    context.lineWidth = 2
    context.strokeRect(center + 1, center + 1, cellPx - 2, cellPx - 2)
  }, [side, neighborhood])

  return (
    <canvas
      ref={canvasRef}
      width={SIZE_PX}
      height={SIZE_PX}
      className="shrink-0 [image-rendering:pixelated]"
      aria-hidden
    />
  )
}
