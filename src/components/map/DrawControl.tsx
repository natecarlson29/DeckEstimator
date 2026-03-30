import { useControl } from 'react-map-gl/mapbox'
import MapboxDraw from '@mapbox/mapbox-gl-draw'
import type { ControlPosition } from 'react-map-gl/mapbox'

interface DrawControlProps {
  position?: ControlPosition
  drawInstanceRef?: React.MutableRefObject<MapboxDraw | null>
  onCreate?: (evt: { features: object[] }) => void
  onUpdate?: (evt: { features: object[] }) => void
  onDelete?: (evt: { features: object[] }) => void
}

export function DrawControl({
  position = 'top-left',
  drawInstanceRef,
  onCreate,
  onUpdate,
  onDelete,
}: DrawControlProps) {
  const draw = useControl<MapboxDraw>(
    () => new MapboxDraw({
      displayControlsDefault: false,
      controls: {},
      defaultMode: 'draw_polygon',
      styles: [
        // Polygon fill
        { id: 'gl-draw-polygon-fill', type: 'fill', filter: ['all', ['==', '$type', 'Polygon']], paint: { 'fill-color': '#fbb03b', 'fill-opacity': 0.2 } },
        // Polygon outline
        { id: 'gl-draw-polygon-stroke', type: 'line', filter: ['all', ['==', '$type', 'Polygon']], paint: { 'line-color': '#fbb03b', 'line-width': 3 } },
        // Lines (edges being drawn)
        { id: 'gl-draw-line', type: 'line', filter: ['all', ['==', '$type', 'LineString']], paint: { 'line-color': '#fbb03b', 'line-width': 3, 'line-dasharray': [2, 2] } },
        // Vertices
        { id: 'gl-draw-point', type: 'circle', filter: ['all', ['==', '$type', 'Point'], ['==', 'meta', 'vertex']], paint: { 'circle-radius': 5, 'circle-color': '#fbb03b' } },
        // Midpoints
        { id: 'gl-draw-point-mid', type: 'circle', filter: ['all', ['==', '$type', 'Point'], ['==', 'meta', 'midpoint']], paint: { 'circle-radius': 3, 'circle-color': '#fbb03b' } },
      ],
    }),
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

  // Set ref AFTER useControl returns — the returned instance is the one
  // actually added to the map (safe under React strict mode double-invoke)
  if (drawInstanceRef) drawInstanceRef.current = draw

  return null
}
