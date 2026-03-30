import type { TenantConfig } from '../../types/tenant'

interface Props {
  config: TenantConfig
  onChange: (config: TenantConfig) => void
}

function toId(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export function MaterialsTab({ config, onChange }: Props) {
  const pricing = config.pricing

  const updateMaterial = (index: number, fields: Partial<TenantConfig['materials'][0]>) => {
    const materials = config.materials.map((m, i) => (i === index ? { ...m, ...fields } : m))
    onChange({ ...config, materials })
  }

  const updateMaterialPrice = (id: string, perSqFt: number) => {
    if (!pricing) return
    onChange({
      ...config,
      pricing: {
        ...pricing,
        materials: { ...pricing.materials, [id]: { perSqFt } },
      },
    })
  }

  const addMaterial = () => {
    const label = `New Material ${config.materials.length + 1}`
    const id = toId(label)
    const materials = [...config.materials, { id, label, category: 'composite' as const }]
    const updatedPricing = pricing
      ? { ...pricing, materials: { ...pricing.materials, [id]: { perSqFt: 0 } } }
      : undefined
    onChange({ ...config, materials, pricing: updatedPricing })
  }

  const removeMaterial = (index: number) => {
    const removed = config.materials[index]
    const materials = config.materials.filter((_, i) => i !== index)
    const updatedPricing = pricing
      ? { ...pricing, materials: Object.fromEntries(Object.entries(pricing.materials).filter(([k]) => k !== removed.id)) }
      : undefined
    onChange({ ...config, materials, pricing: updatedPricing })
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[1fr_1fr_auto_auto_auto] gap-2 text-xs font-medium text-gray-500 uppercase px-1">
        <span>Label</span>
        <span>Category</span>
        <span>$/sq ft</span>
        <span>Image Path</span>
        <span />
      </div>
      {config.materials.map((m, i) => (
        <div key={i} className="grid grid-cols-[1fr_1fr_auto_auto_auto] gap-2 items-center">
          <input
            value={m.label}
            onChange={e => updateMaterial(i, { label: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
          <select
            value={m.category}
            onChange={e => updateMaterial(i, { category: e.target.value as 'composite' | 'wood' })}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
          >
            <option value="composite">Composite</option>
            <option value="wood">Wood</option>
          </select>
          <input
            type="number"
            min="0"
            step="0.5"
            value={pricing?.materials[m.id]?.perSqFt ?? ''}
            onChange={e => updateMaterialPrice(m.id, parseFloat(e.target.value) || 0)}
            className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="0"
          />
          <input
            value={m.image ?? ''}
            onChange={e => updateMaterial(i, { image: e.target.value || undefined })}
            className="w-48 px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono"
            placeholder="/tenants/..."
          />
          <button
            onClick={() => confirm(`Remove "${m.label}"?`) && removeMaterial(i)}
            className="px-3 py-2 text-red-500 hover:text-red-700 text-sm cursor-pointer"
          >
            Remove
          </button>
        </div>
      ))}
      <button
        onClick={addMaterial}
        className="px-4 py-2 text-sm font-medium text-gray-600 border border-dashed border-gray-300 rounded-lg hover:border-gray-400 hover:text-gray-800 transition-colors cursor-pointer"
      >
        + Add Material
      </button>
    </div>
  )
}
