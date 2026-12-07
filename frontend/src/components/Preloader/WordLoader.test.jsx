import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render } from '@testing-library/react'
import WordLoader from './WordLoader.jsx'

const LABEL = '[aria-label="Site loading preloader"]'

beforeEach(() => {
  delete window.__VELTAZ_PRELOADER_DONE__
  document.documentElement.removeAttribute('data-preloader-open')
  document.body.removeAttribute('data-preloader-open')
  window.scrollTo = vi.fn()
  vi.restoreAllMocks()
})

describe('WordLoader intro', () => {
  it('plays on initial page load and locks background scrolling until dismissed', () => {
    const { container, unmount } = render(<WordLoader />)
    expect(container.querySelector(LABEL)).not.toBeNull()
    expect(document.documentElement.getAttribute('data-preloader-open')).toBe('true')

    const wheelEvent = new WheelEvent('wheel', { deltaY: 120, cancelable: true })
    window.dispatchEvent(wheelEvent)
    expect(wheelEvent.defaultPrevented).toBe(true)

    unmount()
    expect(document.documentElement.hasAttribute('data-preloader-open')).toBe(false)
  })

  it('is skipped during in-app navigation once completed in this page instance', () => {
    window.__VELTAZ_PRELOADER_DONE__ = true
    const { container } = render(<WordLoader />)
    expect(container.querySelector(LABEL)).toBeNull()
  })

  it('is skipped for prefers-reduced-motion and marks the page instance done', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((q) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }))
    const { container } = render(<WordLoader />)
    expect(container.querySelector(LABEL)).toBeNull()
    expect(window.__VELTAZ_PRELOADER_DONE__).toBe(true)
  })
})
