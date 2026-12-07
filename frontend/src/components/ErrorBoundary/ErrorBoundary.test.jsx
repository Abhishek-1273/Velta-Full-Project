import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ErrorBoundary from './ErrorBoundary.jsx'

function Boom({ explode }) {
  if (explode) throw new Error('boom')
  return <p>healthy page</p>
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  sessionStorage.clear()
})

describe('ErrorBoundary', () => {
  it('shows the fallback when a child throws and recovers with Try Again', async () => {
    let explode = true
    const { rerender } = render(<ErrorBoundary name="t"><Boom explode={explode} /></ErrorBoundary>)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    explode = false
    rerender(<ErrorBoundary name="t"><Boom explode={explode} /></ErrorBoundary>)
    await userEvent.click(screen.getByRole('button', { name: /try again/i }))
    expect(screen.getByText('healthy page')).toBeInTheDocument()
  })

  it('clears the error automatically when resetKey changes (route navigation)', () => {
    const { rerender } = render(<ErrorBoundary name="t" resetKey="/a"><Boom explode /></ErrorBoundary>)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    rerender(<ErrorBoundary name="t" resetKey="/b"><Boom explode={false} /></ErrorBoundary>)
    expect(screen.getByText('healthy page')).toBeInTheDocument()
  })

  it('reloads once for a stale-chunk error, then falls back to the error UI', () => {
    const reload = vi.fn()
    Object.defineProperty(window, 'location', { value: { ...window.location, reload }, writable: true })
    function Stale() {
      throw new Error('Failed to fetch dynamically imported module: /assets/x.js')
    }
    render(<ErrorBoundary name="t"><Stale /></ErrorBoundary>)
    expect(reload).toHaveBeenCalledTimes(1)
    render(<ErrorBoundary name="t"><Stale /></ErrorBoundary>)
    expect(reload).toHaveBeenCalledTimes(1)
  })
})
