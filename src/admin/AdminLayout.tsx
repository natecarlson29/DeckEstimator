import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between">
        <Link to="/admin" className="text-lg font-semibold hover:text-gray-300 transition-colors">
          Deck Estimator Admin
        </Link>
        <Link to="/" className="text-sm text-gray-400 hover:text-white transition-colors">
          View Estimator
        </Link>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-8">{children}</main>
    </div>
  )
}
