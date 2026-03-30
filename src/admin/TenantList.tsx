import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

interface TenantSummary {
  slug: string
  companyName: string
  primaryColor: string
}

export function TenantList() {
  const [tenants, setTenants] = useState<TenantSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/tenants')
      .then(r => r.json())
      .then(setTenants)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-gray-500">Loading tenants...</p>

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tenants</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tenants.map(t => (
          <Link
            key={t.slug}
            to={`/admin/${t.slug}`}
            className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg shrink-0"
                style={{ backgroundColor: t.primaryColor }}
              />
              <div>
                <p className="font-semibold text-gray-900">{t.companyName}</p>
                <p className="text-sm text-gray-500">{t.slug}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
