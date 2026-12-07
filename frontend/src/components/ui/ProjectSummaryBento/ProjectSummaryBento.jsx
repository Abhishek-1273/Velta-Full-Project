import { useCallback, useEffect, useRef, useState } from 'react'
import { m as motion, useReducedMotion } from 'framer-motion'
import {
  BsArrowRight,
  BsCameraReelsFill,
  BsCheck2,
  BsCodeSlash,
  BsPaletteFill,
  BsShieldCheck,
  BsWhatsapp,
} from 'react-icons/bs'
import styles from './ProjectSummaryBento.module.css'

const DELIVERABLE_CARDS = [
  {
    id: 'brand',
    num: '01',
    tone: 'toneIvory',
    eyebrow: 'Brand System',
    metric: 'Navy & Gold Identity',
    title: 'Monogram & Visual Language',
    points: [
      'Vector KIN monogram & scalable brand lockups',
      'Typography scale & WCAG color token guidelines',
    ],
    icon: <BsPaletteFill aria-hidden="true" />,
  },
  {
    id: 'web',
    num: '02',
    tone: 'toneNavy',
    eyebrow: 'Web & Local SEO',
    metric: '4.9★ · #1 Local Pack',
    title: 'kinpropertymanagement.com',
    points: [
      'Verified RERA listings with zero-reload Pune filters',
      'Google Maps authority across 6 core Pune corridors',
    ],
    icon: <BsCodeSlash aria-hidden="true" />,
  },
  {
    id: 'reels',
    num: '03',
    tone: 'tonePaper',
    eyebrow: 'Property Reels',
    metric: '1M+ Organic Views',
    title: 'Walkthrough Reels Engine',
    points: [
      'Hindi & English 3-second hook video production',
      '1K+ organic followers & WhatsApp DM leads at ₹0 ads',
    ],
    icon: <BsCameraReelsFill aria-hidden="true" />,
  },
  {
    id: 'kinflow',
    num: '04',
    tone: 'toneStone',
    eyebrow: 'Custom Real-Estate App',
    metric: '< 60s Lead Alert',
    title: 'PropVia Private App',
    points: [
      'AI-assisted WhatsApp alerts for every real-estate lead',
      'Locality routing, site-visit tracking & admin hub',
    ],
    icon: <BsWhatsapp aria-hidden="true" />,
  },
  {
    id: 'ownership',
    num: '05',
    tone: 'toneObsidian',
    eyebrow: 'Full Handover',
    metric: 'Zero Agency Lock-In',
    title: '100% Code & Asset Ownership',
    points: [
      'Complete custom codebases & Figma design files',
      'Full domain, GBP, reel archive & account control',
    ],
    icon: <BsShieldCheck aria-hidden="true" />,
  },
]

const LEARNINGS = [
  {
    num: '01',
    title: 'Speed Matters Most',
    text: 'Buyers inquire with multiple agencies at once. Routing leads on WhatsApp in < 60s won conversions.',
  },
  {
    num: '02',
    title: 'Hyper-Local Corridors Win',
    text: 'Focused Baner, Wakad, and Kharadi targeting pulled serious homebuyers over broad city ads.',
  },
  {
    num: '03',
    title: 'Zero-Friction Internal Tools',
    text: 'WhatsApp-first notifications ensured 100% daily adoption by field brokers from day one.',
  },
]

const SWAP_INTERVAL_MS = 3600

const SPRING_STACK = {
  type: 'spring',
  stiffness: 260,
  damping: 26,
  mass: 0.9,
}

/**
 * Editorial Split + ReactBits-inspired 3D CardSwap Deliverable Stack
 * with physical drop-and-tuck transitions and multi-tone card surfaces.
 */
