# Admin Portal — Implementation Reference

This document is the design reference for building the self-service admin portal. It covers architecture, infrastructure, API design, UI structure, and migration path. This is a Phase 2 feature — not yet implemented.

## Architecture Decision

**The admin portal lives in the same Azure Static Web App** as the customer-facing estimator, at the `/admin` route.

### Why not a separate app?

- **Azure SWA built-in auth** provides route-level role protection with 3 lines of config — no separate auth infrastructure needed
- **Shared TypeScript types** — the admin uses the same `TenantConfig` type, Zod schemas, and pricing types. A separate app would duplicate all of this.
- **Single deployment pipeline** — one `npm run build`, one Azure resource, one CI/CD config
- **Shared API functions** — admin endpoints live alongside the existing `/api/submit` function in the same `/api` directory

### Route structure

| Route | Auth | Purpose |
|-------|------|---------|
| `/{tenant-slug}/` | Public | Customer-facing estimator wizard |
| `/admin/` | Authenticated (any admin role) | Tenant list dashboard |
| `/admin/{tenant-slug}/` | Authenticated (`admin-{slug}` role) | Tenant config editor |

---

## Azure Infrastructure

### Cosmos DB (serverless, NoSQL)

- **Why Cosmos DB**: Tenant config is already a JSON document. Serverless tier has no idle cost (pay per request unit). Schema evolution is trivial — just add fields to the document.
- **Why not Azure SQL**: Requires a managed instance with minimum ~$15-50/month idle cost. JSON nesting is awkward in relational tables.
- **Why not Table Storage**: Limited query capability, no document nesting. Tenant config with nested arrays doesn't fit.

**Setup:**
- Database: `deckestimator`
- Container: `tenants`
- Partition key: `/slug`
- Each document is the full tenant config (same shape as current JSON files) plus metadata:

```json
{
  "slug": "acme-decks",
  "companyName": "Acme Decks",
  "logo": "https://{cdn}/tenants/acme-decks/logo.png",
  "theme": { "primaryColor": "#2563eb", "accentColor": "#f59e0b" },
  "emailRecipient": "quotes@acmedecks.com",
  "materials": [...],
  "railings": [...],
  "deckHeights": [...],
  "pricing": {...},
  "updatedAt": "2026-03-28T12:00:00Z",
  "updatedBy": "admin@acmedecks.com"
}
```

### Blob Storage

- **Purpose**: Tenant images (logos, material photos, railing photos)
- **Structure**: Single storage account, one container, organized by tenant:

```
tenants/
  acme-decks/
    logo.png
    materials/
      composite-trex.jpg
      cedar.jpg
    railings/
      aluminum.jpg
      cable.jpg
  other-tenant/
    ...
```

- Enable **Azure CDN** in front of Blob Storage for fast image delivery
- Tenant config in Cosmos DB stores full CDN URLs for each image
- The SWA already excludes `/tenants/*` from navigation fallback (in `staticwebapp.config.json`), so no routing conflicts

### Authentication

**Azure SWA built-in auth** — no external identity provider (Auth0, etc.) required.

- **Identity providers**: Azure AD, GitHub, or Google (configurable in SWA)
- **Custom roles**: Each tenant admin gets a role like `admin-acme-decks`
- **Role assignment**: Via Azure portal or a custom role assignment API
- **How it works**: SWA injects `x-ms-client-principal` header on all requests. API functions decode this base64 JWT to get the user's roles, then verify the caller has the correct `admin-{slug}` role before allowing reads/writes.

**`staticwebapp.config.json` additions:**
```json
{
  "routes": [
    {
      "route": "/admin/*",
      "allowedRoles": ["authenticated"]
    }
  ],
  "responseOverrides": {
    "401": {
      "redirect": "/.auth/login/aad",
      "statusCode": 302
    }
  }
}
```

---

## API Endpoints

All endpoints are Azure Functions in the `/api` directory.

### Public

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/tenants/{slug}/config` | Returns tenant config for the frontend. Replaces `import.meta.glob` once all tenants are in Cosmos DB. |

**Response:** Full `TenantConfig` JSON (same shape the frontend already expects).

### Admin (auth required)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/admin/tenants` | List all tenant slugs and company names |
| `GET` | `/api/admin/tenants/{slug}` | Get full tenant config document |
| `PUT` | `/api/admin/tenants/{slug}` | Replace tenant config document |
| `POST` | `/api/admin/tenants/{slug}/logo` | Upload logo image → Blob Storage → return CDN URL |
| `POST` | `/api/admin/tenants/{slug}/assets/{type}/{id}` | Upload material/railing image. `type` is `materials` or `railings`. |

