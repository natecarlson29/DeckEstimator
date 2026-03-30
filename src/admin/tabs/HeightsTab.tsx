import type { TenantConfig } from '../../types/tenant'

interface Props {
  config: TenantConfig
  onChange: (config: TenantConfig) => void
}

function toId(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export function HeightsTab({ config, onChange }: Props) {
  const pricing = config.pricing

  const updateHeight = (index: number, fields: Partial<TenantConfig['deckHeights'][0]>) => {
    const deckHeights = config.deckHeights.map((h, i) => (i === index ? { ...h, ...fields } : h))
    onChange({ ...config, deckHeights })
  }

  const updateHeightPricing = (id: string, fields: { multiplier?: number; stairsFlat?: number }) => {
    if (!pricing) return
    const existing = pricing.deckHeights[id] ?? { multiplier: 1, stairsFlat: 0 }
    onChange({
      ...config,
      pricing: {
        ...pricing,
        deckHeights: { ...pricing.deckHeights, [id]: { ...existing, ...fields } },
      },
    })
  }

  const addHeight = () => {
    const label = `New Height ${config.deckHeights.length + 1}`
    const id = toId(label)
    const deckHeights = [...config.deckHeights, { id, label }]
    const updatedPricing = pricing
      ? { ...pricing, deckHeights: { ...pricing.deckHeights, [id]: { multiplier: 1, stairsFlat: 0 } } }
      : undefined
    onChange({ ...config, deckHeights, pricing: updatedPricing })
  }

  const removeHeight = (index: number) => {
    const removed = config.deckHeights[index]
    const deckHeights = config.deckHeights.filter((_, i) => i !== index)
    const updatedPricing = pricing
      ? { ...pricing, deckHeights: Object.fromEntries(Object.entries(pricing.deckHeights).filter(([k]) => k !== removed.id)) }
      : undefined
    onChange({ ...config, deckHeights, pricing: updatedPricing })
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[1fr_auto_auto_auto] gap-2 text-xs font-medium text-gray-500 uppercase px-1">
        <span>Label</span>
        <span>Multiplier</span>
        <span>Stairs ($)</span>
        <span />
      </div>
      {config.deckHeights.map((h, i) => (
        <div key={i} className="grid grid-cols-[1fr_auto_auto_auto] gap-2 items-center">
          <input
            value={h.label}
            onChange={e => updateHeight(i, { label: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
          <input
            type="number"
            min="1"
            step="0.05"
            value={pricing?.deckHeights[h.id]?.multiplier ?? ''}
            onChange={e => updateHeightPricing(h.id, { multiplier: parseFloat(e.target.value) || 1 })}
            className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="1.0"
          />
          <input
            type="number"
            min="0"
            step="100"
            value={pricing?.deckHeights[h.id]?.stairsFlat ?? ''}
            onChange={e => updateHeightPricing(h.id, { stairsFlat: parseFloat(e.target.value) || 0 })}
            className="w-28 px-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="0"
          />
          <button
            onClick={() => confirm(`Remove "${h.label}"?`) && removeHeight(i)}
            className="px-3 py-2 text-red-500 hover:text-red-700 text-sm cursor-pointer"
          >
            Remove
          </button>
        </div>
      ))}
      <button
        onClick={addHeight}
        className="px-4 py-2 text-sm font-medium text-gray-600 border border-dashed border-gray-300 rounded-lg hover:border-gray-400 hover:text-gray-800 transition-colors cursor-pointer"
      >
        + Add Height
      </button>
    </div>
  )
}