export default function ProjectSummaryBento() {
  const reduceMotion = useReducedMotion()
  const [order, setOrder] = useState(() => DELIVERABLE_CARDS.map((_, i) => i))
  const [inView, setInView] = useState(true)
  const stageRef = useRef(null)

  useEffect(() => {
    const el = stageRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    let visible = true
    const sync = () => setInView(visible && !document.hidden)
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
        sync()
      },
      { rootMargin: '120px 0px' }
    )
    io.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  const [droppingIdx, setDroppingIdx] = useState(null)
  const [isPaused, setIsPaused] = useState(false)
  const dropTimerRef = useRef(null)

  const triggerDropNext = useCallback(() => {
    if (droppingIdx !== null) return
    if (reduceMotion) {
      setOrder((prev) => [...prev.slice(1), prev[0]])
      return
    }
    const front = order[0]
    setDroppingIdx(front)
    dropTimerRef.current = window.setTimeout(() => {
      setOrder((prev) => [...prev.slice(1), prev[0]])
      setDroppingIdx(null)
    }, 300)
  }, [droppingIdx, order, reduceMotion])

  const bringToFront = (targetIdx) => {
    if (dropTimerRef.current) {
      window.clearTimeout(dropTimerRef.current)
      dropTimerRef.current = null
    }
    setDroppingIdx(null)
    setOrder((prev) => {
      const pos = prev.indexOf(targetIdx)
      if (pos <= 0) return prev
      return [...prev.slice(pos), ...prev.slice(0, pos)]
    })
  }

  useEffect(() => {
    return () => {
      if (dropTimerRef.current) window.clearTimeout(dropTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (reduceMotion || isPaused || !inView || droppingIdx !== null) return undefined
    const timer = window.setTimeout(triggerDropNext, SWAP_INTERVAL_MS)
    return () => window.clearTimeout(timer)
  }, [droppingIdx, inView, isPaused, reduceMotion, triggerDropNext])

  const activeIdx = order[0]
  const total = DELIVERABLE_CARDS.length

  return (
    <div className={styles.splitGrid}>
      {/* Left Column: Clean Editorial Takeaways (zero bottom pills) */}
      <div className={styles.leftCol}>
        <div className={styles.leftHeader}>
          <span className={styles.sectionLabel}>Key Takeaways</span>
          <h3 className={styles.leftTitle}>Built for Speed, Local Trust &amp; Ownership</h3>
        </div>

        <ul className={styles.takeawayList}>
          {LEARNINGS.map((item) => (
            <li key={item.num} className={styles.takeawayRow}>
              <span className={styles.takeawayNum}>{item.num}</span>
              <div className={styles.takeawayBody}>
                <h4 className={styles.takeawayHeading}>{item.title}</h4>
                <p className={styles.takeawayDesc}>{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Right Column: Physical Drop-and-Tuck Multi-Tone 3D CardSwap Stack */}
      <div
        ref={stageRef}
        className={styles.rightStage}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className={styles.cardSwapDeck}>
          {DELIVERABLE_CARDS.map((card, cardIdx) => {
            const rawSlot = order.indexOf(cardIdx)
            const isDropping = droppingIdx === cardIdx
            // Shift visible behind cards forward immediately while top card drops away
            const visualSlot =
              droppingIdx !== null && !isDropping ? Math.max(0, rawSlot - 1) : rawSlot
            const isFront = !isDropping && visualSlot === 0

            const targetPose = isDropping
              ? {
                  x: -14,
                  y: 165,
                  scale: 0.94,
                  rotateZ: -4.5,
                  opacity: 0,
                }
              : {
                  x: visualSlot * 14,
                  y: -visualSlot * 16,
                  scale: 1 - visualSlot * 0.045,
                  rotateZ: reduceMotion ? 0 : visualSlot * 1.15,
                  opacity: visualSlot <= 3 ? 1 - visualSlot * 0.12 : 0.4,
                }

            return (
              <motion.article
                key={card.id}
                onClick={isFront ? triggerDropNext : () => bringToFront(cardIdx)}
                className={`${styles.swapCard} ${styles[card.tone]} ${isFront ? styles.swapCardFront : ''}`}
                initial={false}
                animate={targetPose}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : isDropping
                      ? { duration: 0.3, ease: [0.32, 0, 0.67, 0] }
                      : SPRING_STACK
                }
                style={{
                  zIndex: isDropping ? total + 2 : total - visualSlot,
                  pointerEvents: !isDropping && visualSlot <= 3 ? 'auto' : 'none',
                }}
                aria-label={`${card.num}: ${card.title}`}
              >
                <div className={styles.cardTopBar}>
                  <span className={styles.cardStepBadge}>
                    <span className={styles.cardIcon}>{card.icon}</span>
                    <span>
                      {card.num} / 0{total} &middot; {card.eyebrow}
                    </span>
                  </span>
                  <span className={styles.deliveredBadge}>
                    <BsCheck2 aria-hidden="true" />
                    <span>Delivered</span>
                  </span>
                </div>

                <div className={styles.cardCenter}>
                  <span className={styles.cardMetric}>{card.metric}</span>
                  <h4 className={styles.cardHeading}>{card.title}</h4>
                  <ul className={styles.cardPoints}>
                    {card.points.map((pt) => (
                      <li key={pt} className={styles.cardPointItem}>
                        <BsCheck2 aria-hidden="true" className={styles.cardPointCheck} />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={styles.cardBottomBar}>
                  <div className={styles.progressTrack} aria-hidden="true">
                    {isFront && !reduceMotion && !isPaused && droppingIdx === null && (
                      <motion.span
                        key={`progress-${activeIdx}`}
                        className={styles.progressFill}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: SWAP_INTERVAL_MS / 1000, ease: 'linear' }}
                      />
                    )}
                  </div>
                  <span className={styles.swapHint}>
                    <span>Next</span>
                    <BsArrowRight aria-hidden="true" />
                  </span>
                </div>
              </motion.article>
            )
          })}
        </div>

        {/* Minimal clickable indicator bars below deck */}
        <div className={styles.stepBars} role="tablist" aria-label="Delivered deliverables">
          {DELIVERABLE_CARDS.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              role="tab"
              aria-label={`Deliverable ${card.num}: ${card.eyebrow}`}
              aria-selected={activeIdx === idx}
              onClick={() => bringToFront(idx)}
              className={`${styles.stepBar} ${activeIdx === idx ? styles.stepBarActive : ''}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
