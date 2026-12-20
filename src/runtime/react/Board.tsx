import type { Palette } from '@src/engine/index.ts'
import type { BoardController } from '@src/runtime/boardController.ts'
import { useRuntime } from '@src/runtime/react/runtimeContext.ts'
import type { Simulation } from '@src/runtime/simulation.ts'
import type { Brush, Cell } from '@src/runtime/stroke.ts'
import type { CSSProperties } from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

type BoardProps = {
  simulation: Simulation | null
  brush: Brush
  palette?: Palette
  showNeighborCounts?: boolean
  onHoveredCellChange?: (cell: Cell | null) => void
  className?: string
  style?: CSSProperties
}

export function Board({
  simulation,
  brush,
  palette,
  showNeighborCounts = false,
  onHoveredCellChange,
  className,
  style,
}: BoardProps) {
  const { runtime, palette: defaultPalette } = useRuntime()
  const elementRef = useRef<HTMLDivElement>(null)
  const [controller, setController] = useState<BoardController | null>(null)
  const boardPalette = palette ?? defaultPalette
  const options = boardPalette
    ? { brush, palette: boardPalette, showNeighborCounts, onHoveredCellChange }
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
      style={style}
      onPointerDown={(event) => {
        if (event.button !== 0 || !event.isPrimary) return

        event.currentTarget.setPointerCapture(event.pointerId)
        controller?.startStroke(event.pointerId, event.clientX, event.clientY)
      }}
      onPointerMove={(event) =>
        controller?.movePointer(event.pointerId, event.clientX, event.clientY, event.buttons !== 0)
      }
      onPointerUp={(event) => controller?.endStroke(event.pointerId)}
      onLostPointerCapture={(event) => controller?.endStroke(event.pointerId)}
      onPointerLeave={() => controller?.clearHoveredCell()}
    />
  )
}
