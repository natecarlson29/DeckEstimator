import { useEstimator } from '../context/EstimatorContext'

export function useTenant() {
  return useEstimator().tenant
}
