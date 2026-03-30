import type { Feature, Polygon } from 'geojson'

export interface ContactInfo {
  name: string
  email: string
  phone: string
}

export interface AddressInfo {
  formatted: string
  coordinates: [number, number] // [lng, lat]
}

export interface DeckMeasurements {
  edges: { midpoint: [number, number]; lengthFt: number }[]
  areaSqFt: number
}

export interface DeckOptions {
  material: string
  railing: string
  deckHeight: string
  stairs: boolean
}

export interface EstimateData {
  contact: ContactInfo
  address: AddressInfo
  polygon: Feature<Polygon>
  measurements: DeckMeasurements
  options: DeckOptions
}
