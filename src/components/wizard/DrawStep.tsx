import { useCallback, useState, useRef, useEffect } from 'react'
import Map, { useMap } from 'react-map-gl/mapbox'
import MapboxDraw from '@mapbox/mapbox-gl-draw'
import { useEstimator } from '../../context/EstimatorContext'
import { DrawControl } from '../map/DrawControl'
import { MeasurementOverlay } from '../map/MeasurementOverlay'
import { Button } from '../ui/Button'
import { calcMeasurements, calcLiveEdges } from '../../lib/measurements'
import type { LiveEdge } from '../../lib/measurements'
import type { Feature, Polygon } from 'geojson'

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string

/**
 * Tracks click positions to build live measurement edges independently
 * of mapbox-gl-draw (which doesn't expose in-progress vertices via getAll()).
 */
function LiveMeasurementTracker({
  isDrawing,
  resetKey,
  onEdgesChange,
  onVertexCountChange,
}: {
  isDrawing: boolean
  resetKey: number
  onEdgesChange: (edges: LiveEdge[]) => void
  onVertexCountChange: (count: number) => void
}) {
  const { current: mapInstance } = useMap()
  const verticesRef = useRef<[number, number][]>([])
  const cursorRef = useRef<[number, number] | null>(null)
  const isDrawingRef = useRef(isDrawing)
  isDrawingRef.current = isDrawing
  const onEdgesChangeRef = useRef(onEdgesChange)
  onEdgesChangeRef.current = onEdgesChange
  const onVertexCountChangeRef = useRef(onVertexCountChange)
  onVertexCountChangeRef.current = onVertexCountChange

  useEffect(() => {
    if (!mapInstance) return
    const map = mapInstance.getMap()

    // Track where the pointer went down so we can distinguish
    // a tap/click (place vertex) from a drag/pan (ignore).
    let downPoint: { x: number; y: number } | null = null
    const DRAG_THRESHOLD = 5 // pixels

    function isDrag(endPoint: { x: number; y: number }) {
      if (!downPoint) return true
      const dx = endPoint.x - downPoint.x
      const dy = endPoint.y - downPoint.y
      return Math.sqrt(dx * dx + dy * dy) > DRAG_THRESHOLD
    }

    function recompute() {
      if (!isDrawingRef.current) return
      const verts = verticesRef.current
      onVertexCountChangeRef.current(verts.length)
      if (verts.length < 1) return

      const edges = calcLiveEdges(verts, cursorRef.current)
      onEdgesChangeRef.current(edges)
    }

    function onMouseDown(e: mapboxgl.MapMouseEvent) {
      downPoint = e.point
    }

    function onMouseMove(e: mapboxgl.MapMouseEvent) {
      cursorRef.current = [e.lngLat.lng, e.lngLat.lat]
      recompute()
    }

    function onClick(e: mapboxgl.MapMouseEvent) {
      if (!isDrawingRef.current) return
      if (isDrag(e.point)) return
      const coord: [number, number] = [e.lngLat.lng, e.lngLat.lat]
      verticesRef.current = [...verticesRef.current, coord]
      cursorRef.current = coord
      recompute()
    }

    function onTouchStart(e: mapboxgl.MapTouchEvent) {
      downPoint = e.point
    }

    function onTouchEnd(e: mapboxgl.MapTouchEvent) {
      if (!isDrawingRef.current || !e.lngLat) return
      if (isDrag(e.point)) return
      const coord: [number, number] = [e.lngLat.lng, e.lngLat.lat]
      verticesRef.current = [...verticesRef.current, coord]
      cursorRef.current = coord
      recompute()
    }

    map.on('mousedown', onMouseDown)
    map.on('mousemove', onMouseMove)
    map.on('click', onClick)
    map.on('touchstart', onTouchStart)
    map.on('touchend', onTouchEnd)

    return () => {
      map.off('mousedown', onMouseDown)
      map.off('mousemove', onMouseMove)
      map.off('click', onClick)
      map.off('touchstart', onTouchStart)
      map.off('touchend', onTouchEnd)
    }
  }, [mapInstance])

  // Reset tracked vertices when drawing completes or user clears
  useEffect(() => {
    verticesRef.current = []
    cursorRef.current = null
    onVertexCountChangeRef.current(0)
  }, [isDrawing, resetKey])

  return null
}

