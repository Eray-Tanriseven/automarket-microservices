import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import { z } from 'zod'
import { register as registerAccount } from '../api/auth.ts'
import { Field, TextInput } from '../components/Field.tsx'
import { tr } from '../content/tr.ts'
import { useAuth } from '../context/useAuth.ts'
import { PasswordField } from '../components/PasswordField.tsx'
import { applyApiError } from '../lib/form-error.ts'

const schema = z.object({
  fullName: z.string().trim().min(1, 'Ad soyad boş olamaz').max(150, 'Ad soyad en fazla 150 karakter olabilir'),
  email: z.string().trim().min(1, 'E-posta boş olamaz').email('Geçerli bir e-posta girin').max(255, 'E-posta en fazla 255 karakter olabilir'),
  password: z.string().min(1, 'Şifre boş olamaz').min(8, 'Şifre en az 8 karakter olmalıdır'),
})

type FormValues = z.infer<typeof schema>

export function RegisterPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', email: '', password: '' },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const response = await registerAccount(values)
      signIn(response)
      const state = location.state as { from?: string; carId?: number } | null
      navigate(state?.from && state.from.length > 0 ? state.from : '/', {
        replace: true,
        state: state?.carId ? { carId: state.carId } : null,
      })
    } catch (error) {
      applyApiError(form.setError, error)
    }
  })

  return (
    <section className="mx-auto max-w-md rounded-xl border border-line bg-surface p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">{tr.auth.registerTitle}</h1>
      <p className="mt-1 mb-5 text-sm text-muted">{tr.auth.registerLead}</p>
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <Field label={tr.auth.fullName} error={form.formState.errors.fullName?.message}>
          <TextInput autoComplete="name" {...form.register('fullName')} />
        </Field>
        <Field label={tr.auth.email} error={form.formState.errors.email?.message}>
          <TextInput type="email" autoComplete="email" {...form.register('email')} />
        </Field>
        <PasswordField message={form.formState.errors.password?.message} registration={form.register('password')} autoComplete="new-password" />
        {form.formState.errors.root ? <p className="text-sm text-sold">{form.formState.errors.root.message}</p> : null}
        <button type="submit" className="btn-primary w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? tr.auth.working : tr.auth.submitRegister}
        </button>
      </form>
      <p className="mt-4 text-sm text-muted">
        {tr.auth.hasAccount}{' '}
        <Link to="/login" state={location.state} className="font-medium text-accent">
          {tr.nav.login}
        </Link>
      </p>
    </section>
  )
}
