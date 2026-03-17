import { useRef, useCallback } from 'react'
import { useEstimator } from '../../context/EstimatorContext'
import { AddressSearch } from '../map/AddressSearch'
import { MapView } from '../map/MapView'
import { Button } from '../ui/Button'
import type { GeocoderResult } from '../../lib/geocoder'
import type { MapRef } from 'react-map-gl/mapbox'

export function AddressStep() {
  const { state, dispatch } = useEstimator()
  const mapRef = useRef<MapRef>(null)

  const handleSelect = useCallback(
    (result: GeocoderResult) => {
      dispatch({
        type: 'SET_ADDRESS',
        payload: {
          formatted: result.place_name,
          coordinates: result.center,
        },
      })

      mapRef.current?.flyTo({
        center: result.center,
        zoom: 19,
        duration: 2000,
      })
    },
    [dispatch]
  )

  return (
    <div className="flex-1 flex flex-col">
      <div className="px-6 py-4 text-center">
        <h2 className="text-2xl font-semibold text-gray-900">Find Your Home</h2>
        <p className="text-gray-600 mt-1">
          Search for your address to locate your property on the map.
        </p>
      </div>

      <div className="flex-1 flex flex-col md:grid md:grid-cols-[400px_1fr] min-h-0">
        <div className="p-4 md:p-6 md:border-r border-gray-200 space-y-4">
          <AddressSearch
            onSelect={handleSelect}
            initialValue={state.address?.formatted}
          />

          {state.address && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-sm text-green-700 font-medium">Selected address:</p>
              <p className="text-sm text-green-600">{state.address.formatted}</p>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => dispatch({ type: 'PREV_STEP' })}
            >
              Back
            </Button>
            <Button
              onClick={() => dispatch({ type: 'NEXT_STEP' })}
              disabled={!state.address}
              className="flex-1"
            >
              Next
            </Button>
          </div>
        </div>

        <div className="flex-1 min-h-[400px] md:min-h-0">
          <MapView
            longitude={state.address?.coordinates[0]}
            latitude={state.address?.coordinates[1]}
            zoom={state.address ? 19 : 4}
          />
        </div>
      </div>
    </div>
  )
}
