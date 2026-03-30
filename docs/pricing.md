# Pricing Calculation

How the deck estimate price range is calculated on the Review step.

## Overview

Each tenant can optionally configure a `pricing` block in their tenant config JSON. When present, the Review step displays an estimated cost range (e.g. "$4,500 - $6,200"). When absent, no pricing is shown.

The price range is computed on-the-fly from the tenant's pricing config, the drawn deck measurements, and the user's selected options. It is **not** stored in state or sent to the API — it is display-only.

## Pricing Config Fields

Located in the tenant JSON under `"pricing"`:

| Field | Type | Description |
|-------|------|-------------|
| `spreadPercent` | number (0-100) | How much higher the top of the range is above the base price. E.g. `20` means the high end is 20% above the base. |
| `materials.{id}.perSqFt` | number | Cost per square foot for this material (includes labor + material). |
| `railings.{id}.perLinFt` | number | Cost per linear foot of railing along the deck perimeter. Use `0` for "No Railing". |
| `deckHeights.{id}.multiplier` | number (>= 1.0) | Multiplier applied to the full subtotal. Higher decks cost more due to framing, posts, and engineering. `1.0` = no adjustment. |
| `deckHeights.{id}.stairsFlat` | number | Flat dollar add-on when stairs are selected. Varies by height because taller decks need longer stringers. |

## Formula

```
perimeterFt   = sum of all edge lengths from the drawn polygon
materialCost  = areaSqFt × materials[selectedMaterial].perSqFt
railingCost   = perimeterFt × railings[selectedRailing].perLinFt
subtotal      = (materialCost + railingCost) × deckHeights[selectedHeight].multiplier
if stairs:      subtotal += deckHeights[selectedHeight].stairsFlat

low  = round to nearest $100 (subtotal)
high = round to nearest $100 (subtotal × (1 + spreadPercent / 100))
```

## Worked Example

**Inputs:**
- Deck area: 200 sq ft
- Perimeter: 60 ft (sum of all edge lengths)
- Material: Cedar (`perSqFt: 24`)
- Railing: Cable (`perLinFt: 90`)
- Height: Medium (`multiplier: 1.25`, `stairsFlat: 1600`)
- Stairs: Yes
- Spread: 20%

**Calculation:**
```
materialCost  = 200 × $24         = $4,800
railingCost   = 60 × $90          = $5,400
subtotal      = ($4,800 + $5,400) × 1.25 = $12,750
+ stairs      = $12,750 + $1,600  = $14,350

low  = round($14,350 / 100) × 100 = $14,400
high = round($14,350 × 1.20 / 100) × 100 = $17,200

Displayed: $14,400 - $17,200
```

## Rounding

Both the low and high values are rounded to the nearest $100 to keep the estimate looking clean and professional. This avoids showing oddly precise numbers like "$14,347".

## Graceful Fallback

`calculatePriceRange()` returns `null` in these cases:
- The tenant has no `pricing` config at all (the field is optional)
- A selected option ID (material, railing, or height) is not found in the pricing tables

When `null` is returned, the ReviewStep simply does not render the price range section. No error is shown to the user.

## Code Location

- **Calculation**: `src/lib/pricing.ts` — pure function, no React dependencies
- **Display**: `src/components/wizard/ReviewStep.tsx` — calls `calculatePriceRange()` and renders the result
- **Schema**: `src/config/tenant.schema.ts` — Zod validation for the pricing config
- **Config**: `src/config/tenants/{slug}.json` — per-tenant pricing data
