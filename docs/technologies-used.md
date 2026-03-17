# Technologies Used

## Frontend (src/)

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | ^19.2.4 | UI framework |
| **TypeScript** | ~5.9.3 | Static typing |
| **Vite** | ^7.3.1 | Build tool and dev server |
| **@vitejs/plugin-react** | ^5.2.0 | React Fast Refresh and JSX transform for Vite |
| **Tailwind CSS** | ^4.2.1 | Utility-first CSS framework |
| **@tailwindcss/vite** | ^4.2.1 | Tailwind CSS integration as a Vite plugin |

### Mapping & Geospatial

| Technology | Version | Purpose |
|------------|---------|---------|
| **mapbox-gl** | ^3.20.0 | WebGL-based interactive map renderer. Provides satellite imagery, vector tiles, and map controls |
| **react-map-gl** | ^8.1.0 | React bindings for Mapbox GL JS. Used via `react-map-gl/mapbox` subpath import |
| **@mapbox/mapbox-gl-draw** | ^1.5.1 | Drawing tools plugin for Mapbox GL. Provides polygon drawing mode with vertex editing |
| **@turf/turf** | ^7.3.4 | Geospatial analysis library. Used for calculating edge lengths (feet), polygon area (sq ft), and edge midpoints for label placement |

### Forms & Validation

| Technology | Version | Purpose |
|------------|---------|---------|
| **react-hook-form** | ^7.71.2 | Performant form state management with minimal re-renders |
| **@hookform/resolvers** | ^5.2.2 | Connects Zod schemas to react-hook-form for validation |
| **zod** | ^4.3.6 | Schema validation library. Used for form validation (ContactStep, OptionsStep) and tenant config validation |

### Linting

| Technology | Version | Purpose |
|------------|---------|---------|
| **ESLint** | ^9.39.4 | JavaScript/TypeScript linting |
| **eslint-plugin-react-hooks** | ^7.0.1 | Enforces React Hooks rules |
| **eslint-plugin-react-refresh** | ^0.5.2 | Validates components for React Fast Refresh compatibility |
| **typescript-eslint** | ^8.56.1 | TypeScript-specific ESLint rules |

### Type Definitions

| Technology | Version | Purpose |
|------------|---------|---------|
| **@types/mapbox__mapbox-gl-draw** | ^1.4.9 | TypeScript types for mapbox-gl-draw |
| **@types/react** | ^19.2.14 | TypeScript types for React |
| **@types/react-dom** | ^19.2.3 | TypeScript types for React DOM |
| **@types/node** | ^24.12.0 | TypeScript types for Node.js |

## Backend (api/)

| Technology | Version | Purpose |
|------------|---------|---------|
| **Resend** | ^4.0.0 | Email delivery API. Sends estimate request emails to decking companies |

## External Services

| Service | Purpose | Free Tier |
|---------|---------|-----------|
| **Mapbox** | Map tiles, satellite imagery, geocoding API | 200,000 tile requests/month |
| **Resend** | Transactional email delivery | 3,000 emails/month |
| **Azure Static Web Apps** | Hosting (SPA + serverless functions) | 100 GB bandwidth, 1M function executions/month |

## Key Architecture Decisions

- **react-map-gl v8** requires subpath imports (`react-map-gl/mapbox`) — this is not a legacy pattern, it's the v8 API
- **Vite 7** is used instead of Vite 8 because `@tailwindcss/vite` does not yet support Vite 8's peer dependency
- **Zod v4** is used for both client-side form validation and tenant config validation, providing a single validation approach across the app
- **No routing library** — the app is a single-page wizard flow; step navigation is handled by React state (useReducer), not URL routes. The only URL-based logic is tenant slug extraction
- **React Context + useReducer** for state — chosen over Zustand or Redux because the app is a single linear wizard. All state lives in one `EstimatorContext` with a `wizardReducer`
- **No component library** — custom `Button`, `Input`, and `Select` components in `src/components/ui/` for full control over styling and tenant theming
- **Tailwind CSS v4** uses `@theme` directives in CSS rather than a `tailwind.config.ts` for custom colors. Tenant colors are injected as CSS custom properties at runtime

## Project File Structure

