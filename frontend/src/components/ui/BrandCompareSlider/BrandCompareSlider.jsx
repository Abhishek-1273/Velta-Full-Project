import { useCallback, useEffect, useRef, useState } from 'react'
import { BsChevronLeft, BsChevronRight } from 'react-icons/bs'
import styles from './BrandCompareSlider.module.css'

/**
 * Interactive split-screen Before/After Brand Identity comparator.
 * Starts slightly offset at 32% so both legacy contrast and the full
 * flagship monogram lockup remain clearly legible at first glance.
 */
export default function BrandCompareSlider() {
  const [splitPercent, setSplitPercent] = useState(32)
  const [isDragging, setIsDragging] = useState(false)
  const stageRef = useRef(null)
  const moveRafRef = useRef(0)
  const pendingClientXRef = useRef(0)

  const updateFromClientX = useCallback((clientX) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const raw = ((clientX - rect.left) / Math.max(1, rect.width)) * 100
    const clamped = Math.min(92, Math.max(8, raw))
    setSplitPercent(clamped)
  }, [])

  useEffect(() => () => {
    if (moveRafRef.current) cancelAnimationFrame(moveRafRef.current)
  }, [])

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    setIsDragging(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    updateFromClientX(e.clientX)
  }

  const handlePointerMove = (e) => {
    if (!isDragging) return
    pendingClientXRef.current = e.clientX
    if (!moveRafRef.current) {
      moveRafRef.current = requestAnimationFrame(() => {
        moveRafRef.current = 0
        updateFromClientX(pendingClientXRef.current)
      })
    }
  }

  const handlePointerEnd = (e) => {
    if (!isDragging) return
    setIsDragging(false)
    if (e.currentTarget?.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      setSplitPercent((p) => Math.max(8, p - 4))
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      setSplitPercent((p) => Math.min(92, p + 4))
    }
  }

  return (
    <div className={styles.compareWrap}>
      <div
        ref={stageRef}
        className={styles.compareStage}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        role="slider"
        aria-label="Compare old branding versus new KIN Property identity"
        aria-valuemin={8}
        aria-valuemax={92}
        aria-valuenow={Math.round(splitPercent)}
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        {/* LEFT LAYER: BEFORE (LEGACY BRANDING) */}
        <div
          className={`${styles.layerBase} ${styles.beforeLayer}`}
          style={{ clipPath: `inset(0 ${(100 - splitPercent).toFixed(2)}% 0 0)` }}
        >
          <span className={styles.cornerLabelLight}>Before</span>

          <div className={styles.centerLockup}>
            <span className={styles.legacyRoof} aria-hidden="true">&#8962;</span>
            <span className={styles.legacyBrandName}>KIN PROPERTY</span>
            <span className={styles.legacyTagline}>Deals &bull; Rent &bull; Sale</span>
          </div>
        </div>

        {/* RIGHT LAYER: AFTER (NEW FLAGSHIP IDENTITY) */}
        <div
          className={`${styles.layerBase} ${styles.afterLayer}`}
          style={{ clipPath: `inset(0 0 0 ${splitPercent.toFixed(2)}%)` }}
        >
          <span className={styles.cornerLabelDark}>After</span>

          <div className={styles.centerLockup}>
            <div className={styles.crestBadge}>
              <img
                src="/logo/kin-logo.webp"
                alt="KIN Property Monogram"
                className={styles.flagshipLogoImg}
                draggable={false} loading="lazy" decoding="async" />
            </div>
            <span className={styles.flagshipBrandName}>KIN</span>
            <span className={styles.flagshipTagline}>Property Management</span>
          </div>
        </div>

        {/* VERTICAL DIVIDER + SLIM HANDLE */}
        <div
          className={styles.splitDivider}
          style={{ left: `${splitPercent.toFixed(2)}%` }}
          aria-hidden="true"
        >
          <div className={styles.splitHandle}>
            <BsChevronLeft />
            <BsChevronRight />
          </div>
        </div>
      </div>
    </div>
  )
}
