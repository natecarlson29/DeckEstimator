import { useState } from 'react'
import { useGeocoder } from '../../hooks/useGeocoder'
import type { GeocoderResult } from '../../lib/geocoder'

interface AddressSearchProps {
  onSelect: (result: GeocoderResult) => void
  initialValue?: string
}

export function AddressSearch({ onSelect, initialValue = '6100 pine kno' }: AddressSearchProps) {
  const [query, setQuery] = useState(initialValue)
  const [open, setOpen] = useState(false)
  const { results, loading, search, clear } = useGeocoder()

  const handleChange = (value: string) => {
    setQuery(value)
    setOpen(true)
    search(value)
  }

  const handleSelect = (result: GeocoderResult) => {
    setQuery(result.place_name)
    setOpen(false)
    clear()
    onSelect(result)
  }

  return (
    <div className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
        placeholder="Search your address..."
        className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-base"
      />
      {loading && (
        <div className="absolute right-3 top-3.5 text-gray-400 text-sm">Searching...</div>
      )}
      {open && results.length > 0 && (
        <ul className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-auto">
          {results.map((r) => (
            <li
              key={r.id}
              onClick={() => handleSelect(r)}
              className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-700 border-b border-gray-100 last:border-b-0"
            >
              {r.place_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