```
deck-estimator/
├── api/                              # Azure Functions (serverless backend)
│   ├── submit/
│   │   ├── function.json             # HTTP trigger config (POST only, anonymous auth)
│   │   └── index.ts                  # Request handler: validate → send email via Resend
│   ├── host.json                     # Azure Functions runtime config
│   ├── package.json                  # Server-side deps (resend only)
│   └── tsconfig.json                 # Server-side TypeScript config (CommonJS output)
├── src/
│   ├── main.tsx                      # Entry point: ReactDOM.createRoot
│   ├── App.tsx                       # Loads tenant, wraps in EstimatorProvider + Shell
│   ├── index.css                     # Tailwind imports, mapbox CSS, tenant theme vars
│   ├── vite-env.d.ts                 # Vite client type declarations
│   ├── config/
│   │   ├── tenants/
│   │   │   └── acme-decks.json       # Example tenant config
│   │   ├── tenant.schema.ts          # Zod schema for tenant config validation
│   │   └── loadTenant.ts             # Resolves tenant from URL slug, applies theme
│   ├── context/
│   │   └── EstimatorContext.tsx       # React Context + useReducer for wizard state
│   ├── hooks/
│   │   ├── useTenant.ts              # Shorthand hook for tenant config
│   │   ├── useMapDraw.ts             # (Placeholder) Draw lifecycle management
│   │   └── useGeocoder.ts            # Debounced Mapbox geocoding search
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx            # Tenant logo + company name
│   │   │   ├── StepIndicator.tsx     # 5-step progress bar with numbers/checkmarks
│   │   │   └── Shell.tsx             # Page wrapper: Header + StepIndicator + content
│   │   ├── wizard/
│   │   │   ├── Wizard.tsx            # Step router (switch on currentStep) + submitted state
│   │   │   ├── ContactStep.tsx       # Step 1: name, email, phone form
│   │   │   ├── AddressStep.tsx       # Step 2: address search + satellite map
│   │   │   ├── DrawStep.tsx          # Step 3: polygon drawing + measurements
│   │   │   ├── OptionsStep.tsx       # Step 4: material, railing, height selects
│   │   │   └── ReviewStep.tsx        # Step 5: summary + submit button
│   │   ├── map/
│   │   │   ├── MapView.tsx           # Controlled satellite map wrapper
│   │   │   ├── DrawControl.tsx       # mapbox-gl-draw registered via useControl
│   │   │   ├── MeasurementOverlay.tsx # GeoJSON symbol layer for edge length labels
│   │   │   └── AddressSearch.tsx     # Autocomplete input with geocoding results dropdown
│   │   └── ui/
│   │       ├── Button.tsx            # Primary/secondary button with tenant color support
│   │       ├── Input.tsx             # Labeled text input with error display
│   │       └── Select.tsx            # Labeled dropdown with error display
│   ├── lib/
│   │   ├── measurements.ts          # calcMeasurements(): edge lengths + area from GeoJSON
│   │   ├── geocoder.ts              # searchAddress(): Mapbox Geocoding API wrapper
│   │   ├── submitEstimate.ts        # POST to /api/submit with estimate data
│   │   └── formatEmail.ts           # (Placeholder) HTML email template builder
│   └── types/
│       ├── tenant.ts                # TenantConfig type (inferred from Zod schema)
│       ├── estimate.ts              # ContactInfo, AddressInfo, DeckMeasurements, DeckOptions, EstimateData
│       └── wizard.ts                # WizardStep, WizardState, WizardAction (reducer types)
├── public/
│   └── tenants/                     # Static tenant assets (logos)
├── staticwebapp.config.json         # Azure SWA routing: SPA fallback, exclude /api and /assets
├── .env.local                       # VITE_MAPBOX_TOKEN (client), RESEND_API_KEY (server)
├── .env.example                     # Template for .env.local
├── index.html                       # SPA entry HTML
├── package.json                     # Frontend dependencies and scripts
├── tsconfig.json                    # Root TS config (references app and node configs)
├── tsconfig.app.json                # Frontend TS config (ES2023, bundler resolution, JSX)
├── tsconfig.node.json               # Node/Vite config TS settings
├── vite.config.ts                   # Vite config: React plugin + Tailwind plugin
└── eslint.config.js                 # ESLint flat config
```

## State Management Details

The app uses a single React Context (`EstimatorContext`) with `useReducer`. The state shape:

```typescript
interface WizardState {
  currentStep: 1 | 2 | 3 | 4 | 5
  contact: { name: string; email: string; phone: string }
  address: { formatted: string; coordinates: [lng, lat] } | null
  polygon: GeoJSON.Feature<Polygon> | null
  measurements: { edges: { midpoint: [lng, lat]; lengthFt: number }[]; areaSqFt: number } | null
  options: { material: string; railing: string; deckHeight: string }
  submitting: boolean
  submitted: boolean
  error: string | null
}
```

Actions dispatched by step components:

| Action | Dispatched By | Effect |
|--------|---------------|--------|
| `SET_CONTACT` | ContactStep | Stores name, email, phone |
| `SET_ADDRESS` | AddressStep | Stores formatted address + coordinates |
| `SET_POLYGON` | DrawStep | Stores GeoJSON polygon + calculated measurements together |
| `SET_OPTIONS` | OptionsStep | Stores material, railing, deckHeight IDs |
| `NEXT_STEP` | All steps (Next button) | Increments currentStep (max 5) |
| `PREV_STEP` | Steps 2-5 (Back button) | Decrements currentStep (min 1) |
| `SUBMIT_START` | ReviewStep | Sets submitting=true, clears error |
| `SUBMIT_SUCCESS` | ReviewStep | Sets submitted=true, submitting=false |
| `SUBMIT_ERROR` | ReviewStep | Sets error message, submitting=false |

## Component Tree

```
<App>
  └─ <EstimatorProvider>          (context: state + dispatch + tenant)
     └─ <Shell>                   (header + step indicator + main area)
        ├─ <Header>               (tenant logo + name)
        ├─ <StepIndicator>        (5 numbered circles with labels)
        └─ <Wizard>               (renders current step or submitted message)
           ├─ <ContactStep>       (react-hook-form + Zod)
           ├─ <AddressStep>       (AddressSearch + MapView)
           ├─ <DrawStep>          (Map + DrawControl + MeasurementOverlay)
           ├─ <OptionsStep>       (react-hook-form + tenant selects)
           └─ <ReviewStep>        (summary + submit)
```

## Submission Flow

1. User clicks "Submit Estimate Request" on ReviewStep
2. `SUBMIT_START` dispatched → button shows "Submitting...", both buttons disabled
3. `submitEstimate()` sends POST to `/api/submit` with JSON body containing `tenantSlug`, contact, address, polygon, measurements, and options
4. Azure Function receives request → looks up tenant email → builds HTML email → sends via Resend SDK
5. On success: `SUBMIT_SUCCESS` → Wizard renders "Estimate Submitted!" confirmation page, step indicator hidden
6. On failure: `SUBMIT_ERROR` → red error banner shown on ReviewStep, buttons re-enabled

## Email Format

The HTML email sent to the decking company includes:
- Contact info (name, email, phone)
- Property address
- Deck dimensions: total area in sq ft + each side length
- Selected specifications: material ID, railing ID, deck height ID
- Google Maps link to the property coordinates
