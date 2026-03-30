import { useMemo } from 'react'
import { Routes, Route } from 'react-router-dom'
import { EstimatorProvider } from './context/EstimatorContext'
import { Shell } from './components/layout/Shell'
import { Wizard } from './components/wizard/Wizard'
import { loadTenant } from './config/loadTenant'
import { AdminApp } from './admin/AdminApp'

function EstimatorApp() {
  const tenant = useMemo(() => loadTenant(), [])

  return (
    <EstimatorProvider tenant={tenant}>
      <Shell>
        <Wizard />
      </Shell>
    </EstimatorProvider>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<AdminApp />} />
      <Route path="*" element={<EstimatorApp />} />
    </Routes>
  )
}

export default App
