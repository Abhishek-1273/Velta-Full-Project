import { Component } from 'react'

// Errors thrown when a lazily loaded route chunk 404s after a new deployment.
const CHUNK_ERROR_RE =
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk [\w-]+ failed|ChunkLoadError/i
const RELOAD_KEY = 'velta-chunk-reload'

function isChunkLoadError(error) {
  return CHUNK_ERROR_RE.test(String(error?.message || error || ''))
}

/**
 * Props:
 *  - name: label used in logs
 *  - resetKey: when this value changes (e.g. the pathname) the boundary clears its error
 *  - fallback: node or ({ error, reset }) => node
 *  - onError: optional (error, info) => void
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    // A stale index.html pointing at deleted chunks: reload once to pick up the new build.
    if (isChunkLoadError(error) && typeof window !== 'undefined') {
      let alreadyReloaded = false
      try {
        alreadyReloaded = sessionStorage.getItem(RELOAD_KEY) === '1'
        if (!alreadyReloaded) sessionStorage.setItem(RELOAD_KEY, '1')
      } catch {
        alreadyReloaded = true
      }
      if (!alreadyReloaded) {
        window.location.reload()
        return
      }
    }

    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    } else {
      console.error(`[ErrorBoundary:${this.props.name || 'Anonymous'}] caught an error:`, error, errorInfo)
    }
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null })
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return typeof this.props.fallback === 'function'
          ? this.props.fallback({ error: this.state.error, reset: this.handleReset })
          : this.props.fallback
      }

      return (
        <div
          role="alert"
          style={{
            padding: '2.5rem 1.5rem',
            margin: '2rem auto',
            maxWidth: '560px',
            borderRadius: '12px',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            background: 'rgba(239, 68, 68, 0.04)',
            textAlign: 'center',
            color: 'var(--text, #ffffff)',
            fontFamily: 'var(--font-sans, sans-serif)',
          }}
        >
          <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }} aria-hidden="true">⚠️</div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 600, margin: '0 0 0.5rem' }}>
            Something went wrong in this section
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text2, #a0a0a0)', margin: '0 0 1.5rem', lineHeight: 1.5 }}>
            An unexpected error occurred while rendering this component. You can try reloading it.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            style={{
              padding: '10px 22px',
              borderRadius: '8px',
              border: 'none',
              background: 'var(--accent, #3b82f6)',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(59, 130, 246, 0.3)',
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
