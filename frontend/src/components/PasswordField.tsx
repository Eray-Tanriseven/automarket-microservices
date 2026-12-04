import { useState } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { Field, TextInput } from './Field.tsx'
import { tr } from '../content/tr.ts'

export function PasswordField({
  message,
  registration,
  autoComplete,
}: {
  message?: string
  registration: UseFormRegisterReturn
  autoComplete: string
}) {
  const [visible, setVisible] = useState(false)
  return (
    <Field label={tr.auth.password} error={message}>
      <span className="flex gap-2">
        <TextInput type={visible ? 'text' : 'password'} autoComplete={autoComplete} {...registration} />
        <button type="button" className="btn-ghost shrink-0" onClick={() => setVisible((value) => !value)} aria-pressed={visible}>
          {visible ? tr.auth.hidePassword : tr.auth.showPassword}
        </button>
      </span>
    </Field>
  )
}
