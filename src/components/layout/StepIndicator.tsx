import { useEstimator } from '../../context/EstimatorContext'

const steps = ['Contact', 'Address', 'Draw Deck', 'Options', 'Review']

export function StepIndicator() {
  const { state } = useEstimator()

  return (
    <div className="flex items-center justify-center gap-2 px-6 py-4">
      {steps.map((label, i) => {
        const stepNum = i + 1
        const done = stepNum < state.currentStep
        const active = stepNum === state.currentStep

        return (
          <div key={label} className="flex items-center gap-2">
            {i > 0 && <div className={`w-8 h-0.5 ${done ? 'bg-primary' : 'bg-gray-300'}`} />}
            <div className="flex items-center gap-1.5">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                done || active ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                {done ? '✓' : stepNum}
              </div>
              <span className={`text-sm hidden md:inline ${active ? 'font-medium text-gray-900' : 'text-gray-500'}`}>
                {label}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
