import type { TenantConfig } from '../types/tenant'
import type { DeckMeasurements, DeckOptions } from '../types/estimate'

export interface PriceRange {
  low: number
  high: number
}

function roundTo100(n: number): number {
  return Math.round(n / 100) * 100
}

export function calculatePriceRange(
  pricing: TenantConfig['pricing'],
  measurements: DeckMeasurements,
  options: DeckOptions
): PriceRange | null {
  if (!pricing) return null

  const materialPricing = pricing.materials[options.material]
  const railingPricing = pricing.railings[options.railing]
  const heightPricing = pricing.deckHeights[options.deckHeight]
  if (!materialPricing || !railingPricing || !heightPricing) return null

  const perimeterFt = measurements.edges.reduce((sum, e) => sum + e.lengthFt, 0)

  const materialCost = measurements.areaSqFt * materialPricing.perSqFt
  const railingCost = perimeterFt * railingPricing.perLinFt
  const subtotal = (materialCost + railingCost) * heightPricing.multiplier
  const total = subtotal + (options.stairs ? heightPricing.stairsFlat : 0)

  return {
    low: roundTo100(total),
    high: roundTo100(total * (1 + pricing.spreadPercent / 100)),
  }
}
