import { MapMarker } from '@src/features/map/MapMarker.tsx'
import { CANVAS_SCALE, drawMap, drawShipAboveMap } from '@src/features/map/mapCanvas.ts'
import type { MapIntro, MapIntroStart } from '@src/features/map/mapIntro.ts'
import { isIntroOver, labelDelayMs } from '@src/features/map/mapIntro.ts'
import type { Spot } from '@src/features/map/mapLayout.ts'
import {
  cameraXOn,
  clampCameraX,
  MAP_PIXEL_PX,
  mapWidth,
  slotSpot,
  snapToPixel,
} from '@src/features/map/mapLayout.ts'
import type { Marker } from '@src/features/map/mapMarkers.ts'
import { mapMarkers } from '@src/features/map/mapMarkers.ts'
import type { MapScene } from '@src/features/map/mapScene.ts'
import { mapScene } from '@src/features/map/mapScene.ts'
import type { WorldStop } from '@src/features/map/mapStops.ts'
import { stopIndexOf } from '@src/features/map/mapStops.ts'
import type { ShipFlight } from '@src/features/map/shipFlight.ts'
import { flightFrame, loopFrame, riseFrame } from '@src/features/map/shipFlight.ts'
import type { Destination } from '@src/game/destination.ts'
import { LAB_UNLOCK_WORLD_ID } from '@src/game/progress.ts'
import type { WorldId } from '@src/game/worlds.ts'
import { useIsMotionReduced } from '@src/hooks/useIsMotionReduced.ts'
import { cn } from '@src/ui/cn.ts'
import { repeatEveryFrame } from '@src/ui/repeatEveryFrame.ts'
import type { ScreenPoint, ScreenSize } from '@src/ui/screen.ts'
import type { KeyboardEvent, WheelEvent } from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

type WorldMapProps = {
  stops: readonly WorldStop[]
  dockedIndex: number
  travelWorldId: WorldId | null
  initialDestination: Destination | null
  isLabUnlocked: boolean
  isCovered: boolean
  loopCount: number
  onInitialDestinationShown: (spotCenter: ScreenPoint) => void
  onWorldChosen: (worldId: WorldId) => void
  onWorldLanded: (worldId: WorldId, planetCenter: ScreenPoint) => void
  onLabChosen: (spotCenter: ScreenPoint) => void
}

type ShipTrip = {
  worldId: WorldId
  fromIndex: number
  toIndex: number
  startedAtMs: number
  hasLanded: boolean
  risingAtMs: number | null
}

type Camera = { x: number; targetX: number }

type Drag = { pointerId: number; startPointerX: number; startCameraX: number; hasMoved: boolean }

const CAMERA_EASING_SHARE = 0.16
const CAMERA_SNAP_PX = 0.5
const DRAG_THRESHOLD_PX = 6
const SCROLL_STEP_SHARE = 0.6
const EDGE_TOLERANCE_PX = 4
const WHEEL_LINE_PX = 16

const FOCUS_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
}

function fitCanvas(canvas: HTMLCanvasElement, viewport: ScreenSize) {
  const width = Math.ceil(viewport.width * CANVAS_SCALE)
  const height = Math.ceil(viewport.height * CANVAS_SCALE)
  if (canvas.width === width && canvas.height === height) return

  canvas.width = width
  canvas.height = height
  canvas.style.width = `${width * MAP_PIXEL_PX}px`
  canvas.style.height = `${height * MAP_PIXEL_PX}px`
}

function spotCenterOn(spot: Spot, cameraX: number): ScreenPoint {
  return { x: spot.x - snapToPixel(cameraX), y: spot.y }
}

function wheelDistance(event: WheelEvent<HTMLDivElement>, viewport: ScreenSize): number {
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
  if (event.deltaMode === 1) return delta * WHEEL_LINE_PX
  if (event.deltaMode === 2) return delta * viewport.width

  return delta
}

