import { useCallback, useState } from 'react'
import Map from 'react-map-gl/mapbox'
import { useEstimator } from '../../context/EstimatorContext'
import { DrawControl } from '../map/DrawControl'
import { MeasurementOverlay } from '../map/MeasurementOverlay'
import { Button } from '../ui/Button'
import { calcMeasurements } from '../../lib/measurements'
import type { LiveEdge } from '../../lib/measurements'
import type { Feature, Polygon } from 'geojson'

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string

export function DrawStep() {
  const { state, dispatch } = useEstimator()
  const [liveEdges, setLiveEdges] = useState<LiveEdge[]>([])

  const handleDrawEvent = useCallback(
    (evt: { features: object[] }) => {
      if (evt.features.length === 0) return
      const polygon = evt.features[0] as Feature<Polygon>
      const measurements = calcMeasurements(polygon)
      dispatch({ type: 'SET_POLYGON', payload: { polygon, measurements } })
      setLiveEdges([]) // Clear live edges once polygon is complete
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
  }, [dispatch])

  const handleLiveMeasure = useCallback((edges: LiveEdge[]) => {
    setLiveEdges(edges)
  }, [])

  const center = state.address?.coordinates ?? [-98.5, 39.8]

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="px-6 py-4 text-center shrink-0">
        <h2 className="text-2xl font-semibold text-gray-900">Draw Your Deck</h2>
        <p className="text-gray-600 mt-1">
          Click on the map to place points outlining where you want your deck. Click the first
          point to close the shape.
        </p>
      </div>

      <div className="flex-1 relative min-h-0">
        <Map
          initialViewState={{
            longitude: center[0],
            latitude: center[1],
            zoom: 20,
          }}
          mapboxAccessToken={MAPBOX_TOKEN}
          mapStyle="mapbox://styles/mapbox/satellite-streets-v12"
          style={{ width: '100%', height: '100%' }}
        >
          <DrawControl
            onCreate={handleDrawEvent}
            onUpdate={handleDrawEvent}
            onDelete={handleDelete}
            onLiveMeasure={handleLiveMeasure}
          />
          <MeasurementOverlay
            measurements={state.measurements}
            liveEdges={!state.polygon ? liveEdges : undefined}
          />
        </Map>

        {state.measurements && (
          <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur rounded-lg p-3 shadow-lg">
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
