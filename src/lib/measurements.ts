import { length, area, midpoint, lineString, point } from '@turf/turf'
import type { Feature, Polygon, Position } from 'geojson'
import type { DeckMeasurements } from '../types/estimate'

export interface LiveEdge {
  midpoint: [number, number]
  lengthFt: number
}

function measureEdge(from: Position, to: Position): LiveEdge {
  const line = lineString([from, to])
  const mid = midpoint(point(from), point(to))
  return {
    midpoint: mid.geometry.coordinates as [number, number],
    lengthFt: Math.round(length(line, { units: 'feet' }) * 10) / 10,
  }
}

function stripClosingVertex(coords: Position[]): Position[] {
  return coords.length > 1 &&
    coords[0][0] === coords[coords.length - 1][0] &&
    coords[0][1] === coords[coords.length - 1][1]
    ? coords.slice(0, -1)
    : coords
}

export function calcMeasurements(polygon: Feature<Polygon>): DeckMeasurements {
  const coords = polygon.geometry.coordinates[0]
  const edges = []
  for (let i = 0; i < coords.length - 1; i++) {
    edges.push(measureEdge(coords[i], coords[i + 1]))
  }
  return { edges, areaSqFt: Math.round(area(polygon) * 10.7639) }
}

export function calcLiveEdges(coords: Position[], cursorPos: [number, number] | null): LiveEdge[] {
  const unique = stripClosingVertex(coords)
  const edges: LiveEdge[] = []
  for (let i = 0; i < unique.length - 1; i++) {
    edges.push(measureEdge(unique[i], unique[i + 1]))
  }
  if (cursorPos && unique.length >= 1) {
    edges.push(measureEdge(unique[unique.length - 1], cursorPos))
  }
  return edges
}
