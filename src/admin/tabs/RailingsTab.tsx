import type { TenantConfig } from '../../types/tenant'

interface Props {
  config: TenantConfig
  onChange: (config: TenantConfig) => void
}

function toId(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export function RailingsTab({ config, onChange }: Props) {
  const pricing = config.pricing

  const updateRailing = (index: number, fields: Partial<TenantConfig['railings'][0]>) => {
    const railings = config.railings.map((r, i) => (i === index ? { ...r, ...fields } : r))
    onChange({ ...config, railings })
  }

  const updateRailingPrice = (id: string, perLinFt: number) => {
    if (!pricing) return
    onChange({
      ...config,
      pricing: {
        ...pricing,
        railings: { ...pricing.railings, [id]: { perLinFt } },
      },
    })
  }

  const addRailing = () => {
    const label = `New Railing ${config.railings.length + 1}`
    const id = toId(label)
    const railings = [...config.railings, { id, label }]
    const updatedPricing = pricing
      ? { ...pricing, railings: { ...pricing.railings, [id]: { perLinFt: 0 } } }
      : undefined
    onChange({ ...config, railings, pricing: updatedPricing })
  }

  const removeRailing = (index: number) => {
    const removed = config.railings[index]
    const railings = config.railings.filter((_, i) => i !== index)
    const updatedPricing = pricing
      ? { ...pricing, railings: Object.fromEntries(Object.entries(pricing.railings).filter(([k]) => k !== removed.id)) }
      : undefined
    onChange({ ...config, railings, pricing: updatedPricing })
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[1fr_auto_auto_auto] gap-2 text-xs font-medium text-gray-500 uppercase px-1">
        <span>Label</span>
        <span>$/lin ft</span>
        <span>Image Path</span>
        <span />
      </div>
      {config.railings.map((r, i) => (
        <div key={i} className="grid grid-cols-[1fr_auto_auto_auto] gap-2 items-center">
          <input
            value={r.label}
            onChange={e => updateRailing(i, { label: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
          <input
            type="number"
            min="0"
            step="0.5"
            value={pricing?.railings[r.id]?.perLinFt ?? ''}
            onChange={e => updateRailingPrice(r.id, parseFloat(e.target.value) || 0)}
            className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="0"
          />
          <input
            value={r.image ?? ''}
            onChange={e => updateRailing(i, { image: e.target.value || undefined })}
            className="w-48 px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono"
            placeholder="/tenants/..."
          />
          <button
            onClick={() => confirm(`Remove "${r.label}"?`) && removeRailing(i)}
            className="px-3 py-2 text-red-500 hover:text-red-700 text-sm cursor-pointer"
          >
            Remove
          </button>
        </div>
      ))}
      <button
        onClick={addRailing}
        className="px-4 py-2 text-sm font-medium text-gray-600 border border-dashed border-gray-300 rounded-lg hover:border-gray-400 hover:text-gray-800 transition-colors cursor-pointer"
      >
        + Add Railing
      </button>
    </div>
  )
}
