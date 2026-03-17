import { z } from 'zod'

const materialSchema = z.object({
  id: z.string(),
  label: z.string(),
  category: z.enum(['composite', 'wood']),
})

const railingSchema = z.object({
  id: z.string(),
  label: z.string(),
})

const deckHeightSchema = z.object({
  id: z.string(),
  label: z.string(),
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
})
