import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import CapabilitiesSection from './CapabilitiesSection.jsx'
import CapabilityIllustration from './CapabilityIllustration.jsx'
import { offers } from '../HomeData.jsx'
import styles from '../Home.module.css'

beforeEach(() => {
  vi.restoreAllMocks()
  if (!window.matchMedia) {
    window.matchMedia = () => ({
      matches: false,
      media: '',
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
    })
  }
})

describe('CapabilitiesSection SVG illustrations', () => {
  it('renders a custom vector illustration for every capability instead of raster img tags', () => {
    const { container } = render(
      <MemoryRouter>
        <CapabilitiesSection styles={styles} offers={offers} />
      </MemoryRouter>
    )

    const thumbs = container.querySelectorAll(`.${styles.capabilitiesThumbWrap}`)
    expect(thumbs).toHaveLength(offers.length)

    thumbs.forEach((thumb) => {
      expect(thumb.querySelector('img')).toBeNull()
      const svg = thumb.querySelector('svg[viewBox="0 0 170 108"]')
      expect(svg).not.toBeNull()
      expect(svg.getAttribute('aria-hidden')).toBe('true')
    })
  })

  it('generates unique SVG defs IDs across all capability illustrations', () => {
    const { container } = render(
      <>
        {offers.map((item) => (
          <CapabilityIllustration key={item.key} type={item.key} />
        ))}
      </>
    )

    const ids = Array.from(container.querySelectorAll('defs [id]')).map((el) => el.getAttribute('id'))
    expect(ids.length).toBeGreaterThan(0)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('returns null cleanly for unknown illustration types', () => {
    const { container } = render(<CapabilityIllustration type="unknown" />)
    expect(container.firstChild).toBeNull()
  })
})