export function WorldMap({
  stops,
  dockedIndex,
  travelWorldId,
  initialDestination,
  isLabUnlocked,
  isCovered,
  loopCount,
  onInitialDestinationShown,
  onWorldChosen,
  onWorldLanded,
  onLabChosen,
}: WorldMapProps) {
  const { t } = useTranslation()
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const shipCanvasRef = useRef<HTMLCanvasElement>(null)
  const markerLayerRef = useRef<HTMLDivElement>(null)
  const camera = useRef<Camera | null>(null)
  const drag = useRef<Drag | null>(null)
  const shipTrip = useRef<ShipTrip | null>(null)
  const shipLoopStartedAtMs = useRef<number | null>(null)
  const wasDragged = useRef(false)
  const hasShownInitialDestination = useRef(false)
  const [viewport, setViewport] = useState<ScreenSize | null>(null)
  const [returnDestination] = useState(initialDestination)
  const [introStart, setIntroStart] = useState<MapIntroStart | null>(null)
  const intro = useRef<MapIntro | null>(null)
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const [focusedKey, setFocusedKey] = useState<string | null>(null)
  const [keyboardFocusedKey, setKeyboardFocusedKey] = useState<string | null>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const isMotionReduced = useIsMotionReduced()
  const isTravelling = travelWorldId !== null
  const activeKey = isTravelling ? null : (hoveredKey ?? focusedKey)
  const markers = viewport ? mapMarkers(stops, viewport, isLabUnlocked) : []
  const scene = viewport ? mapScene(stops, markers, viewport, activeKey, dockedIndex) : null
  const tabStopKey = keyboardFocusedKey ?? stops[dockedIndex]?.world.id ?? null
  const initialWorldIndex = stopIndexOf(
    stops,
    initialDestination === 'lab' ? LAB_UNLOCK_WORLD_ID : initialDestination,
  )
  const cameraStartIndex = initialWorldIndex < 0 ? dockedIndex : initialWorldIndex

  if (viewport && !introStart && returnDestination === null && !isMotionReduced) {
    setIntroStart({
      cameraX: cameraXOn(slotSpot(cameraStartIndex, viewport), viewport),
      viewportWidth: viewport.width,
    })
  }

  function setCameraTarget(target: number) {
    if (!viewport || !camera.current) return

    camera.current.targetX = clampCameraX(target, viewport)
    setCanScrollLeft(camera.current.targetX > EDGE_TOLERANCE_PX)
    setCanScrollRight(
      camera.current.targetX < mapWidth(viewport) - viewport.width - EDGE_TOLERANCE_PX,
    )
  }

  function scrollOneStep(direction: number) {
    if (viewport && camera.current) {
      setCameraTarget(camera.current.targetX + direction * viewport.width * SCROLL_STEP_SHARE)
    }
  }

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const observer = new ResizeObserver(() => {
      setViewport({ width: container.clientWidth, height: container.clientHeight })
    })
    observer.observe(container)

    return () => observer.disconnect()
  }, [])

  const placeCamera = useEffectEvent((size: ScreenSize) => {
    if (!camera.current) {
      const position = cameraXOn(slotSpot(cameraStartIndex, size), size)
      camera.current = { x: position, targetX: position }
    }

    camera.current.x = clampCameraX(camera.current.x, size)
    setCameraTarget(camera.current.targetX)
  })

  useEffect(() => {
    if (viewport) placeCamera(viewport)
  }, [viewport])

  const followShip = useEffectEvent((index: number) => {
    if (viewport) setCameraTarget(cameraXOn(slotSpot(index, viewport), viewport))
  })

  useEffect(() => {
    followShip(dockedIndex)
  }, [dockedIndex])

  function focusMarker(key: string) {
    markerLayerRef.current
      ?.querySelector<HTMLElement>(`[data-map-marker="${key}"]`)
      ?.focus({ preventScroll: true })
  }

  function tripStartMs(): number {
    return isMotionReduced ? Number.NEGATIVE_INFINITY : performance.now()
  }

  function startShipTrip(worldId: WorldId) {
    const toIndex = stopIndexOf(stops, worldId)
    if (toIndex < 0) return

    shipTrip.current = {
      worldId,
      fromIndex: dockedIndex,
      toIndex,
      startedAtMs: tripStartMs(),
      hasLanded: false,
      risingAtMs: null,
    }
  }

  function endShipTrip() {
    const previousTrip = shipTrip.current
    if (!previousTrip) return

    shipTrip.current = previousTrip.hasLanded
      ? { ...previousTrip, risingAtMs: tripStartMs() }
      : null
    focusMarker(previousTrip.worldId)
  }

  const focusReturnDestination = useEffectEvent(() => {
    if (returnDestination) focusMarker(returnDestination)
  })

  useEffect(() => {
    if (!isCovered) focusReturnDestination()
  }, [isCovered])

  const startShipLoop = useEffectEvent(() => {
    if (!isMotionReduced) shipLoopStartedAtMs.current = performance.now()
  })

  useEffect(() => {
    if (loopCount > 0) startShipLoop()
  }, [loopCount])

  const followTravel = useEffectEvent((worldId: WorldId | null) => {
    if (worldId === null) endShipTrip()
    else startShipTrip(worldId)
  })

  useEffect(() => {
    followTravel(travelWorldId)
  }, [travelWorldId])

  function advanceShipTrip(shownScene: MapScene, now: number, shownCamera: Camera) {
    const current = shipTrip.current
    if (!current) return { ship: shownScene.ship, isShipBehindPlanets: false }

    const planet = slotSpot(current.toIndex, shownScene.viewport)

    if (current.risingAtMs !== null) {
      const { ship, isRisen } = riseFrame({ planet, startedAtMs: current.risingAtMs }, now)
      if (isRisen) shipTrip.current = null

      return { ship, isShipBehindPlanets: !isRisen }
    }

    const flight: ShipFlight = {
      from: slotSpot(current.fromIndex, shownScene.viewport),
      to: planet,
      startedAtMs: current.startedAtMs,
    }
    const { ship, phase } = flightFrame(flight, now)

    if (phase === 'flying') setCameraTarget(cameraXOn(ship, shownScene.viewport))
    if (phase === 'landed' && !current.hasLanded) {
      current.hasLanded = true
      setCameraTarget(cameraXOn(planet, shownScene.viewport))
      onWorldLanded(current.worldId, spotCenterOn(planet, shownCamera.targetX))
    }

    return { ship, isShipBehindPlanets: phase !== 'flying' }
  }

  function advanceShipLoop(ship: ScreenPoint, now: number) {
    const startedAtMs = shipLoopStartedAtMs.current
    if (startedAtMs === null || shipTrip.current) return { ship, isShipUpsideDown: false }

    const loop = loopFrame({ dock: ship, startedAtMs }, now)
    if (loop.isLooped) shipLoopStartedAtMs.current = null

    return { ship: loop.ship, isShipUpsideDown: loop.isUpsideDown }
  }

  function showInitialDestination(shownMarkers: readonly Marker[], cameraX: number) {
    if (hasShownInitialDestination.current) return

    const marker = shownMarkers.find(({ key }) => key === initialDestination)
    if (!marker) return

    hasShownInitialDestination.current = true
    onInitialDestinationShown(spotCenterOn(marker.spot, cameraX))
  }

  function advanceIntro(now: number): MapIntro | null {
    if (introStart && !intro.current) intro.current = { ...introStart, startedAtMs: now }

    return intro.current && !isIntroOver(intro.current, now) ? intro.current : null
  }

  const drawFrame = useEffectEvent((now: number) => {
    const canvas = canvasRef.current
    const shipCanvas = shipCanvasRef.current
    const context = canvas?.getContext('2d')
    const shipContext = shipCanvas?.getContext('2d')
    const current = camera.current
    if (!scene || !canvas || !shipCanvas || !context || !shipContext || !current) return

    const shipTripFrame = advanceShipTrip(scene, now, current)
    const shipFrame = { ...shipTripFrame, ...advanceShipLoop(shipTripFrame.ship, now) }

    if (!drag.current) {
      const gap = current.targetX - current.x
      const isSettled = isMotionReduced || Math.abs(gap) < CAMERA_SNAP_PX
      current.x = isSettled ? current.targetX : current.x + gap * CAMERA_EASING_SHARE
    }

    if (markerLayerRef.current) {
      markerLayerRef.current.style.transform = `translateX(${-snapToPixel(current.x)}px)`
    }

    const frame = {
      cameraX: current.x,
      now,
      isMotionReduced,
      intro: advanceIntro(now),
      ...shipFrame,
    }

    fitCanvas(canvas, scene.viewport)
    fitCanvas(shipCanvas, scene.viewport)
    drawMap(context, scene, frame)
    drawShipAboveMap(shipContext, frame)
    showInitialDestination(markers, current.x)
  })

  useEffect(() => repeatEveryFrame(drawFrame), [])

  const endDrag = useEffectEvent((event: PointerEvent) => {
    if (drag.current?.pointerId !== event.pointerId) return

    wasDragged.current = drag.current.hasMoved
    drag.current = null
  })

  const onPointerMove = useEffectEvent((event: PointerEvent) => {
    const current = drag.current
    if (!current || current.pointerId !== event.pointerId || !camera.current || !viewport) return
    if (event.buttons === 0) {
      endDrag(event)
      return
    }

    const distance = event.clientX - current.startPointerX
    if (Math.abs(distance) > DRAG_THRESHOLD_PX) current.hasMoved = true
    if (!current.hasMoved) return

    camera.current.x = clampCameraX(current.startCameraX - distance, viewport)
    setCameraTarget(camera.current.x)
  })

  useEffect(() => {
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', endDrag)
    window.addEventListener('pointercancel', endDrag)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', endDrag)
      window.removeEventListener('pointercancel', endDrag)
    }
  }, [])

  function focusNeighbor(event: KeyboardEvent<HTMLDivElement>) {
    const step = FOCUS_STEPS[event.key]
    const focused = event.target
    if (!step || !(focused instanceof HTMLElement)) return

    const buttons = [
      ...(markerLayerRef.current?.querySelectorAll<HTMLElement>('[data-map-marker]') ?? []),
    ]
    const index = buttons.indexOf(focused)
    const next = buttons[Math.max(0, Math.min(buttons.length - 1, index + step))]
    if (!next || index < 0) return

    event.preventDefault()
    next.focus({ preventScroll: true })
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 cursor-grab touch-none overflow-clip select-none active:cursor-grabbing"
      onWheel={(event) => {
        if (viewport)
          setCameraTarget((camera.current?.targetX ?? 0) + wheelDistance(event, viewport))
      }}
      onPointerDown={(event) => {
        if (drag.current) return

        wasDragged.current = false
        if (event.button !== 0 || !camera.current) return

        drag.current = {
          pointerId: event.pointerId,
          startPointerX: event.clientX,
          startCameraX: camera.current.x,
          hasMoved: false,
        }
      }}
      onClickCapture={(event) => {
        if (!wasDragged.current || event.detail === 0) return

        wasDragged.current = false
        event.preventDefault()
        event.stopPropagation()
      }}
    >
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 [image-rendering:pixelated]"
        aria-hidden
      />
      <div
        ref={markerLayerRef}
        role="toolbar"
        aria-label={t('map.worlds')}
        className="absolute inset-y-0 left-0"
        onKeyDown={focusNeighbor}
      >
        {viewport &&
          markers.map((marker) => (
            <MapMarker
              key={marker.key}
              marker={marker}
              isActive={marker.key === activeKey}
              isTabStop={marker.key === tabStopKey}
              labelDelayMs={introStart && labelDelayMs(introStart, marker.spot.x)}
              onHoverChanged={(isHovered) =>
                setHoveredKey((key) => (isHovered ? marker.key : key === marker.key ? null : key))
              }
              onFocusChanged={(isFocused) =>
                setFocusedKey((key) => (isFocused ? marker.key : key === marker.key ? null : key))
              }
              onKeyboardFocused={() => {
                setKeyboardFocusedKey(marker.key)
                setCameraTarget(cameraXOn(marker.spot, viewport))
              }}
              onChosen={() => {
                if (marker.kind === 'world') onWorldChosen(marker.stop.world.id)
                else if (marker.kind === 'lab') {
                  onLabChosen(spotCenterOn(marker.spot, camera.current?.x ?? 0))
                }
              }}
            />
          ))}
      </div>
      <canvas
        ref={shipCanvasRef}
        className="pointer-events-none absolute top-0 left-0 [image-rendering:pixelated]"
        aria-hidden
      />
      {[
        { direction: -1, isShown: canScrollLeft, glyph: '◀', label: t('map.scrollLeft') },
        { direction: 1, isShown: canScrollRight, glyph: '▶', label: t('map.scrollRight') },
      ].map(({ direction, isShown, glyph, label }) => (
        <button
          key={direction}
          type="button"
          aria-label={label}
          aria-disabled={!isShown}
          className={cn(
            'text-cyan hover:text-foreground text-shadow-outline absolute top-1/2 z-10 -translate-y-1/2 cursor-pointer px-2.5 py-3.5 text-xl transition-opacity',
            direction < 0 ? 'left-2.5' : 'right-2.5',
            (!isShown || isTravelling) && 'pointer-events-none opacity-0',
          )}
          onClick={() => {
            if (isShown) scrollOneStep(direction)
          }}
        >
          {glyph}
        </button>
      ))}
    </div>
  )
}
