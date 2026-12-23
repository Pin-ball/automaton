import type { PaintKind, RegionState } from '@src/engine/index.ts'
import type { BoardController } from '@src/runtime/boardController.ts'
import { useRuntime } from '@src/runtime/react/runtimeContext.ts'
import type { Simulation } from '@src/runtime/simulation.ts'
import type { Brush, Cell } from '@src/runtime/stroke.ts'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

type BoardProps = {
  simulation: Simulation | null
  brush: Brush
  stamp?: RegionState | null
  showNeighborCounts?: boolean
  showBrushOutline?: boolean
  showTrails?: boolean
  onHoveredCellChange?: (cell: Cell | null) => void
  onPaint?: (cells: readonly Cell[], kind: PaintKind) => void
  className?: string
}

export function Board({
  simulation,
  brush,
  stamp = null,
  showNeighborCounts = false,
  showBrushOutline = false,
  showTrails = true,
  onHoveredCellChange,
  onPaint,
  className,
}: BoardProps) {
  const { runtime, palette, isContextLost } = useRuntime()
  const elementRef = useRef<HTMLDivElement>(null)
  const [controller, setController] = useState<BoardController | null>(null)
  const canPaint = !isContextLost
  const options = palette
    ? {
        brush,
        stamp,
        palette,
        showNeighborCounts,
        showBrushOutline,
        showTrails,
        onHoveredCellChange,
        onPaint,
      }
    : null
  const currentOptions = useEffectEvent(() => options)

  useEffect(() => {
    const element = elementRef.current
    const initialOptions = currentOptions()
    if (!runtime || !simulation || !element || !initialOptions) return

    const added = runtime.addBoard(element, simulation, initialOptions)
    setController(added)

    return () => {
      runtime.removeBoard(added)
      setController(null)
    }
  }, [runtime, simulation])

  useEffect(() => {
    if (options) controller?.setOptions(options)
  }, [controller, options])

  return (
    <div
      ref={elementRef}
      className={['cursor-crosshair touch-none', className].filter(Boolean).join(' ')}
      onPointerDown={(event) => {
        if (event.button !== 0 || !event.isPrimary) return

        event.currentTarget.setPointerCapture(event.pointerId)
        if (canPaint) controller?.startStroke(event.pointerId, event.clientX, event.clientY)
      }}
      onPointerMove={(event) => {
        if (canPaint) {
          controller?.movePointer(
            event.pointerId,
            event.clientX,
            event.clientY,
            event.buttons !== 0,
          )
        }
      }}
      onPointerUp={(event) => controller?.endStroke(event.pointerId)}
      onLostPointerCapture={(event) => controller?.endStroke(event.pointerId)}
      onPointerLeave={() => controller?.clearHoveredCell()}
    />
  )
}
