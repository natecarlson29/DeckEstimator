import { useEffect, useRef } from 'react'
import { useControl, useMap } from 'react-map-gl/mapbox'
import MapboxDraw from '@mapbox/mapbox-gl-draw'
import type { ControlPosition } from 'react-map-gl/mapbox'
import type { Feature, Polygon } from 'geojson'
import { calcLiveEdges } from '../../lib/measurements'
import type { LiveEdge } from '../../lib/measurements'

interface DrawControlProps {
  position?: ControlPosition
  onCreate?: (evt: { features: object[] }) => void
  onUpdate?: (evt: { features: object[] }) => void
  onDelete?: (evt: { features: object[] }) => void
  onLiveMeasure?: (edges: LiveEdge[]) => void
}

export function DrawControl({
  position = 'top-left',
  onCreate,
  onUpdate,
  onDelete,
  onLiveMeasure,
}: DrawControlProps) {
  const drawRef = useRef<MapboxDraw>(null)
  const { current: mapInstance } = useMap()

  const draw = useControl<MapboxDraw>(
    () => {
      const d = new MapboxDraw({
        displayControlsDefault: false,
        controls: {
          polygon: true,
          trash: true,
        },
        defaultMode: 'draw_polygon',
      })
      drawRef.current = d
      return d
    },
    ({ map }) => {
      if (onCreate) map.on('draw.create', onCreate)
      if (onUpdate) map.on('draw.update', onUpdate)
      if (onDelete) map.on('draw.delete', onDelete)
    },
    ({ map }) => {
      if (onCreate) map.off('draw.create', onCreate)
      if (onUpdate) map.off('draw.update', onUpdate)
      if (onDelete) map.off('draw.delete', onDelete)
    },
    { position }
  )

  useEffect(() => {
    if (!mapInstance || !onLiveMeasure) return

    const map = mapInstance.getMap()

    const handleMouseMove = (e: mapboxgl.MapMouseEvent) => {
      if (!drawRef.current) return

      const mode = drawRef.current.getMode()
      if (mode !== 'draw_polygon') {
        return
      }

      const featureCollection = drawRef.current.getAll()
      if (!featureCollection.features.length) return

      const feature = featureCollection.features[0] as Feature<Polygon>
      const coords = feature.geometry?.coordinates?.[0]
      if (!coords || coords.length < 2) return

      // During active drawing, the polygon has placed vertices.
      // We append the cursor position as the "next" point to show the live edge.
      const cursorPos: [number, number] = [e.lngLat.lng, e.lngLat.lat]
      const edges = calcLiveEdges(coords, cursorPos)
      onLiveMeasure(edges)
    }

    map.on('mousemove', handleMouseMove)
    return () => {
      map.off('mousemove', handleMouseMove)
    }
  }, [mapInstance, onLiveMeasure])

  // Clear live edges when draw is not active (suppress unused var)
  void draw

  return null
}
