import { createContext, useContext, useReducer, type ReactNode } from 'react'
import type { TenantConfig } from '../types/tenant'
import type { WizardState, WizardAction, WizardStep } from '../types/wizard'

const initialState: WizardState = {
  currentStep: 1,
  contact: { name: 'John Doe', email: 'john@example.com', phone: '555-123-4567' },
  address: null,
  polygon: null,
  measurements: null,
  options: { material: '', railing: '', deckHeight: '', stairs: false },
  mapViewState: null,
  submitting: false,
  submitted: false,
  error: null,
}

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'SET_CONTACT':
      return { ...state, contact: action.payload }
    case 'SET_ADDRESS':
      return { ...state, address: action.payload }
    case 'SET_POLYGON':
      return { ...state, polygon: action.payload.polygon, measurements: action.payload.measurements }
    case 'SET_OPTIONS':
      return { ...state, options: action.payload }
    case 'SET_MAP_VIEW':
      return { ...state, mapViewState: action.payload }
    case 'NEXT_STEP':
      return { ...state, currentStep: Math.min(state.currentStep + 1, 5) as WizardStep }
    case 'PREV_STEP':
      return { ...state, currentStep: Math.max(state.currentStep - 1, 1) as WizardStep }
    case 'SUBMIT_START':
      return { ...state, submitting: true, error: null }
    case 'SUBMIT_SUCCESS':
      return { ...state, submitting: false, submitted: true }
    case 'SUBMIT_ERROR':
      return { ...state, submitting: false, error: action.payload }
  }
}

interface EstimatorContextValue {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
  tenant: TenantConfig
}

const EstimatorContext = createContext<EstimatorContextValue | null>(null)

export function EstimatorProvider({ tenant, children }: { tenant: TenantConfig; children: ReactNode }) {
  const [state, dispatch] = useReducer(wizardReducer, initialState)
  return (
    <EstimatorContext.Provider value={{ state, dispatch, tenant }}>
      {children}
    </EstimatorContext.Provider>
  )
}

export function useEstimator() {
  const ctx = useContext(EstimatorContext)
  if (!ctx) throw new Error('useEstimator must be used within EstimatorProvider')
  return ctx
}
