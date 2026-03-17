export interface GeocoderResult {
  id: string
  place_name: string
  center: [number, number] // [lng, lat]
}

export async function searchAddress(
  query: string,
  token: string
): Promise<GeocoderResult[]> {
  if (query.length < 3) return []

  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
    query
  )}.json?access_token=${token}&types=address&country=us&limit=5`

  const res = await fetch(url)
  if (!res.ok) return []

  const data = await res.json()
  return data.features.map((f: { id: string; place_name: string; center: [number, number] }) => ({
    id: f.id,
    place_name: f.place_name,
    center: f.center,
  }))
}
