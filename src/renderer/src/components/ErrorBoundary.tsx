import React from 'react'

interface State {
  message: string | null
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { message: null }

  static getDerivedStateFromError(error: unknown): State {
    return { message: error instanceof Error ? error.message : String(error) }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[SideDeck]', error, info.componentStack)
  }

  render(): React.ReactNode {
    if (this.state.message === null) return this.props.children
    const fr = document.documentElement.lang.startsWith('fr')
    return (
      <section className="sd-state sd-error-view" role="alert">
        <h2>{fr ? 'Cette vue n’a pas pu s’afficher' : 'This view could not be displayed'}</h2>
        <button className="sd-tools" type="button" onClick={() => this.setState({ message: null })}>
          {fr ? 'Réessayer' : 'Try again'}
        </button>
        <details>
          <summary>{fr ? 'Détails techniques' : 'Technical details'}</summary>
          {this.state.message}
        </details>
      </section>
    )
  }
}
