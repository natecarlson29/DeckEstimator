# Deck Estimator

Multi-tenant web app where homeowners draw their desired deck on a satellite map, select materials/options, and submit an estimate request to a decking company.

## Tech Stack

- **Framework:** Vite 7 + React 19 + TypeScript 5.9
- **Mapping:** Mapbox GL JS v3 via `react-map-gl/mapbox` v8 (subpath import required)
- **Drawing:** `@mapbox/mapbox-gl-draw` v1.5 (polygon mode)
- **Measurements:** `@turf/turf` v7 (edge lengths in feet, area in sq ft)
- **Styling:** Tailwind CSS v4 (via `@tailwindcss/vite` plugin, uses `@theme` directives in CSS)
- **Forms:** React Hook Form v7 + Zod v4
- **State:** React Context + useReducer (single `EstimatorContext`)
- **Email:** Resend v4 (server-side only, in `api/`)
- **Deployment:** Azure Static Web Apps (SPA + Azure Functions)

## Project Structure

```
api/                          → Azure Functions (separate package.json)
  submit/index.ts             → POST handler: validates + sends email via Resend
src/
  config/tenants/*.json       → Per-company config files (branding, materials, email)
  config/tenant.schema.ts     → Zod schema for tenant config validation
  config/loadTenant.ts        → Resolves tenant from URL path slug, applies CSS theme vars
  context/EstimatorContext.tsx → Wizard state (useReducer) + tenant config
  hooks/useGeocoder.ts        → Debounced Mapbox Geocoding API (300ms)
  hooks/useTenant.ts          → Shorthand for tenant config from context
  components/layout/          → Shell, Header (tenant logo/name), StepIndicator
  components/wizard/          → Wizard (step router), ContactStep, AddressStep, DrawStep, OptionsStep, ReviewStep
  components/map/             → MapView, DrawControl, MeasurementOverlay, AddressSearch
  components/ui/              → Button, Input, Select
  lib/measurements.ts         → Turf.js: edge lengths + area from GeoJSON polygon
  lib/geocoder.ts             → Mapbox Geocoding API fetch wrapper
  lib/submitEstimate.ts       → Client POST to /api/submit
  types/                      → tenant.ts, estimate.ts, wizard.ts
```

## Wizard Flow (5 steps)

1. **ContactStep** — Name (required), email (required), phone (optional). Validated with Zod.
2. **AddressStep** — Mapbox geocoding autocomplete. Responsive: stacked on mobile, side-by-side on desktop. Map flies to address at zoom 19.
3. **DrawStep** — Satellite map at zoom 20. User draws polygon with mapbox-gl-draw. Turf.js calculates edge lengths (ft) and area (sq ft). Labels shown at edge midpoints via symbol layer.
4. **OptionsStep** — Material, railing, height dropdowns populated from tenant config. Validated with Zod.
5. **ReviewStep** — Summary of all data. Submit POSTs to `/api/submit`. Success shows confirmation; failure shows error banner.

## Multi-Tenancy

- Tenant resolved from URL path: `site.com/{slug}/` → loads `src/config/tenants/{slug}.json`
- Falls back to `acme-decks` if slug not found
- Config contains: slug, companyName, logo, theme (primaryColor, accentColor), emailRecipient, materials[], railings[], deckHeights[]
- Theme colors applied as CSS custom properties (`--tenant-primary`, `--tenant-accent`) → consumed by Tailwind
- **When adding a tenant, update both:** `src/config/tenants/{slug}.json` AND the `tenantEmails` map in `api/submit/index.ts`

## Key Patterns

- All map imports use `react-map-gl/mapbox` (not `react-map-gl`) — this is the v8 API
- `DrawControl` uses `useControl` hook to register mapbox-gl-draw as a map control
- Measurements are calculated on `draw.create`/`draw.update` events, stored alongside the polygon in state
- Tenant config is eagerly loaded via `import.meta.glob('./tenants/*.json', { eager: true })`
- Forms use `zodResolver(schema)` with react-hook-form

## Environment Variables

- `VITE_MAPBOX_TOKEN` — Mapbox public access token (client-side, in `.env.local`)
- `RESEND_API_KEY` — Resend API key (server-side only, set in Azure portal)

## Commands

- `npm run dev` — Start Vite dev server
- `npm run build` — TypeScript check + Vite production build
- `npm run lint` — ESLint
- `npm run preview` — Preview production build locally

## Current State

- All 5 wizard steps implemented and working
- TypeScript compiles with zero errors
- Build succeeds (mapbox-gl chunk is 1.7 MB — expected)
- Contact form pre-filled with test data for development (remove before production)
- API function written but not yet tested (needs Azure SWA CLI or deployment)
- No git repo initialized yet
- Mapbox token: default public token in `.env.local`

## Documentation

Detailed docs live in `docs/`:
- `docs/tenancy.md` — Tenant system, config schema, theming, where tenancy affects the app
- `docs/mapping.md` — Geocoding, satellite map, polygon drawing, measurements, data flow
- `docs/technologies-used.md` — All libraries, architecture decisions, file structure, state management, component tree
- `docs/new-client-deployment.md` — Step-by-step guide to add a new decking company
- `docs/future-to-do.md` — Outstanding work: hosting, API improvements, UI polish, testing
