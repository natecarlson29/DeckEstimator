import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useEstimator } from '../../context/EstimatorContext'
import { Select } from '../ui/Select'
import { Button } from '../ui/Button'

const optionsSchema = z.object({
  material: z.string().min(1, 'Please select a material'),
  railing: z.string().min(1, 'Please select a railing style'),
  deckHeight: z.string().min(1, 'Please select a deck height'),
})

type OptionsForm = z.infer<typeof optionsSchema>

export function OptionsStep() {
  const { state, dispatch, tenant } = useEstimator()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OptionsForm>({
    resolver: zodResolver(optionsSchema),
    defaultValues: state.options,
  })

  const onSubmit = (data: OptionsForm) => {
    dispatch({ type: 'SET_OPTIONS', payload: data })
    dispatch({ type: 'NEXT_STEP' })
  }

  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md space-y-4">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Deck Options</h2>
          <p className="text-gray-600 mt-1">Choose your deck specifications.</p>
        </div>

        <Select
          label="Deck Material"
          options={tenant.materials}
          {...register('material')}
          error={errors.material?.message}
        />
        <Select
          label="Railing Style"
          options={tenant.railings}
          {...register('railing')}
          error={errors.railing?.message}
        />
        <Select
          label="Deck Height"
          options={tenant.deckHeights}
          {...register('deckHeight')}
          error={errors.deckHeight?.message}
        />

        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => dispatch({ type: 'PREV_STEP' })}
          >
            Back
          </Button>
          <Button type="submit" className="flex-1">
            Next
          </Button>
        </div>
      </form>
    </div>
  )
}
