import { cn } from '@src/ui/cn.ts'
import { useEffect, useRef } from 'react'

type PictureCanvasProps = { picture: ImageData | undefined; className?: string }

function paint(canvas: HTMLCanvasElement, picture: ImageData) {
  canvas.width = picture.width
  canvas.height = picture.height
  canvas.getContext('2d')?.putImageData(picture, 0, 0)
}

export function PictureCanvas({ picture, className }: PictureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (canvasRef.current && picture) paint(canvasRef.current, picture)
  }, [picture])

  return (
    <canvas
      ref={canvasRef}
      hidden={!picture}
      className={cn('[image-rendering:pixelated]', className)}
    />
  )
}
