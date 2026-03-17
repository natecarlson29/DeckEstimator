import { useMemo } from 'react'
import { EstimatorProvider } from './context/EstimatorContext'
import { Shell } from './components/layout/Shell'
import { Wizard } from './components/wizard/Wizard'
import { loadTenant } from './config/loadTenant'

function App() {
  const tenant = useMemo(() => loadTenant(), [])

  return (
    <EstimatorProvider tenant={tenant}>
      <Shell>
        <Wizard />
      </Shell>
    </EstimatorProvider>
  )
}

export default App
