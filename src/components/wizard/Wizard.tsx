import { useEstimator } from '../../context/EstimatorContext'
import { ContactStep } from './ContactStep'
import { AddressStep } from './AddressStep'
import { DrawStep } from './DrawStep'
import { OptionsStep } from './OptionsStep'
import { ReviewStep } from './ReviewStep'

export function Wizard() {
  const { state } = useEstimator()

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

  switch (state.currentStep) {
    case 1:
      return <ContactStep />
    case 2:
      return <AddressStep />
    case 3:
      return <DrawStep />
    case 4:
      return <OptionsStep />
    case 5:
      return <ReviewStep />
  }
}
