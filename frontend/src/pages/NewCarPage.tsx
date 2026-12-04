import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { createCar } from '../api/cars.ts'
import { Field, TextInput } from '../components/Field.tsx'
import { tr } from '../content/tr.ts'
import { useToast } from '../context/useToast.ts'
import { applyApiError } from '../lib/form-error.ts'

const schema = z.object({
  brand: z.string().trim().min(1, 'Marka boş olamaz').max(100, 'Marka en fazla 100 karakter olabilir'),
  model: z.string().trim().min(1, 'Model boş olamaz').max(100, 'Model en fazla 100 karakter olabilir'),
  year: z.number({ error: 'Yıl zorunludur' }).int().min(1886, 'Yıl 1886 veya sonrası olmalıdır').max(2100, 'Yıl 2100 veya öncesi olmalıdır'),
  price: z.number({ error: 'Fiyat zorunludur' }).gt(0, 'Fiyat sıfırdan büyük olmalıdır'),
  mileage: z.number({ error: 'Kilometre zorunludur' }).int().min(0, 'Kilometre negatif olamaz'),
  fuelType: z.string().trim().min(1, 'Yakıt tipi boş olamaz').max(50, 'Yakıt tipi en fazla 50 karakter olabilir'),
  transmission: z.string().trim().min(1, 'Vites tipi boş olamaz').max(50, 'Vites tipi en fazla 50 karakter olabilir'),
})

type FormValues = z.infer<typeof schema>

export function NewCarPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { notify } = useToast()
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { brand: '', model: '', year: undefined, price: undefined, mileage: undefined, fuelType: '', transmission: '' },
  })
  const mutation = useMutation({
    mutationFn: createCar,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['cars'] })
      notify(tr.listing.success)
      navigate('/')
    },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync(values)
    } catch (error) {
      applyApiError(form.setError, error)
    }
  })

  return (
    <section className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-semibold">{tr.listing.title}</h1>
      <p className="mt-1 mb-6 text-muted">{tr.listing.lead}</p>
      <form className="grid gap-4 rounded-xl border border-line bg-surface p-5 sm:grid-cols-2" onSubmit={onSubmit} noValidate>
        <Field label={tr.listing.brand} error={form.formState.errors.brand?.message}>
          <TextInput {...form.register('brand')} />
        </Field>
        <Field label={tr.listing.model} error={form.formState.errors.model?.message}>
          <TextInput {...form.register('model')} />
        </Field>
        <Field label={tr.listing.year} error={form.formState.errors.year?.message}>
          <TextInput type="number" min={1886} max={2100} {...form.register('year', { valueAsNumber: true })} />
        </Field>
        <Field label={tr.listing.price} error={form.formState.errors.price?.message}>
          <TextInput type="number" min={0} step="0.01" {...form.register('price', { valueAsNumber: true })} />
        </Field>
        <Field label={tr.listing.mileage} error={form.formState.errors.mileage?.message}>
          <TextInput type="number" min={0} step="1" {...form.register('mileage', { valueAsNumber: true })} />
        </Field>
        <Field label={tr.listing.fuel} error={form.formState.errors.fuelType?.message}>
          <TextInput list="fuel-suggestions" {...form.register('fuelType')} />
          <datalist id="fuel-suggestions">
            <option value="Benzin" />
            <option value="Dizel" />
            <option value="Hibrit" />
            <option value="Elektrik" />
            <option value="LPG" />
          </datalist>
        </Field>
        <Field label={tr.listing.transmission} error={form.formState.errors.transmission?.message}>
          <TextInput list="transmission-suggestions" {...form.register('transmission')} />
          <datalist id="transmission-suggestions">
            <option value="Manuel" />
            <option value="Otomatik" />
          </datalist>
        </Field>
        {form.formState.errors.root ? <p className="text-sm text-sold sm:col-span-2">{form.formState.errors.root.message}</p> : null}
        <button type="submit" className="btn-primary sm:col-span-2" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? tr.listing.working : tr.listing.submit}
        </button>
      </form>
    </section>
  )
}
