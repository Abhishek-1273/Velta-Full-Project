import { useEffect, useRef, useState } from 'react'
import { m as motion, useReducedMotion } from 'framer-motion'
import { FaPlay } from 'react-icons/fa'
import styles from './Folder.module.css'

/**
 * Scroll-driven Minimal Frosted Glass Folder that unfolds into an unobstructed
 * Samsung Galaxy S25 Ultra BounceCards spread with elastic neighbor push-apart physics,
 * and folds back cleanly as the user scrolls past.
 */
export default function Folder({
  label = 'Viral Reels',
  subLabel = '3 Hit Edits · 268K+ Views',
  items = [],
  onItemClick,
  tabPosition = 'right',
  openOn = 'scroll',
  peek = true,
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const [isCompact, setIsCompact] = useState(false)
  const containerRef = useRef(null)
  const openedSettledRef = useRef(false)
  const reduceMotion = useReducedMotion()
  const isScrollDriven = openOn === 'scroll'

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)')
    const sync = () => setIsCompact(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Clear hover/tilt state whenever user switches tabs (e.g. after clicking a Reel) or returns
  useEffect(() => {
    const resetInteractiveState = () => {
      setHoveredIdx(null)
      setTilt({ rx: 0, ry: 0 })
    }
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        resetInteractiveState()
      }
    }
    window.addEventListener('blur', resetInteractiveState)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      window.removeEventListener('blur', resetInteractiveState)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  // Pure scroll-driven open & close with hysteresis to avoid boundary flicker
  useEffect(() => {
    if (!isScrollDriven) return undefined

    let rafId = 0
    const evaluateScroll = () => {
      rafId = 0
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || document.documentElement.clientHeight
      if (!vh) return

      const centerY = rect.top + rect.height * 0.5
      setIsOpen((prev) => {
        if (!prev) {
          return centerY >= vh * 0.28 && centerY <= vh * 0.72
        }
        return centerY >= vh * 0.18 && centerY <= vh * 0.85
      })
    }

    const scheduleCheck = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(evaluateScroll)
    }

    evaluateScroll()
    window.addEventListener('scroll', scheduleCheck, { passive: true })
    window.addEventListener('resize', scheduleCheck, { passive: true })
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', scheduleCheck)
      window.removeEventListener('resize', scheduleCheck)
    }
  }, [isScrollDriven])

  useEffect(() => {
    if (!isOpen) {
      setHoveredIdx(null)
      openedSettledRef.current = false
      return undefined
    }

    const settleId = window.setTimeout(() => {
      openedSettledRef.current = true
    }, 340)

    if (isScrollDriven) {
      return () => window.clearTimeout(settleId)
    }

    const handleOutside = (event) => {
      if (
        event.target instanceof Node &&
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false)
      }
    }

    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handleOutside)
    window.addEventListener('keydown', handleKey)
    return () => {
      window.clearTimeout(settleId)
      document.removeEventListener('pointerdown', handleOutside)
      window.removeEventListener('keydown', handleKey)
    }
  }, [isOpen, isScrollDriven])

  const tiltRafRef = useRef(0)

  const handleMouseMove = (event) => {
    if (reduceMotion || isOpen) return
    const targetEl = event.currentTarget
    const clientX = event.clientX
    const clientY = event.clientY
    if (tiltRafRef.current) return
    tiltRafRef.current = requestAnimationFrame(() => {
      tiltRafRef.current = 0
      if (!targetEl) return
      const rect = targetEl.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const px = (clientX - rect.left) / rect.width - 0.5
      const py = (clientY - rect.top) / rect.height - 0.5
      setTilt({
        rx: Number((-py * 8).toFixed(2)),
        ry: Number((px * 10).toFixed(2)),
      })
    })
  }

  const resetTilt = () => {
    if (tiltRafRef.current) {
      cancelAnimationFrame(tiltRafRef.current)
      tiltRafRef.current = 0
    }
    if (tilt.rx !== 0 || tilt.ry !== 0) {
      setTilt({ rx: 0, ry: 0 })
    }
  }

  const mid = (items.length - 1) / 2
  const getCardAnimate = (index) => {
    const offset = index - mid
    if (!isOpen) {
      return {
        x: offset * (isCompact ? 24 : 34),
        y: peek ? (isCompact ? -4 : 12) + Math.abs(offset) * 5 : 48,
        rotate: offset * 6,
        scale: (isCompact ? 0.42 : 0.42) - Math.abs(offset) * 0.02,
        opacity: peek ? 1 : 0,
      }
    }

    const spreadX = isCompact ? 104 : 202
    const baseX = offset * spreadX
    const baseY = (isCompact ? -8 : -10) + Math.abs(offset) * 10
    const baseRot = offset * (isCompact ? 6.5 : 8)
    const baseScale = offset === 0 ? 1.0 : 0.96

    if (hoveredIdx !== null) {
      if (index === hoveredIdx) {
        return {
          x: baseX,
          y: baseY - (isCompact ? 8 : 12),
          rotate: 0,
          scale: 1.05,
          opacity: 1,
        }
      }
      const dir = index < hoveredIdx ? -1 : 1
      const pushDist = isCompact ? 26 : 50
      const bump = Math.abs(index - hoveredIdx) === 1 ? pushDist : pushDist * 1.12
      return {
        x: baseX + dir * bump,
        y: baseY + 6,
        rotate: baseRot + dir * 2,
        scale: 0.93,
        opacity: 1,
      }
    }

    return {
      x: baseX,
      y: baseY,
      rotate: baseRot,
      scale: baseScale,
      opacity: 1,
    }
  }

  return (
    <div
      ref={containerRef}
      className={`${styles.folderRoot} ${className}`}
      data-open={isOpen ? 'true' : 'false'}
    >
      <div
        className={styles.folderStage}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
      >
        {/* 3 Samsung S25 Ultra BounceCards Layer */}
        <div role="group"
          className={styles.cardsLayer}
          aria-label={`${label} reel cards`}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {items.map((item, idx) => {
            const isCenter = idx === Math.round(mid)
            const isHovered = hoveredIdx === idx
            const cardZ = !isOpen
              ? 6 - Math.abs(idx - mid)
              : isHovered
                ? 30
                : isCenter
                  ? 16
                  : 12 - idx
            return (
              <motion.div
                key={item.title || idx}
                className={styles.phoneSlot}
                style={{ zIndex: cardZ }}
                initial={false}
                animate={getCardAnimate(idx)}
                onMouseEnter={() => {
                  if (isOpen) setHoveredIdx(idx)
                }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : {
                        type: 'spring',
                        stiffness: hoveredIdx !== null ? 350 : 280,
                        damping: hoveredIdx !== null ? 22 : 18,
                        mass: 0.85,
                        delay: isOpen && !openedSettledRef.current && hoveredIdx === null ? idx * 0.055 : 0,
                      }
                }
              >
                <div className={styles.phoneBundle}>
                  <button
                    type="button"
                    className={`${styles.s25Chassis} ${isOpen ? styles.s25Open : styles.s25Closed}`}
                    tabIndex={isOpen ? 0 : -1}
                    aria-hidden={!isOpen}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (!isOpen) return
                      setHoveredIdx(null)
                      e.currentTarget.blur()
                      if (onItemClick) onItemClick(item, idx)
                    }}
                    aria-label={`Watch ${item.views || item.title} reel on Instagram`}
                  >
                    <div className={styles.phoneSpeaker} aria-hidden="true" />
                    <div className={styles.phoneCameraDot} aria-hidden="true" />
                    <div className={styles.phoneScreen}>
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.title || `Reel ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                        />
                      )}
                      <div className={styles.screenGlare} aria-hidden="true" />
                      {isOpen && (
                        <span className={styles.cardPlayPill} aria-hidden="true">
                          <FaPlay size={10} />
                        </span>
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <span className={styles.reelLabelPill}>
                      <strong>{item.views}</strong>
                      <span>{item.title}</span>
                    </span>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Soothing Frosted Porcelain / Smoked Slate 3D Folder Shell */}
        <motion.div
          className={styles.folderShellWrap}
          initial={false}
          animate={
            isOpen
              ? { y: 112, scale: 0.72, opacity: 0, pointerEvents: 'none' }
              : { y: 0, scale: 1, opacity: 1, pointerEvents: 'auto' }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 280, damping: 24 }
          }
        >
          <div
            className={styles.folderRig}
            style={{
              transform: reduceMotion || isOpen
                ? undefined
                : `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <div
              className={`${styles.folderBack} ${tabPosition === 'left' ? styles.tabLeft : styles.tabRight}`}
              aria-hidden="true"
            >
              <span className={styles.folderTab}>
                <span className={styles.tabAccentDot} />
                <span>{items.length} REELS</span>
              </span>
            </div>

            <div className={styles.folderFront} aria-hidden="true">
              <div className={styles.flapSheen} />
              <div className={styles.flapTopRow}>
                <span className={styles.flapArchiveTag}>ORGANIC ARCHIVE</span>
                <span className={styles.flapGoldLine} />
              </div>
              <div className={styles.flapLabelRow}>
                <div className={styles.flapTitles}>
                  <strong>{label}</strong>
                  <span>{subLabel}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className={styles.folderFooterRow}>
        <p className={styles.folderHint}>
          {isOpen
            ? 'Tap any reel to watch on Instagram · Scroll past to fold away'
            : 'Scroll through to unfold all 3 viral Reels'}
        </p>
      </div>
    </div>
  )
}
