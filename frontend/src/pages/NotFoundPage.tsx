import { Link } from 'react-router'
import { tr } from '../content/tr.ts'

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-lg py-16 text-center">
      <h1 className="text-3xl font-semibold">{tr.errors.notFoundTitle}</h1>
      <p className="mt-2 text-muted">{tr.errors.notFoundLead}</p>
      <Link to="/" className="btn-primary mt-6 inline-flex">
        {tr.errors.home}
      </Link>
    </section>
  )
}
