import { length, area, midpoint, lineString, point } from '@turf/turf'
import type { Feature, Polygon, Position } from 'geojson'
import type { DeckMeasurements } from '../types/estimate'

export interface LiveEdge {
  midpoint: [number, number]
  lengthFt: number
}

export function calcMeasurements(polygon: Feature<Polygon>): DeckMeasurements {
  const coords = polygon.geometry.coordinates[0]
  const edges: DeckMeasurements['edges'] = []

  for (let i = 0; i < coords.length - 1; i++) {
    const from = point(coords[i])
    const to = point(coords[i + 1])
    const line = lineString([coords[i], coords[i + 1]])
    const dist = length(line, { units: 'feet' })
    const mid = midpoint(from, to)

    edges.push({
      midpoint: mid.geometry.coordinates as [number, number],
      lengthFt: Math.round(dist * 10) / 10,
    })
  }

  const areaSqFt = area(polygon) * 10.7639
  return { edges, areaSqFt: Math.round(areaSqFt) }
}

/**
 * Calculate edges for a polygon being actively drawn.
 * `coords` are the vertices placed so far (from draw.getAll()),
 * `cursorPos` is the current mouse position.
 */
export function calcLiveEdges(coords: Position[], cursorPos: [number, number] | null): LiveEdge[] {
  const edges: LiveEdge[] = []

  // Measure edges between placed vertices (skip the closing duplicate if present)
  const uniqueCoords = coords.length > 1 && coords[0][0] === coords[coords.length - 1][0] && coords[0][1] === coords[coords.length - 1][1]
    ? coords.slice(0, -1)
    : coords

  for (let i = 0; i < uniqueCoords.length - 1; i++) {
    const from = point(uniqueCoords[i])
    const to = point(uniqueCoords[i + 1])
    const line = lineString([uniqueCoords[i], uniqueCoords[i + 1]])
    const dist = length(line, { units: 'feet' })
    const mid = midpoint(from, to)
    edges.push({
      midpoint: mid.geometry.coordinates as [number, number],
      lengthFt: Math.round(dist * 10) / 10,
    })
  }

  // Measure live edge from last placed vertex to cursor
  if (cursorPos && uniqueCoords.length >= 1) {
    const lastVertex = uniqueCoords[uniqueCoords.length - 1]
    const from = point(lastVertex)
    const to = point(cursorPos)
    const line = lineString([lastVertex, cursorPos])
    const dist = length(line, { units: 'feet' })
    const mid = midpoint(from, to)
    edges.push({
      midpoint: mid.geometry.coordinates as [number, number],
      lengthFt: Math.round(dist * 10) / 10,
    })
  }

  return edges
}
