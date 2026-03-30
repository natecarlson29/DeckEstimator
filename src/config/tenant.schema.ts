import { z } from 'zod'

const materialSchema = z.object({
  id: z.string(),
  label: z.string(),
  category: z.enum(['composite', 'wood']),
  image: z.string().optional(),
})

const railingSchema = z.object({
  id: z.string(),
  label: z.string(),
  image: z.string().optional(),
})

const deckHeightSchema = z.object({
  id: z.string(),
  label: z.string(),
})

const pricingSchema = z.object({
  spreadPercent: z.number().min(0).max(100),
  materials: z.record(z.string(), z.object({ perSqFt: z.number().nonnegative() })),
  railings: z.record(z.string(), z.object({ perLinFt: z.number().nonnegative() })),
  deckHeights: z.record(z.string(), z.object({
    multiplier: z.number().min(1),
    stairsFlat: z.number().nonnegative(),
  })),
})

export const tenantSchema = z.object({
  slug: z.string(),
  companyName: z.string(),
  logo: z.string(),
  theme: z.object({
    primaryColor: z.string(),
    accentColor: z.string(),
  }),
  emailRecipient: z.string().email(),
  materials: z.array(materialSchema).min(1),
  railings: z.array(railingSchema).min(1),
  deckHeights: z.array(deckHeightSchema).min(1),
  pricing: pricingSchema.optional(),
})
