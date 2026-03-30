# New Client Deployment

This guide covers every step needed to add a new decking company to the Deck Estimator.

## Step 1: Prepare the Company's Assets

Gather from the client:
- **Logo image** (PNG or SVG recommended, transparent background)
- **Brand colors** (primary color for buttons/active states, accent color for highlights)
- **Email address** where estimate requests should be sent
- **Deck materials** they offer (each needs an ID, display label, and category of `composite` or `wood`)
- **Railing styles** they offer (each needs an ID and display label)
- **Deck height options** they want to present (each needs an ID and display label)

## Step 2: Add the Logo

Place the company's logo file in:

```
public/tenants/{slug}-logo.png
```

The slug should be URL-safe (lowercase, hyphens instead of spaces). For example, for "Premier Decking" use `premier-decking`.

## Step 3: Create the Tenant Config

Create a new JSON file at:

```
src/config/tenants/{slug}.json
```

Use this template:

```json
{
  "slug": "{slug}",
  "companyName": "{Company Display Name}",
  "logo": "/tenants/{slug}-logo.png",
  "theme": {
    "primaryColor": "{#hex}",
    "accentColor": "{#hex}"
  },
  "emailRecipient": "{email@company.com}",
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
    { "id": "low", "label": "Low (2-4 ft)" },
    { "id": "medium", "label": "Medium (4-8 ft)" },
    { "id": "high", "label": "High (8+ ft)" }
  ]
}
```

### Config Field Details

| Field | Rules |
|-------|-------|
| `slug` | Must match the filename exactly. Lowercase, hyphens only, no spaces. |
| `companyName` | Free text. Displayed in the header. |
| `logo` | Path relative to `public/`. Must start with `/tenants/`. |
| `theme.primaryColor` | 6-digit hex color with `#` prefix. Used for buttons, step indicators, active states. |
| `theme.accentColor` | 6-digit hex color with `#` prefix. Available for highlights. |
| `emailRecipient` | Must be a valid email address. |
| `materials` | At least 1 required. `category` must be `"composite"` or `"wood"`. `id` must be unique within the array. |
| `railings` | At least 1 required. `id` must be unique within the array. |
| `deckHeights` | At least 1 required. `id` must be unique within the array. |

The config is validated at runtime against the Zod schema in `src/config/tenant.schema.ts`. If validation fails, the app will throw an error in the browser console.

## Step 4: Update the API Email Map

Open `api/submit/index.ts` and add the new tenant to the `tenantEmails` map:

```typescript
const tenantEmails: Record<string, string> = {
  'acme-decks': 'quotes@acmedecks.com',
  'premier-decking': 'info@premierdecking.com',  // ← add new entry
}
```

This must match the `slug` and `emailRecipient` from the tenant config.

## Step 4b: Add Pricing (Optional)

Add a `pricing` block to the tenant JSON to enable price estimates on the review page. See `docs/pricing.md` for the full formula and field reference.

```json
"pricing": {
  "spreadPercent": 20,
  "materials": {
    "composite-trex": { "perSqFt": 38 }
  },
  "railings": {
    "aluminum": { "perLinFt": 55 }
  },
  "deckHeights": {
    "ground": { "multiplier": 1.00, "stairsFlat": 800 }
  }
}
```

Every material, railing, and height ID in the arrays above must have a matching entry in the pricing record. If pricing is omitted entirely, the review page simply won't show a price range.

You can also configure pricing via the **Admin Portal** at `/admin/{slug}/` — use the Materials, Railings, Heights, and Pricing tabs.

## Step 4c: Edit Config via Admin Portal (Alternative to Manual Editing)

Instead of editing JSON files by hand, you can use the admin portal:

1. Start the dev server: `npm run dev`
2. Navigate to `http://localhost:5174/DeckEstimator/admin/`
3. Click the tenant card to open the editor
4. Use the tabs to edit branding, materials, railings, heights, and pricing
5. Click **Save Changes** — this writes directly to the JSON file on disk

Changes are immediately reflected in the estimator via Vite hot reload.

## Step 5: Build and Deploy

```bash
npm run build
```

This compiles TypeScript and bundles the app. The new tenant's JSON config is bundled into the JavaScript via Vite's `import.meta.glob`. The logo is copied from `public/tenants/` to the `dist/tenants/` output.

Deploy to Azure Static Web Apps (push to the connected GitHub branch, or manually via the Azure CLI).

## Step 6: Verify

Visit the new tenant's URL:

```
https://yourdomain.com/{slug}/
```

Verify:
- [ ] Header shows the correct company name and logo
- [ ] Brand colors are applied to buttons and step indicators
- [ ] Materials, railings, and heights in Step 4 match what was configured
- [ ] Form submission sends an email to the correct recipient

## File Checklist for a New Client

| File | Action |
|------|--------|
| `public/tenants/{slug}-logo.png` | Add logo image |
| `public/tenants/{slug}/materials/` | Add material images (optional, placeholder shown if missing) |
| `public/tenants/{slug}/railings/` | Add railing images (optional, placeholder shown if missing) |
| `src/config/tenants/{slug}.json` | Create tenant config (or edit via admin at `/admin/{slug}`) |
| `api/submit/index.ts` | Add entry to `tenantEmails` map |

## How the URL Routing Works

Azure Static Web Apps is configured (via `staticwebapp.config.json`) to fall back to `index.html` for all non-API, non-asset routes. This means:

- `yourdomain.com/acme-decks/` → serves `index.html` → React reads `/acme-decks/` from the URL → loads `acme-decks.json`
- `yourdomain.com/premier-decking/` → serves `index.html` → React reads `/premier-decking/` → loads `premier-decking.json`

No server-side routing configuration is needed per tenant. Adding the JSON config file and logo is all that's required on the frontend.

## Local Testing Before Deploying

To test a new tenant locally before deploying:

1. Create the config file and add the logo as described above
2. Start the dev server: `npm run dev`
3. Visit `http://localhost:5174/{slug}/` in your browser
4. Verify the header, colors, and options render correctly
5. Note: the email submission will fail locally unless you have the Azure SWA CLI (`swa start`) running with the API. The frontend wizard flow can still be tested end-to-end up to the submit button.

## Common Mistakes

| Mistake | Symptom | Fix |
|---------|---------|-----|
| Slug in JSON doesn't match filename | Tenant loads but API returns 400 "Unknown tenant" | Ensure `"slug"` field matches the filename exactly |
| Logo path doesn't start with `/tenants/` | Broken image in header | Use `/tenants/{slug}-logo.png` format |
| Forgot to update `tenantEmails` in API | Form submits but email never arrives (500 error) | Add the slug → email mapping to `api/submit/index.ts` |
| Invalid hex color (missing `#`) | Buttons/UI appear with default blue instead of brand color | Use full `#RRGGBB` format |
| Materials array is empty | Zod validation error, app won't render | At least 1 material, 1 railing, and 1 deck height required |
