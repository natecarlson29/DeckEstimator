import type { TenantConfig } from '../../types/tenant'

interface Props {
  config: TenantConfig
  onChange: (config: TenantConfig) => void
}

export function BrandingTab({ config, onChange }: Props) {
  const update = (fields: Partial<TenantConfig>) => onChange({ ...config, ...fields })
  const updateTheme = (fields: Partial<TenantConfig['theme']>) =>
    onChange({ ...config, theme: { ...config.theme, ...fields } })

  return (
    <div className="space-y-5 max-w-lg">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
        <input
          type="text"
          value={config.companyName}
          onChange={e => update({ companyName: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Logo Path</label>
        <input
          type="text"
          value={config.logo}
          onChange={e => update({ logo: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Primary Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={config.theme.primaryColor}
              onChange={e => updateTheme({ primaryColor: e.target.value })}
              className="w-10 h-10 rounded cursor-pointer border border-gray-300"
            />
            <input
              type="text"
              value={config.theme.primaryColor}
              onChange={e => updateTheme({ primaryColor: e.target.value })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Accent Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={config.theme.accentColor}
              onChange={e => updateTheme({ accentColor: e.target.value })}
              className="w-10 h-10 rounded cursor-pointer border border-gray-300"
            />
            <input
              type="text"
              value={config.theme.accentColor}
              onChange={e => updateTheme({ accentColor: e.target.value })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm"
            />
          </div>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email Recipient</label>
        <input
          type="email"
          value={config.emailRecipient}
          onChange={e => update({ emailRecipient: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
      </div>
    </div>
  )
}
