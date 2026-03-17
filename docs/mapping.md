# Mapping

The mapping functionality is the core of the Deck Estimator. It handles address geocoding, satellite map display, polygon drawing, and real-world measurements.

## Technology Stack

- **Mapbox GL JS** (`mapbox-gl` v3) — The underlying WebGL map renderer
- **react-map-gl** (v8, `react-map-gl/mapbox` subpath) — React wrapper for Mapbox GL JS
- **@mapbox/mapbox-gl-draw** (v1.5) — Drawing tools (polygon, trash) as a Mapbox control
- **@turf/turf** (v7) — Geospatial calculations (distances, areas, midpoints)

## Map Style

All maps use Mapbox's `satellite-streets-v12` style, which overlays street labels/names on top of high-resolution satellite imagery. This lets users clearly see their house while still having street context.

```
mapbox://styles/mapbox/satellite-streets-v12
```

## Authentication

The Mapbox access token is stored in `.env.local` as `VITE_MAPBOX_TOKEN` and accessed via `import.meta.env.VITE_MAPBOX_TOKEN`. This is a client-side public token (required by Mapbox GL JS to load tiles in the browser).

## Address Geocoding (Step 2)

### Flow
1. User types into the `AddressSearch` component (`src/components/map/AddressSearch.tsx`)
2. The `useGeocoder` hook (`src/hooks/useGeocoder.ts`) debounces input by 300ms
3. Calls the Mapbox Geocoding API via `src/lib/geocoder.ts`:
   ```
   https://api.mapbox.com/geocoding/v5/mapbox.places/{query}.json
     ?access_token={token}
     &types=address
     &country=us
     &limit=5
   ```
4. Results appear in a dropdown; on selection, the address and `[lng, lat]` coordinates are stored in wizard state
5. The map flies to the selected coordinates at zoom level 19 (house-level)

### Parameters
- `types=address` — Only returns street addresses, not cities/regions
- `country=us` — Restricted to US addresses only
- `limit=5` — Returns at most 5 suggestions

## Map Display (Steps 2 & 3)

The `MapView` component (`src/components/map/MapView.tsx`) wraps react-map-gl's `<Map>` component. It manages its own view state (longitude, latitude, zoom) and responds to user panning/zooming.

### Step 2 (Address)
- Map starts zoomed out (zoom 4, center of US) if no address is selected
- On address selection, map flies to coordinates at zoom 19
- Desktop: map sits beside the search panel in a `grid grid-cols-[400px_1fr]` layout
- Mobile: map stacks below the search input

### Step 3 (Drawing)
- Map is centered on the selected address at zoom 20 (closest house view)
- Uses a standalone `<Map>` instance (not `MapView`) with the `DrawControl` and `MeasurementOverlay` children

## Polygon Drawing (Step 3)

### DrawControl Component

`src/components/map/DrawControl.tsx` uses react-map-gl's `useControl` hook to register `@mapbox/mapbox-gl-draw` as a map control.

**Configuration:**
- `displayControlsDefault: false` — Hides default controls
- `controls: { polygon: true, trash: true }` — Shows only polygon draw and delete buttons
- `defaultMode: 'draw_polygon'` — Starts in polygon drawing mode immediately

**Events:**
- `draw.create` — Fires when the user completes a polygon (clicks the first point to close)
- `draw.update` — Fires when the user edits an existing polygon (drags a vertex)
- `draw.delete` — Fires when the user deletes the polygon (trash button)

### How Drawing Works for the User
1. The map loads in `draw_polygon` mode — the cursor is ready to draw
2. Each click places a vertex point on the map
3. Clicking the first point again closes the polygon
4. After closing, the polygon vertices can be dragged to adjust
5. The trash button deletes the polygon to start over

## Measurements

### Calculation (`src/lib/measurements.ts`)

When a polygon is created or updated, `calcMeasurements()` processes the GeoJSON polygon:

1. **Edge lengths** — Iterates through consecutive coordinate pairs in the polygon's outer ring, creates a Turf.js `lineString` for each edge, and calculates `length()` in feet
2. **Edge midpoints** — Uses Turf.js `midpoint()` to find the center of each edge (used for label positioning)
3. **Total area** — Uses Turf.js `area()` which returns square meters, then converts to square feet (× 10.7639)
4. Lengths are rounded to 1 decimal place; area is rounded to whole numbers

