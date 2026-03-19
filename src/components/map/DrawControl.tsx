import { useRef, useImperativeHandle, forwardRef } from 'react'
import { useControl } from 'react-map-gl/mapbox'
import MapboxDraw from '@mapbox/mapbox-gl-draw'
import type { ControlPosition } from 'react-map-gl/mapbox'
import type { Feature, Polygon } from 'geojson'

export interface DrawControlHandle {
  finishDrawing: () => boolean
  clearDrawing: () => void
}

interface DrawControlProps {
  position?: ControlPosition
  onCreate?: (evt: { features: object[] }) => void
  onUpdate?: (evt: { features: object[] }) => void
  onDelete?: (evt: { features: object[] }) => void
}

export const DrawControl = forwardRef<DrawControlHandle, DrawControlProps>(
  function DrawControl({ position = 'top-left', onCreate, onUpdate, onDelete }, ref) {
    const drawRef = useRef<MapboxDraw>(null)
    const onCreateRef = useRef(onCreate)
    onCreateRef.current = onCreate
    const onDeleteRef = useRef(onDelete)
    onDeleteRef.current = onDelete

    const draw = useControl<MapboxDraw>(
      () => {
        const d = new MapboxDraw({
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

    useImperativeHandle(ref, () => ({
      finishDrawing() {
        if (!drawRef.current) return false
        const fc = drawRef.current.getAll()
        if (!fc.features.length) return false
        const feature = fc.features[0] as Feature<Polygon>
        const coords = feature.geometry?.coordinates?.[0]
        if (!coords) return false
        const unique =
          coords.length > 1 &&
          coords[0][0] === coords[coords.length - 1][0] &&
          coords[0][1] === coords[coords.length - 1][1]
            ? coords.slice(0, -1)
            : coords
        if (unique.length < 3) return false
        drawRef.current.changeMode('simple_select')
        const finalFc = drawRef.current.getAll()
        if (finalFc.features.length > 0 && onCreateRef.current) {
          onCreateRef.current({ features: [finalFc.features[0]] })
        }
        return true
      },
      clearDrawing() {
        if (!drawRef.current) return
        drawRef.current.deleteAll()
        drawRef.current.changeMode('draw_polygon')
        if (onDeleteRef.current) onDeleteRef.current({ features: [] })
      },
    }))

    void draw
    return null
  }
)