**Auth verification** (all admin endpoints):
1. Read `x-ms-client-principal` header
2. Base64-decode to get `{ identityProvider, userId, userDetails, userRoles }`
3. Verify `userRoles` contains `admin-{slug}` (or a super-admin role)
4. Reject with 403 if unauthorized

**Image upload flow:**
1. Client sends `POST /api/admin/tenants/{slug}/assets/materials/cedar` with image in request body (multipart/form-data)
2. API function uploads to Blob Storage at `tenants/{slug}/materials/cedar.jpg`
3. Returns the CDN URL: `https://{cdn}/tenants/{slug}/materials/cedar.jpg`
4. Client updates the tenant config to reference this URL, then `PUT`s the full config

---

## Admin UI

### Pages

**1. Tenant List** (`/admin/`)
- Grid of cards showing each tenant's logo, name, and primary color
- Click a card to open the tenant editor
- Super-admin only: button to create a new tenant

**2. Tenant Editor** (`/admin/{slug}/`)
- Tabbed form with auto-save or explicit Save button
- Tabs:

| Tab | Fields |
|-----|--------|
| **Branding** | Company name, logo upload, primary color picker, accent color picker |
| **Materials** | CRUD list — each row: image upload, label, category dropdown (composite/wood), `perSqFt` price input |
| **Railings** | CRUD list — each row: image upload, label, `perLinFt` price input |
| **Heights** | CRUD list — each row: label, `multiplier` input, `stairsFlat` price input |
| **Pricing** | `spreadPercent` slider (0-100%), email recipient input |

**3. Image Uploader** (reusable component)
- Drag-and-drop or click to browse
- Shows preview after upload
- Calls the appropriate `/api/admin/tenants/{slug}/assets/...` endpoint
- Returns the CDN URL to the parent form

### Component structure

```
src/admin/
  AdminLayout.tsx          — shell with nav, auth guard
  TenantList.tsx           — grid of tenant cards
  TenantEditor.tsx         — tabbed form container
  tabs/
    BrandingTab.tsx         — name, logo, colors
    MaterialsTab.tsx        — CRUD list for materials
    RailingsTab.tsx         — CRUD list for railings
    HeightsTab.tsx          — CRUD list for heights
    PricingTab.tsx          — spread %, email
  components/
    ImageUploader.tsx       — drag-drop upload component
    CrudList.tsx            — reusable add/edit/remove list
    ColorPicker.tsx         — theme color selector
```

---

## Migration Path

### Phase 1.5: Dual-source config loading (bridge)

Update `src/config/loadTenant.ts` to try fetching from the API first, with static JSON as fallback:

```typescript
export async function loadTenant(): Promise<TenantConfig> {
  const slug = getSlugFromUrl()

  // Try dynamic config first (from Cosmos DB via API)
  try {
    const res = await fetch(`/api/tenants/${slug}/config`)
    if (res.ok) {
      const config = tenantSchema.parse(await res.json())
      applyTheme(config.theme)
      return config
    }
  } catch { /* fall through to static */ }

  // Fall back to static JSON (bundled at build time)
  const key = `./tenants/${slug}.json`
  const mod = tenantModules[key] as { default: unknown } | undefined
  // ... existing static loading logic
}
```

This lets tenants migrate to the database one at a time without breaking tenants still on static files.

**Note**: `loadTenant` becomes async. `App.tsx` will need to handle the loading state (e.g. a loading spinner while the config loads).

### Phase 2: Full implementation order

| Phase | Work | Estimated effort |
|-------|------|-----------------|
| **2A** | Blob Storage — create account, move `public/tenants/` images, update tenant JSON image paths to CDN URLs | 1 day |
| **2B** | Cosmos DB — provision, write seed script from existing JSON, implement `GET /api/tenants/{slug}/config`, update `loadTenant.ts` to dual-source | 1 day |
| **2C** | Admin API — implement all `/api/admin/*` functions with Cosmos DB read/write and Blob Storage upload, configure SWA auth | 2-3 days |
| **2D** | Admin UI — build all pages, tabs, image uploader, wire to API, test auth flows | 3-5 days |
| **2E** | Cutover — verify all tenants live from Cosmos DB, remove `import.meta.glob` fallback, delete static JSON files | 0.5 days |

### Key invariant

The frontend always consumes a typed `TenantConfig` object. The source of that object (static bundle vs API fetch) is an implementation detail inside `loadTenant.ts`. **No other component needs to change** — ReviewStep, OptionsStep, DrawStep, and all UI components work identically regardless of where the config came from.