export function DrawStep() {
  const { state, dispatch } = useEstimator()
  const [liveEdges, setLiveEdges] = useState<LiveEdge[]>([])
  const [isDrawing, setIsDrawing] = useState(true)
  const [resetKey, setResetKey] = useState(0)
  const [vertexCount, setVertexCount] = useState(0)
  const drawInstanceRef = useRef<MapboxDraw | null>(null)

  const handleDrawEvent = useCallback(
    (evt: { features: object[] }) => {
      if (evt.features.length === 0) return
      const polygon = evt.features[0] as Feature<Polygon>
      const measurements = calcMeasurements(polygon)
      dispatch({ type: 'SET_POLYGON', payload: { polygon, measurements } })
      setLiveEdges([])
      setIsDrawing(false)
    },
    [dispatch]
  )

  const handleDelete = useCallback(() => {
    dispatch({
      type: 'SET_POLYGON',
      payload: {
        polygon: null as unknown as Feature<Polygon>,
        measurements: null as unknown as ReturnType<typeof calcMeasurements>,
      },
    })
    setLiveEdges([])
    setIsDrawing(true)
    setResetKey(k => k + 1)
  }, [dispatch])

  const handleLiveEdges = useCallback((edges: LiveEdge[]) => {
    setLiveEdges(edges)
  }, [])

  const handleVertexCount = useCallback((count: number) => {
    setVertexCount(count)
  }, [])

  const handleFinish = useCallback(() => {
    const draw = drawInstanceRef.current
    if (!draw) return
    const fc = draw.getAll()
    if (!fc.features.length) return
    const feature = fc.features[0] as Feature<Polygon>
    const coords = feature.geometry?.coordinates?.[0]
    if (!coords) return
    const unique =
      coords.length > 1 &&
      coords[0][0] === coords[coords.length - 1][0] &&
      coords[0][1] === coords[coords.length - 1][1]
        ? coords.slice(0, -1)
        : coords
    if (unique.length < 3) return
    draw.changeMode('simple_select')
    const finalFc = draw.getAll()
    if (finalFc.features.length > 0) {
      handleDrawEvent({ features: [finalFc.features[0]] })
    }
  }, [handleDrawEvent])

  const handleClear = useCallback(() => {
    const draw = drawInstanceRef.current
    if (draw) {
      draw.deleteAll()
      draw.changeMode('draw_polygon')
    }
    handleDelete()
  }, [handleDelete])

  const mapView = state.mapViewState ?? {
    longitude: state.address?.coordinates[0] ?? -98.5,
    latitude: state.address?.coordinates[1] ?? 39.8,
    zoom: 20,
  }
  const canFinish = isDrawing && vertexCount >= 3
  const isComplete = !!state.polygon

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="px-6 py-4 text-center shrink-0">
        <h2 className="text-2xl font-semibold text-gray-900">Draw Your Deck</h2>
        <p className="text-gray-600 mt-1">
          Tap on the map to place points outlining where you want your deck.
          {isDrawing && vertexCount < 3 && ' Place at least 3 points to form a shape.'}
          {canFinish && ' Press Finish to complete, or tap the first point to close.'}
          {isComplete && ' Press Clear to start over, or Next to continue.'}
        </p>
      </div>

      <div className="flex-1 relative min-h-0">
        <Map
          initialViewState={mapView}
          mapboxAccessToken={MAPBOX_TOKEN}
          mapStyle="mapbox://styles/mapbox/satellite-streets-v12"
          style={{ width: '100%', height: '100%' }}
        >
          <DrawControl
            drawInstanceRef={drawInstanceRef}
            onCreate={handleDrawEvent}
            onUpdate={handleDrawEvent}
            onDelete={handleDelete}
          />
          <LiveMeasurementTracker
            isDrawing={isDrawing}
            resetKey={resetKey}
            onEdgesChange={handleLiveEdges}
            onVertexCountChange={handleVertexCount}
          />
          <MeasurementOverlay
            measurements={state.measurements}
            liveEdges={!state.polygon ? liveEdges : undefined}
          />
        </Map>

        {/* Map overlay buttons — z-10 ensures above mapbox GL's internal z-indexed controls */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
          {canFinish && (
            <button
              onClick={handleFinish}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg shadow-lg transition-colors"
            >
              Finish
            </button>
          )}
          {(isDrawing && vertexCount > 0 || isComplete) && (
            <button
              onClick={handleClear}
              className="px-4 py-2 bg-white/90 hover:bg-white text-gray-700 text-sm font-medium rounded-lg shadow-lg backdrop-blur transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {state.measurements && (
          <div className="absolute bottom-[33px] left-4 z-10 bg-white/90 backdrop-blur rounded-lg p-3 shadow-lg">
            <p className="text-sm font-medium text-gray-900">
              Total Area: {state.measurements.areaSqFt.toLocaleString()} sq ft
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {state.measurements.edges.length} sides
            </p>
          </div>
        )}
      </div>

      <div className="p-4 flex gap-3 justify-center border-t border-gray-200 bg-white shrink-0">
        <Button variant="secondary" onClick={() => dispatch({ type: 'PREV_STEP' })}>
          Back
        </Button>
        <Button
          onClick={() => dispatch({ type: 'NEXT_STEP' })}
          disabled={!state.polygon}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
