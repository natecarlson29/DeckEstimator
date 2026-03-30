import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useEstimator } from '../../context/EstimatorContext'
import { ImageSelect } from '../ui/ImageSelect'
import { Select } from '../ui/Select'
import { Button } from '../ui/Button'

const optionsSchema = z.object({
  material: z.string().min(1, 'Please select a material'),
  railing: z.string().min(1, 'Please select a railing style'),
  deckHeight: z.string().min(1, 'Please select a deck height'),
  stairs: z.boolean(),
})

type OptionsForm = z.infer<typeof optionsSchema>

export function OptionsStep() {
  const { state, dispatch, tenant } = useEstimator()
  const {
    control,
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
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-2xl space-y-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Deck Options</h2>
          <p className="text-gray-600 mt-1">Choose your deck specifications.</p>
        </div>

        <Controller
          name="material"
          control={control}
          render={({ field }) => (
            <ImageSelect
              label="Deck Material"
              options={tenant.materials}
              value={field.value}
              onChange={field.onChange}
              error={errors.material?.message}
            />
          )}
        />

        <Controller
          name="railing"
          control={control}
          render={({ field }) => (
            <ImageSelect
              label="Railing Style"
              options={tenant.railings}
              value={field.value}
              onChange={field.onChange}
              error={errors.railing?.message}
            />
          )}
        />

        <Select
          label="Deck Height"
          options={tenant.deckHeights}
          {...register('deckHeight')}
          error={errors.deckHeight?.message}
        />

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-gray-700">Stairs</span>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              {...register('stairs')}
              className="w-5 h-5 rounded border-gray-300 accent-[var(--tenant-primary,#2563eb)] cursor-pointer"
            />
            <span className="text-sm text-gray-700">Add stairs to the deck</span>
          </label>
        </div>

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
