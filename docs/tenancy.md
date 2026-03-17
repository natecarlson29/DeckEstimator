# Tenancy

The Deck Estimator is a multi-tenant application. Each decking company gets their own branded experience through a tenant configuration file, without separate deployments.

## How Tenant Resolution Works

The tenant is determined by the **first segment of the URL path**:

```
https://deckestimator.com/acme-decks/   → loads acme-decks tenant
https://deckestimator.com/premier-decks/ → loads premier-decks tenant
```

This is handled in `src/config/loadTenant.ts`:
1. Extracts the slug from `window.location.pathname.split('/').filter(Boolean)[0]`
2. Looks up a matching JSON config file via Vite's `import.meta.glob('./tenants/*.json')`
3. Validates the config against the Zod schema in `src/config/tenant.schema.ts`
4. Falls back to `acme-decks` if the slug is not found or the URL has no slug

## Tenant Config File

Each tenant has a JSON file at `src/config/tenants/{slug}.json`. The schema is defined in `src/config/tenant.schema.ts` and requires:

| Field | Type | Description |
|-------|------|-------------|
| `slug` | string | URL-safe identifier, must match the filename |
| `companyName` | string | Displayed in the header |
| `logo` | string | Path to logo image in `public/tenants/` |
| `theme.primaryColor` | string (hex) | Primary brand color (buttons, active states) |
| `theme.accentColor` | string (hex) | Accent color |
| `emailRecipient` | string (email) | Where estimate emails are sent |
| `materials` | array | Deck material options (each has `id`, `label`, `category: "composite" \| "wood"`) |
| `railings` | array | Railing options (each has `id`, `label`) |
| `deckHeights` | array | Height options (each has `id`, `label`) |

### Example: `src/config/tenants/acme-decks.json`

```json
{
  "slug": "acme-decks",
  "companyName": "Acme Decks",
  "logo": "/tenants/acme-decks-logo.png",
  "theme": {
    "primaryColor": "#2563eb",
    "accentColor": "#f59e0b"
  },
  "emailRecipient": "quotes@acmedecks.com",
  "materials": [
    { "id": "composite-trex", "label": "Trex Composite", "category": "composite" },
    { "id": "pressure-treated", "label": "Pressure-Treated Pine", "category": "wood" }
  ],
  "railings": [
    { "id": "aluminum", "label": "Aluminum Balusters" },
    { "id": "none", "label": "No Railing" }
  ],
  "deckHeights": [
    { "id": "ground", "label": "Ground Level (0-2 ft)" },
    { "id": "high", "label": "High (8+ ft)" }
  ]
}
```

## Where Tenancy Affects the App

| Area | How Tenancy Is Used | File |
|------|---------------------|------|
| **Header** | Displays `companyName` and `logo` | `src/components/layout/Header.tsx` |
| **Theming** | `primaryColor` and `accentColor` are set as CSS custom properties on `<html>`, consumed by Tailwind via `--tenant-primary` and `--tenant-accent` | `src/config/loadTenant.ts`, `src/index.css` |
| **Options Step** | The material, railing, and height dropdowns are populated from the tenant config arrays | `src/components/wizard/OptionsStep.tsx` |
| **Email Submission** | `emailRecipient` determines who receives the estimate email. The `slug` is sent to the API to look up the recipient. | `api/submit/index.ts` |
| **Review Step** | Selected option IDs are resolved to labels using the tenant config arrays | `src/components/wizard/ReviewStep.tsx` |

## Theming System

When a tenant is loaded, `loadTenant.ts` calls `applyTheme()` which sets three CSS custom properties on `<html>`:

- `--tenant-primary` → the primary color
- `--tenant-primary-hover` → a slightly darker variant (computed by shifting the color -20)
- `--tenant-accent` → the accent color

These are mapped to Tailwind colors in `src/index.css` via `@theme`:

```css
@theme {
  --color-primary: var(--tenant-primary, #2563eb);
  --color-primary-hover: var(--tenant-primary-hover, #1d4ed8);
  --color-accent: var(--tenant-accent, #f59e0b);
}
```

This means any component using `bg-primary`, `text-primary`, `bg-accent`, etc. will automatically use the tenant's brand colors.

## Tenant Config Validation

The Zod schema at `src/config/tenant.schema.ts` enforces the following rules at runtime:

- `slug`, `companyName`, `logo` — required strings
- `theme.primaryColor`, `theme.accentColor` — required strings (hex format not enforced by schema, but expected by the theming logic)
- `emailRecipient` — required, must be a valid email (Zod `.email()`)
- `materials` — array of `{ id: string, label: string, category: "composite" | "wood" }`, minimum 1 item
- `railings` — array of `{ id: string, label: string }`, minimum 1 item
- `deckHeights` — array of `{ id: string, label: string }`, minimum 1 item

If a tenant config fails validation, `tenantSchema.parse()` throws a `ZodError` which will appear in the browser console. The app will not render.

## Fallback Behavior

If the URL slug does not match any tenant config file:
1. A warning is logged: `Tenant "{slug}" not found, falling back to acme-decks`
2. The `acme-decks.json` config is loaded instead
3. The app renders normally with the Acme Decks branding

If there is no slug in the URL at all (e.g., visiting the root `/`), it also defaults to `acme-decks`.

## API-Side Tenant Handling

The Azure Function at `api/submit/index.ts` has a `tenantEmails` map that must be kept in sync with the tenant config files. When a submission comes in, it uses the `tenantSlug` from the request body to look up the email recipient. If the slug is not found, it returns a 400 error.

**Important:** When adding a new tenant, you must update both:
1. `src/config/tenants/{slug}.json` (frontend)
2. The `tenantEmails` map in `api/submit/index.ts` (backend)

## Tenant-Specific Files Summary

| File | Purpose |
|------|---------|
| `src/config/tenants/{slug}.json` | Frontend config: branding, options, email |
| `public/tenants/{slug}-logo.png` | Logo image served as a static asset |
| `api/submit/index.ts` (`tenantEmails` map) | Backend email routing |
