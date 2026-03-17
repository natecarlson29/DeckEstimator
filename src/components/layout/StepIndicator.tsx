import { useEstimator } from '../../context/EstimatorContext'

const steps = ['Contact', 'Address', 'Draw Deck', 'Options', 'Review']

export function StepIndicator() {
  const { state } = useEstimator()

  return (
    <div className="flex items-center justify-center gap-2 px-6 py-4">
      {steps.map((label, i) => {
        const stepNum = i + 1
        const isActive = stepNum === state.currentStep
        const isCompleted = stepNum < state.currentStep

        return (
          <div key={label} className="flex items-center gap-2">
            {i > 0 && (
              <div
                className={`w-8 h-0.5 ${isCompleted ? 'bg-primary' : 'bg-gray-300'}`}
              />
            )}
            <div className="flex items-center gap-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                  ${isActive ? 'bg-primary text-white' : ''}
                  ${isCompleted ? 'bg-primary text-white' : ''}
                  ${!isActive && !isCompleted ? 'bg-gray-200 text-gray-500' : ''}
                `}
              >
                {isCompleted ? '✓' : stepNum}
              </div>
              <span
                className={`text-sm hidden md:inline ${
                  isActive ? 'font-medium text-gray-900' : 'text-gray-500'
                }`}
              >
                {label}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
