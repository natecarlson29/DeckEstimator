import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useEstimator } from '../../context/EstimatorContext'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string(),
})

type ContactForm = z.infer<typeof contactSchema>

export function ContactStep() {
  const { state, dispatch } = useEstimator()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: state.contact,
  })

  const onSubmit = (data: ContactForm) => {
    dispatch({ type: 'SET_CONTACT', payload: { ...data, phone: data.phone ?? '' } })
    dispatch({ type: 'NEXT_STEP' })
  }

  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md space-y-4">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Get Your Deck Estimate</h2>
          <p className="text-gray-600 mt-1">Start by telling us a bit about yourself.</p>
        </div>

        <Input label="Full Name" {...register('name')} error={errors.name?.message} />
        <Input
          label="Email Address"
          type="email"
          {...register('email')}
          error={errors.email?.message}
        />
        <Input
          label="Phone (optional)"
          type="tel"
          {...register('phone')}
          error={errors.phone?.message}
        />

        <Button type="submit" className="w-full">
          Next
        </Button>
      </form>
    </div>
  )
}
