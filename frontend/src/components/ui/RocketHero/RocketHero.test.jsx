import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import RocketHero from './RocketHero.jsx'
import styles from './RocketHero.module.css'

beforeEach(() => {
  vi.restoreAllMocks()
  delete window.__VELTAZ_HERO_INTRO_DONE__
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: query.includes('min-width'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }))
})

describe('RocketHero', () => {
  it('renders VeltaZ two-line heading, kicker, and working CTA links', () => {
    const onExplore = vi.fn((e) => e.preventDefault())

    render(
      <MemoryRouter>
        <RocketHero
          theme="light"
          kicker="SOFTWARE & AI · VELTAZ"
          primary="Discuss Your Business"
          primaryTo="/contact"
          secondary="Explore Our Work"
          secondaryHref="#work"
          onSecondaryClick={onExplore}
        />
      </MemoryRouter>
    )

    expect(screen.getByText('SOFTWARE & AI · VELTAZ')).toBeInTheDocument()
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveAttribute('aria-label', 'We build systems for growth of your business')

    const primaryLink = screen.getByRole('link', { name: /Discuss Your Business/i })
    expect(primaryLink).toHaveAttribute('href', '/contact')

    const secondaryLink = screen.getByRole('link', { name: /Explore Our Work/i })
    fireEvent.click(secondaryLink)
    expect(onExplore).toHaveBeenCalledTimes(1)
  })

  it('applies dark theme class and generates unique SVG gradient IDs', () => {
    const { container } = render(
      <MemoryRouter>
        <RocketHero theme="dark" />
        <RocketHero theme="light" />
      </MemoryRouter>
    )

    const sections = container.querySelectorAll('section')
    expect(sections[0].className).toContain(styles.rhDark)
    expect(sections[1].className).not.toContain(styles.rhDark)

    const gradIds = Array.from(container.querySelectorAll('linearGradient, radialGradient')).map((el) =>
      el.getAttribute('id')
    )
    expect(gradIds).toHaveLength(12)
    expect(new Set(gradIds).size).toBe(12)
  })

  it('defers intro playback until veltaz:preloader-done when preloader is active and skips intro on return visits', () => {
    delete window.__VELTAZ_PRELOADER_DONE__
    const addSpy = vi.spyOn(window, 'addEventListener')

    const { unmount } = render(
      <MemoryRouter>
        <div aria-label="Site loading preloader" />
        <RocketHero theme="light" />
      </MemoryRouter>
    )

    expect(
      addSpy.mock.calls.some(([eventName]) => eventName === 'veltaz:preloader-done')
    ).toBe(true)

    window.dispatchEvent(new Event('veltaz:preloader-done'))
    expect(window.__VELTAZ_HERO_INTRO_DONE__).toBe(true)
    unmount()

    addSpy.mockClear()
    const secondMount = render(
      <MemoryRouter>
        <RocketHero theme="light" />
      </MemoryRouter>
    )
    expect(
      addSpy.mock.calls.some(([eventName]) => eventName === 'veltaz:preloader-done')
    ).toBe(false)
    secondMount.unmount()
  })
})
