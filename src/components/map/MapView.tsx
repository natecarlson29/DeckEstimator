import { type ReactNode, useState } from 'react'
import Map from 'react-map-gl/mapbox'

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string

interface MapViewProps {
  longitude?: number
  latitude?: number
  zoom?: number
  children?: ReactNode
}

export function MapView({
  longitude = -98.5,
  latitude = 39.8,
  zoom = 4,
  children,
}: MapViewProps) {
  const [viewState, setViewState] = useState({
    longitude,
    latitude,
    zoom,
  })

  return (
    <Map
      {...viewState}
      onMove={(evt) => setViewState(evt.viewState)}
      mapboxAccessToken={MAPBOX_TOKEN}
      mapStyle="mapbox://styles/mapbox/satellite-streets-v12"
      style={{ width: '100%', height: '100%' }}
    >
      {children}
    </Map>
  )
}