### Display (`src/components/map/MeasurementOverlay.tsx`)

Measurements are displayed on the map as text labels using a Mapbox GL `symbol` layer:

- A GeoJSON `FeatureCollection` of `Point` features is created, one at each edge midpoint
- Each point has a `label` property like `"12.5 ft"`
- The symbol layer renders white text with a black halo for readability on satellite imagery
- `text-allow-overlap: true` ensures labels always display even if they'd normally collide

### Area Display

The total area is shown in a floating panel at the bottom-left of the map (not as a map layer), displaying total square footage and number of sides.

## Responsive Layout (Step 2 — Address)

The AddressStep has a different layout on mobile vs desktop:

- **Mobile (below `md` breakpoint):** Search input stacked on top, map fills remaining vertical space below (`min-h-[400px]`)
- **Desktop (`md` and up):** Side-by-side grid with `grid-cols-[400px_1fr]` — search panel on the left (400px fixed), map fills the remaining width. A border separates the two panels.

The search panel also shows a green confirmation box when an address is selected, and the Back/Next navigation buttons.

## Map Component Architecture

There are two distinct map usages:

1. **Step 2 (`AddressStep`)** — Uses the `MapView` component (`src/components/map/MapView.tsx`) which manages its own `viewState` via `useState`. This is a read-only map (no drawing). The `AddressStep` holds a `mapRef` but note that the `flyTo` functionality for address selection currently uses the `MapView`'s initial props rather than the ref (the map re-renders with new coordinates).

2. **Step 3 (`DrawStep`)** — Uses a standalone `<Map>` component from `react-map-gl/mapbox` directly (not `MapView`). This is because it needs `initialViewState` (uncontrolled) rather than controlled view state, and it hosts the `DrawControl` and `MeasurementOverlay` children.

## Polygon Data Format

The polygon is stored as a GeoJSON `Feature<Polygon>` in the wizard state. The structure:

```json
{
  "type": "Feature",
  "geometry": {
    "type": "Polygon",
    "coordinates": [
      [
        [-77.0364, 38.8951],
        [-77.0360, 38.8951],
        [-77.0360, 38.8948],
        [-77.0364, 38.8948],
        [-77.0364, 38.8951]
      ]
    ]
  },
  "properties": {}
}
```

Note: The first and last coordinates are the same (closed ring), which is standard GeoJSON. The measurement calculation in `calcMeasurements()` iterates `coords.length - 1` to avoid measuring the closing segment twice.

## Measurement Accuracy

Measurements are approximate. Turf.js uses the Haversine formula for geodesic distance calculations, which is accurate for small areas like residential decks. However, satellite imagery alignment can vary, so a disclaimer is recommended for production use. All distances are in feet; area is in square feet (converted from square meters via `× 10.7639`).

## Data Flow Summary

```
User types address
  → useGeocoder (300ms debounce)
    → Mapbox Geocoding API
      → AddressSearch dropdown
        → User selects result
          → SET_ADDRESS dispatch (stores formatted address + [lng, lat])
            → Map flies to coordinates

User draws polygon
  → draw.create event
    → calcMeasurements(polygon)
      → SET_POLYGON dispatch (stores GeoJSON polygon + measurements)
        → MeasurementOverlay renders edge labels
        → Area panel shows total sq ft
```

## Key Files

| File | Purpose |
|------|---------|
| `src/components/map/MapView.tsx` | Reusable satellite map wrapper (Step 2) |
| `src/components/map/DrawControl.tsx` | Polygon drawing control wrapping mapbox-gl-draw |
| `src/components/map/MeasurementOverlay.tsx` | Edge length labels rendered as a map symbol layer |
| `src/components/map/AddressSearch.tsx` | Geocoding autocomplete input with dropdown |
| `src/hooks/useGeocoder.ts` | Debounced geocoding hook |
| `src/lib/geocoder.ts` | Mapbox Geocoding API fetch wrapper |
| `src/lib/measurements.ts` | Turf.js measurement calculations |
| `src/components/wizard/AddressStep.tsx` | Step 2 wizard page (search + map) |
| `src/components/wizard/DrawStep.tsx` | Step 3 wizard page (draw + measurements) |
