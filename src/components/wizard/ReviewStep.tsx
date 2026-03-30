import { useEstimator } from '../../context/EstimatorContext'
import { Button } from '../ui/Button'
import { submitEstimate } from '../../lib/submitEstimate'
import { calculatePriceRange } from '../../lib/pricing'

export function ReviewStep() {
  const { state, dispatch, tenant } = useEstimator()

  const materialLabel = tenant.materials.find((m) => m.id === state.options.material)?.label
  const railingLabel = tenant.railings.find((r) => r.id === state.options.railing)?.label
  const heightLabel = tenant.deckHeights.find((h) => h.id === state.options.deckHeight)?.label

  const priceRange = state.measurements
    ? calculatePriceRange(tenant.pricing, state.measurements, state.options)
    : null

  const handleSubmit = async () => {
    if (!state.address || !state.polygon || !state.measurements) return

    dispatch({ type: 'SUBMIT_START' })
    try {
      await submitEstimate(tenant.slug, {
        contact: state.contact,
        address: state.address,
        polygon: state.polygon,
        measurements: state.measurements,
        options: state.options,
      })
      dispatch({ type: 'SUBMIT_SUCCESS' })
    } catch (err) {
      dispatch({
        type: 'SUBMIT_ERROR',
        payload: err instanceof Error ? err.message : 'Submission failed',
      })
    }
  }

  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900">Review Your Estimate</h2>
          <p className="text-gray-600 mt-1">Confirm the details below and submit.</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-100">
          <div className="p-4">
            <h3 className="text-sm font-medium text-gray-500 mb-1">Contact</h3>
            <p className="text-gray-900">{state.contact.name}</p>
            <p className="text-sm text-gray-600">{state.contact.email}</p>
            {state.contact.phone && (
              <p className="text-sm text-gray-600">{state.contact.phone}</p>
            )}
          </div>

          <div className="p-4">
            <h3 className="text-sm font-medium text-gray-500 mb-1">Address</h3>
            <p className="text-gray-900">{state.address?.formatted}</p>
          </div>

          <div className="p-4">
            <h3 className="text-sm font-medium text-gray-500 mb-1">Deck Dimensions</h3>
            {state.measurements && (
              <>
                <p className="text-gray-900">
                  {state.measurements.areaSqFt.toLocaleString()} sq ft total area
                </p>
                <p className="text-sm text-gray-600">
                  {state.measurements.edges.map((e) => `${e.lengthFt} ft`).join(' × ')}
                </p>
              </>
            )}
          </div>

          <div className="p-4">
            <h3 className="text-sm font-medium text-gray-500 mb-1">Specifications</h3>
            <div className="space-y-1">
              <p className="text-gray-900">Material: {materialLabel}</p>
              <p className="text-gray-900">Railing: {railingLabel}</p>
              <p className="text-gray-900">Height: {heightLabel}</p>
              <p className="text-gray-900">Stairs: {state.options.stairs ? 'Yes' : 'No'}</p>
            </div>
          </div>
        </div>

        {priceRange && (
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-5 text-center">
            <h3 className="text-sm font-medium text-gray-500 mb-1">Estimated Cost</h3>
            <p className="text-3xl font-bold text-gray-900">
              ${priceRange.low.toLocaleString()} &ndash; ${priceRange.high.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              This is an approximate range. Final pricing may vary based on site conditions and materials.
            </p>
          </div>
        )}

        {state.error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-700">{state.error}</p>
          </div>
        )}

        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={() => dispatch({ type: 'PREV_STEP' })}
            disabled={state.submitting}
          >
            Back
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={state.submitting}
            className="flex-1"
          >
            {state.submitting ? 'Submitting...' : 'Submit Estimate Request'}
          </Button>
        </div>
      </div>
    </div>
  )
}
