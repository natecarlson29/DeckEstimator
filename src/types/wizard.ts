import type { Feature, Polygon } from 'geojson'
import type { ContactInfo, AddressInfo, DeckMeasurements, DeckOptions } from './estimate'

export type WizardStep = 1 | 2 | 3 | 4 | 5

export interface MapViewState {
  longitude: number
  latitude: number
  zoom: number
}

export interface WizardState {
  currentStep: WizardStep
  contact: ContactInfo
  address: AddressInfo | null
  polygon: Feature<Polygon> | null
  measurements: DeckMeasurements | null
  options: DeckOptions
  mapViewState: MapViewState | null
  submitting: boolean
  submitted: boolean
  error: string | null
}

export type WizardAction =
  | { type: 'SET_CONTACT'; payload: ContactInfo }
  | { type: 'SET_ADDRESS'; payload: AddressInfo }
  | { type: 'SET_POLYGON'; payload: { polygon: Feature<Polygon>; measurements: DeckMeasurements } }
  | { type: 'SET_OPTIONS'; payload: DeckOptions }
  | { type: 'SET_MAP_VIEW'; payload: MapViewState }
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'SUBMIT_START' }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; payload: string }
