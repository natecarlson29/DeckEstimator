import { tenantSchema } from './tenant.schema'
import type { TenantConfig } from '../types/tenant'

const tenantModules = import.meta.glob('./tenants/*.json', { eager: true })

function adjustColor(hex: string, amount: number): string {
  const num = parseInt(hex.replace('#', ''), 16)
  const r = Math.max(0, Math.min(255, (num >> 16) + amount))
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amount))
  const b = Math.max(0, Math.min(255, (num & 0x0000ff) + amount))
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

function applyTheme(theme: TenantConfig['theme']) {
  const root = document.documentElement
  root.style.setProperty('--tenant-primary', theme.primaryColor)
  root.style.setProperty('--tenant-primary-hover', adjustColor(theme.primaryColor, -20))
  root.style.setProperty('--tenant-accent', theme.accentColor)
}

export function loadTenant(): TenantConfig {
  // Strip the Vite base path (e.g., /DeckEstimator/) before extracting the tenant slug
  const basePath = import.meta.env.BASE_URL // e.g., "/DeckEstimator/" or "/"
  const path = window.location.pathname.startsWith(basePath)
    ? window.location.pathname.slice(basePath.length)
    : window.location.pathname
  const slug = path.split('/').filter(Boolean)[0] || 'acme-decks'

  const key = `./tenants/${slug}.json`
  const mod = tenantModules[key] as { default: unknown } | undefined

  if (!mod) {
    console.warn(`Tenant "${slug}" not found, falling back to acme-decks`)
    const fallback = tenantModules['./tenants/acme-decks.json'] as { default: unknown }
    const config = tenantSchema.parse(fallback.default)
    applyTheme(config.theme)
    return config
  }

  const config = tenantSchema.parse(mod.default)
  applyTheme(config.theme)
  return config
}
