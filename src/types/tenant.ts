import type { z } from 'zod'
import type { tenantSchema } from '../config/tenant.schema'

export type TenantConfig = z.infer<typeof tenantSchema>

export interface TenantMaterial {
  id: string
  label: string
  category: 'composite' | 'wood'
}

export interface TenantRailing {
  id: string
  label: string
}

export interface TenantDeckHeight {
  id: string
  label: string
}
