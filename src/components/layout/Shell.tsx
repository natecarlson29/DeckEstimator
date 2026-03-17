import type { ReactNode } from 'react'
import { Header } from './Header'
import { StepIndicator } from './StepIndicator'
import { useEstimator } from '../../context/EstimatorContext'

export function Shell({ children }: { children: ReactNode }) {
  const { state } = useEstimator()

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <Header />
      {!state.submitted && <StepIndicator />}
      <main className="flex-1 flex flex-col min-h-0 overflow-auto">{children}</main>
    </div>
  )
}
