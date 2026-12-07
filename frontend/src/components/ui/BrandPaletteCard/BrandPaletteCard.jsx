import { useState } from 'react'
import styles from './BrandPaletteCard.module.css'

const KIN_COLORS = [
  { hex: '071A2F', name: 'Navy Primary', lightText: true },
  { hex: '1E3A8A', name: 'Royal Blue', lightText: true },
  { hex: 'D4AF37', name: 'Warm Gold', lightText: false },
  { hex: 'E8C84A', name: 'Champagne', lightText: false },
  { hex: 'F4F0EA', name: 'Surface', lightText: false },
]

/**
 * Compact 21st.dev-style interactive Color Palette strip card.
 * Color name and hex reveal inside the expanded strip itself with zero extra bars.
 */
export default function BrandPaletteCard() {
  const [activeIdx, setActiveIdx] = useState(0)
  const [copiedHex, setCopiedHex] = useState('')

  const handleCopy = async (hex, idx) => {
    setActiveIdx(idx)
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(`#${hex}`)
      }
      setCopiedHex(hex)
      window.setTimeout(() => {
        setCopiedHex((prev) => (prev === hex ? '' : prev))
      }, 1500)
    } catch {
      setCopiedHex('')
    }
  }

  return (
    <div className={styles.paletteCard} aria-label="KIN Property interactive color palette">
      {KIN_COLORS.map((color, idx) => {
        const isExpanded = activeIdx === idx
        const isCopied = copiedHex === color.hex

        return (
          <button
            key={color.hex}
            type="button"
            className={`${styles.strip} ${isExpanded ? styles.stripExpanded : ''}`}
            style={{
              backgroundColor: `#${color.hex}`,
              color: color.lightText ? '#FFFFFF' : '#18181B',
            }}
            onMouseEnter={() => setActiveIdx(idx)}
            onFocus={() => setActiveIdx(idx)}
            onClick={() => handleCopy(color.hex, idx)}
          >
            <div className={styles.stripMeta}>
              <span className={styles.hexText}>
                {isCopied ? 'Copied' : `#${color.hex}`}
              </span>{' '}
              <span className={styles.nameText}>{color.name}</span>
              <span className={styles.srOnly}> — Copy color swatch</span>
            </div>
          </button>
        )
      })}
    </div>
  )
}
