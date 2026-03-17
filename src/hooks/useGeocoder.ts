import { useState, useRef, useCallback } from 'react'
import { searchAddress, type GeocoderResult } from '../lib/geocoder'

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string

export function useGeocoder() {
  const [results, setResults] = useState<GeocoderResult[]>([])
  const [loading, setLoading] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null)

  const search = useCallback((query: string) => {
    if (timerRef.current) clearTimeout(timerRef.current)

    if (query.length < 3) {
      setResults([])
      return
    }

    setLoading(true)
    timerRef.current = setTimeout(async () => {
      const data = await searchAddress(query, MAPBOX_TOKEN)
      setResults(data)
      setLoading(false)
    }, 300)
  }, [])

  const clear = useCallback(() => {
    setResults([])
  }, [])

  return { results, loading, search, clear }
}
