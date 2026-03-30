import type { TenantConfig } from '../../types/tenant'

interface Props {
  config: TenantConfig
  onChange: (config: TenantConfig) => void
}

export function PricingTab({ config, onChange }: Props) {
  const pricing = config.pricing ?? {
    spreadPercent: 20,
    materials: {},
    railings: {},
    deckHeights: {},
  }

  const updatePricing = (fields: Partial<NonNullable<TenantConfig['pricing']>>) => {
    onChange({ ...config, pricing: { ...pricing, ...fields } })
  }

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Estimate Spread: {pricing.spreadPercent}%
        </label>
        <input
          type="range"
          min="0"
          max="100"
          value={pricing.spreadPercent}
          onChange={e => updatePricing({ spreadPercent: parseInt(e.target.value) })}
          className="w-full accent-gray-900"
        />
        <p className="text-xs text-gray-500 mt-1">
          The high end of the estimate range will be {pricing.spreadPercent}% above the base price.
          E.g. a $10,000 base shows as $10,000 &ndash; ${(10000 * (1 + pricing.spreadPercent / 100)).toLocaleString()}.
        </p>
      </div>

      {!config.pricing && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <p className="text-sm text-amber-700">
            No pricing config exists yet. Adjust the slider and save to enable pricing for this tenant.
            You'll also need to set prices on the Materials, Railings, and Heights tabs.
          </p>
        </div>
      )}
    </div>
  )
}
