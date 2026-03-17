import { Source, Layer } from 'react-map-gl/mapbox'
import type { DeckMeasurements } from '../../types/estimate'
import type { LiveEdge } from '../../lib/measurements'

interface MeasurementOverlayProps {
  measurements: DeckMeasurements | null
  liveEdges?: LiveEdge[]
}

export function MeasurementOverlay({ measurements, liveEdges }: MeasurementOverlayProps) {
  // Combine completed measurements and live edges into one feature collection
  const features: GeoJSON.Feature[] = []

  if (measurements) {
    for (const edge of measurements.edges) {
      features.push({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: edge.midpoint },
        properties: { label: `${edge.lengthFt} ft` },
      })
    }
  }

  if (liveEdges) {
    for (const edge of liveEdges) {
      features.push({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: edge.midpoint },
        properties: { label: `${edge.lengthFt} ft` },
      })
    }
  }

  if (features.length === 0) return null

  const geojson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features,
  }

  return (
    <Source id="measurements" type="geojson" data={geojson}>
      <Layer
        id="measurement-labels"
        type="symbol"
        layout={{
          'text-field': ['get', 'label'],
          'text-size': 14,
          'text-anchor': 'center',
          'text-allow-overlap': true,
        }}
        paint={{
          'text-color': '#ffffff',
          'text-halo-color': '#000000',
          'text-halo-width': 2,
        }}
      />
    </Source>
  )
}
