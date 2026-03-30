import { Routes, Route } from 'react-router-dom'
import { AdminLayout } from './AdminLayout'
import { TenantList } from './TenantList'
import { TenantEditor } from './TenantEditor'

export function AdminApp() {
  return (
    <AdminLayout>
      <Routes>
        <Route index element={<TenantList />} />
        <Route path=":slug" element={<TenantEditor />} />
      </Routes>
    </AdminLayout>
  )
}
