import { useRef } from 'react'
import { useEstimator } from '../../context/EstimatorContext'
import { ContactStep } from './ContactStep'
import { AddressStep } from './AddressStep'
import { DrawStep } from './DrawStep'
import { OptionsStep } from './OptionsStep'
import { ReviewStep } from './ReviewStep'

export function Wizard() {
  const { state } = useEstimator()
  // Track whether DrawStep has been visited so we mount it once and keep it alive
  const drawVisitedRef = useRef(false)
  if (state.currentStep >= 3) drawVisitedRef.current = true

  if (state.submitted) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="text-5xl mb-4">&#10003;</div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Estimate Submitted!</h2>
          <p className="text-gray-600">
            Thank you! We've received your deck estimate request and will be in touch shortly.
          </p>
        </div>
      </div>
    )
  }

  const activeStep = (() => {
    switch (state.currentStep) {
      case 1: return <ContactStep />
      case 2: return <AddressStep />
      case 4: return <OptionsStep />
      case 5: return <ReviewStep />
      default: return null
    }
  })()

  return (
    <>
      {/* Render non-draw steps normally */}
      {state.currentStep !== 3 && activeStep}

      {/* Keep DrawStep mounted (but hidden) once visited so the map/polygon persist */}
      {drawVisitedRef.current && (
        <div
          className={`flex-1 flex flex-col min-h-0 ${state.currentStep === 3 ? '' : 'hidden'}`}
        >
          <DrawStep />
        </div>
      )}
    </>
  )
}
