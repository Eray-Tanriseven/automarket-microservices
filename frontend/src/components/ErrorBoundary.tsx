import { Component, type ErrorInfo, type ReactNode } from 'react'
import { tr } from '../content/tr.ts'

type Props = { children: ReactNode }
type State = { failed: boolean }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error, info.componentStack)
  }

  render(): ReactNode {
    if (!this.state.failed) {
      return this.props.children
    }
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold text-ink">{tr.errors.boundaryTitle}</h1>
        <p className="mt-2 text-muted">{tr.errors.boundaryLead}</p>
        <button type="button" className="btn-primary mt-6" onClick={() => window.location.reload()}>
          {tr.errors.reload}
        </button>
      </div>
    )
  }
}
