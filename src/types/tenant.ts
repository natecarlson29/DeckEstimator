import type { z } from 'zod'
import type { tenantSchema } from '../config/tenant.schema'

export type TenantConfig = z.infer<typeof tenantSchema>
