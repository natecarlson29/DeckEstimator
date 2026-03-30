import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import type { TenantConfig } from '../types/tenant'
import { BrandingTab } from './tabs/BrandingTab'
import { MaterialsTab } from './tabs/MaterialsTab'
import { RailingsTab } from './tabs/RailingsTab'
import { HeightsTab } from './tabs/HeightsTab'
import { PricingTab } from './tabs/PricingTab'

const tabs = ['Branding', 'Materials', 'Railings', 'Heights', 'Pricing'] as const
type Tab = (typeof tabs)[number]

export function TenantEditor() {
  const { slug } = useParams<{ slug: string }>()
  const [config, setConfig] = useState<TenantConfig | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('Branding')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/admin/tenants/${slug}`)
      .then(r => r.json())
      .then(setConfig)
      .finally(() => setLoading(false))
  }, [slug])

  const handleSave = useCallback(async () => {
    if (!config) return
    setSaving(true)
    setStatus('idle')
    try {
      const res = await fetch(`/api/admin/tenants/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      })
      setStatus(res.ok ? 'saved' : 'error')
    } catch {
      setStatus('error')
    } finally {
      setSaving(false)
      setTimeout(() => setStatus('idle'), 3000)
    }
  }, [config, slug])

  if (loading) return <p className="text-gray-500">Loading...</p>
  if (!config) return <p className="text-red-500">Tenant not found.</p>

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link to="/admin" className="text-gray-400 hover:text-gray-600 transition-colors">
          &larr;
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">{config.companyName}</h1>
        <span className="text-sm text-gray-400">{slug}</span>
      </div>

      <div className="flex gap-1 border-b border-gray-200 mb-6">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === tab
                ? 'text-gray-900 border-b-2 border-gray-900'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        {activeTab === 'Branding' && <BrandingTab config={config} onChange={setConfig} />}
        {activeTab === 'Materials' && <MaterialsTab config={config} onChange={setConfig} />}
        {activeTab === 'Railings' && <RailingsTab config={config} onChange={setConfig} />}
        {activeTab === 'Heights' && <HeightsTab config={config} onChange={setConfig} />}
        {activeTab === 'Pricing' && <PricingTab config={config} onChange={setConfig} />}
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2.5 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
        {status === 'saved' && <span className="text-green-600 text-sm font-medium">Saved successfully</span>}
        {status === 'error' && <span className="text-red-600 text-sm font-medium">Failed to save</span>}
      </div>
    </div>
  )
}
