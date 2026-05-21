import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex flex-col items-center justify-center h-full p-12 text-center"
          style={{ background: 'var(--color-error-bg)' }}
        >
          <p style={{ color: 'var(--color-error-text)', fontFamily: "'Inter Tight', sans-serif", fontSize: '14px' }}>
            Something went wrong rendering this page.
          </p>
          <p style={{ color: 'var(--color-muted)', fontSize: '12px', marginTop: '8px', fontFamily: "'Inter Tight', sans-serif" }}>
            {this.state.message}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, message: '' })}
            style={{
              marginTop: '16px',
              padding: '8px 16px',
              background: 'var(--color-accent)',
              color: 'var(--color-accent-text)',
              fontFamily: "'Inter Tight', sans-serif",
              fontSize: '13px',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Try Again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
