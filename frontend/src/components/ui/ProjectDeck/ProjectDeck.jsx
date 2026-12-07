import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  AnimatePresence,
  MotionConfig,
  animate,
  m as motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion'
import {
  BsArrowsAngleExpand,
  BsCheckCircleFill,
} from 'react-icons/bs'
import { syncLenisScroll } from '../../../hooks/useLenis.js'
import { useMediaQuery } from '../../../hooks/useMediaQuery.js'
import styles from './ProjectDeck.module.css'

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const clamp01 = (v) => clamp(v, 0, 1)
const easeOut = (t) => 1 - (1 - t) ** 3

const ENTER = 0.72

/**
 * How far card `j` has arrived (0 below viewport, 1 landed) at deck progress `v`.
 */
function arrived(j, v, count) {
  if (j <= 0) return 1
  const span = Math.max(1, count - 1)
  return easeOut(clamp01((v * span - (j - 1)) / ENTER))
}

function DeckCard({ project, index, count, progress, still, ground, enterTravel, stackStep, onOpenLightbox }) {
  const above = (v) => {
    let n = 0
    for (let j = index + 1; j < count; j++) {
      n += arrived(j, v, count)
    }
    return Math.min(3, n)
  }

  const y = useTransform(
    progress,
    (v) => `${(1 - arrived(index, v, count)) * enterTravel - above(v) * stackStep}svh`
  )
  const rotateX = useTransform(
    progress,
    (v) => -(1 - arrived(index, v, count)) * 20 + above(v) * 3.0
  )
  const scale = useTransform(
    progress,
    (v) => 0.92 + 0.08 * arrived(index, v, count) - above(v) * 0.036
  )
  const dim = useTransform(progress, (v) => above(v) * 0.06)
  const stillY = useTransform(progress, (v) =>
    arrived(index, v, count) >= 0.5 ? '0svh' : `${enterTravel}svh`
  )

  return (
    <motion.article
      aria-label={`${project.name}: ${project.summary}`}
      className={styles.cardWrap}
      style={{
        zIndex: index + 1,
        ...(still ? { y: stillY } : { y, rotateX, scale }),
      }}
    >
      <div className={styles.cardSurface} style={{ background: ground }}>
        <button
          type="button"
          onClick={() => onOpenLightbox(index)}
          className={styles.cardClickBtn}
          aria-label={`Open full preview of ${project.name}`}
        >
          <img
            src={project.image}
            alt={`${project.name} screen`}
            loading="eager"
            decoding="sync"
            className={styles.cardImg}
          />
          <span className={styles.expandHint} aria-hidden="true">
            <BsArrowsAngleExpand size={12} />
          </span>
        </button>

        {/* Inverted cutout screen label (plain info tag — no external link) */}
        <ScreenCutoutBadge
          num={project.num}
          label={project.screenTag}
          ground={ground}
        />

        <motion.div
          aria-hidden="true"
          className={styles.dimOverlay}
          style={{ opacity: still ? 0 : dim }}
        />
      </div>
    </motion.article>
  )
}

function ScreenCutoutBadge({ num, label, ground }) {
  const R = 16
  const cornerSvg = (
    <svg aria-hidden="true" width={R} height={R} viewBox={`0 0 ${R} ${R}`} className={styles.cornerSvg}>
      <path d={`M${R} 0 V${R} H0 A${R} ${R} 0 0 0 ${R} 0 Z`} fill={ground} />
    </svg>
  )

  return (
    <div className={styles.cutoutAnchor}>
      <div className={styles.cornerTop}>{cornerSvg}</div>
      <div className={styles.cornerLeft}>{cornerSvg}</div>

      <div className={styles.cutoutBadge} style={{ background: ground }}>
        <span className={styles.cutoutNum}>{num}</span>
        <span className={styles.cutoutTitle}>{label}</span>
      </div>
    </div>
  )
}

/**
 * Scroll-dealt 3D Project Deck with 1-by-1 wheel gating.
 * Each scroll gesture calmly stops and deals one screen at a time (01 -> 02 -> 03).
 */
export default function ProjectDeck({
  eyebrow,
  heading,
  subtitle,
  projects = [],
  ground = 'var(--bg)',
}) {
  const deckRef = useRef(null)
  const stageRef = useRef(null)
  const isMobileDeck = useMediaQuery('(max-width: 900px)')
  const reduceMotion = useReducedMotion() ?? false
  const count = projects.length || 1
  const [activeIdx, setActiveIdx] = useState(0)
  const [lightboxIdx, setLightboxIdx] = useState(null)

  useEffect(() => {
    if (lightboxIdx === null || typeof window === 'undefined') return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [lightboxIdx])

  // Preload all deck screenshots immediately so card stacking never flashes blank white
  useEffect(() => {
    if (typeof window === 'undefined') return
    projects.forEach((p) => {
      if (!p?.image) return
      const preload = new window.Image()
      preload.src = p.image
    })
  }, [projects])

  const progress = useMotionValue(0)
  const animCtrlRef = useRef(null)
  const gateRef = useRef({
    lockedStep: 0,
    cooldownUntil: 0,
    wheelControlledUntil: 0,
  })

  const getPinMetrics = useCallback(() => {
    const el = deckRef.current
    const stageEl = stageRef.current
    if (!el || typeof window === 'undefined') return null
    const rect = el.getBoundingClientRect()
    const stickTop = stageEl ? parseFloat(getComputedStyle(stageEl).top) || 0 : 0
    const stageH = stageEl ? stageEl.offsetHeight : window.innerHeight
    const docTop = window.scrollY + rect.top
    const pinStartY = docTop - stickTop
    const maxTravel = Math.max(1, el.offsetHeight - stageH)
    return { rect, stickTop, stageH, pinStartY, pinEndY: pinStartY + maxTravel, maxTravel }
  }, [])

  const goToStep = useCallback(
    (nextStep, syncScroll = true) => {
      const clamped = clamp(nextStep, 0, count - 1)
      const g = gateRef.current
      g.lockedStep = clamped
      setActiveIdx(clamped)

      const targetProgress = count > 1 ? clamped / (count - 1) : 0
      animCtrlRef.current?.stop()

      if (reduceMotion) {
        progress.set(targetProgress)
      } else {
        animCtrlRef.current = animate(progress, targetProgress, {
          duration: 0.76,
          ease: [0.22, 1, 0.36, 1],
        })
      }

      if (syncScroll) {
        const m = getPinMetrics()
        if (m) {
          syncLenisScroll(m.pinStartY + targetProgress * m.maxTravel)
        }
      }
    },
    [count, getPinMetrics, progress, reduceMotion]
  )

  useEffect(() => {
    const g = gateRef.current

    const handleWheel = (e) => {
      if (reduceMotion || window.innerWidth <= 900) return
      const m = getPinMetrics()
      if (!m) return

      const absY = Math.abs(e.deltaY)
      if (absY < 4) return

      const { rect, stickTop, stageH, pinStartY, pinEndY } = m
      const pinBottomEdge = stickTop + stageH
      const now = performance.now()
      const dir = e.deltaY > 0 ? 1 : -1

      // Catch downward scroll only once the heading & description scroll above the sticky edge
      if (
        dir > 0 &&
        rect.top > stickTop &&
        rect.top <= stickTop + 160 &&
        rect.top - Math.max(absY, 72) <= stickTop
      ) {
        e.preventDefault()
        g.cooldownUntil = now + 540
        g.wheelControlledUntil = now + 1100
        goToStep(0, false)
        syncLenisScroll(pinStartY + 1)
        return
      }

      // Catch upward scroll re-entering from Live Bar/Chapter 4 cleanly on card 03
      if (
        dir < 0 &&
        rect.bottom < pinBottomEdge &&
        rect.bottom >= pinBottomEdge - 160 &&
        rect.bottom + Math.max(absY, 72) >= pinBottomEdge
      ) {
        e.preventDefault()
        g.cooldownUntil = now + 540
        g.wheelControlledUntil = now + 1100
        goToStep(count - 1, false)
        syncLenisScroll(pinEndY - 1)
        return
      }

      const isPinned = rect.top <= stickTop + 10 && rect.bottom >= pinBottomEdge - 10
      if (!isPinned) return

      const atEndBoundary =
        (dir > 0 && g.lockedStep >= count - 1) || (dir < 0 && g.lockedStep <= 0)

      if (atEndBoundary) {
        if (now < g.cooldownUntil) {
          e.preventDefault()
        }
        return
      }

      // Gate wheel so 1 gesture strictly deals 1 card with calm settle cooldown
      e.preventDefault()

      if (now < g.cooldownUntil) return

      g.cooldownUntil = now + 700
      g.wheelControlledUntil = now + 1150
      goToStep(g.lockedStep + dir, true)
    }

    let scrollRaf = 0
    let targetRatio = progress.get()
    let currentRatio = progress.get()

    const tickMobileScrub = () => {
      scrollRaf = 0
      const m = getPinMetrics()
      if (m) {
        targetRatio = clamp01((m.stickTop - m.rect.top) / m.maxTravel)
      }
      const diff = targetRatio - currentRatio
      if (reduceMotion || Math.abs(diff) < 0.001) {
        currentRatio = targetRatio
      } else {
        currentRatio += diff * 0.16
        scrollRaf = requestAnimationFrame(tickMobileScrub)
      }
      progress.set(currentRatio)
      const nearIdx = clamp(Math.round(currentRatio * (count - 1)), 0, count - 1)
      if (nearIdx !== g.lockedStep) {
        g.lockedStep = nearIdx
        setActiveIdx(nearIdx)
      }
    }

    const syncStepOnScroll = () => {
      scrollRaf = 0
      const m = getPinMetrics()
      if (!m) return
      const now = performance.now()
      if (now <= g.wheelControlledUntil) {
        currentRatio = progress.get()
        return
      }

      if (window.innerWidth <= 900) {
        tickMobileScrub()
        return
      }

      const ratio = clamp01((m.stickTop - m.rect.top) / m.maxTravel)
      const discreteStep = clamp(Math.round(ratio * (count - 1)), 0, count - 1)
      if (discreteStep !== g.lockedStep) {
        goToStep(discreteStep, false)
      }
    }

    const handleScroll = () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(syncStepOnScroll)
    }

    window.addEventListener('wheel', handleWheel, { passive: false, capture: true })
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      if (scrollRaf) cancelAnimationFrame(scrollRaf)
      window.removeEventListener('wheel', handleWheel, { capture: true })
      window.removeEventListener('scroll', handleScroll)
      animCtrlRef.current?.stop()
    }
  }, [count, getPinMetrics, goToStep, progress, reduceMotion])

  const handleStepSelect = (idx) => {
    const now = performance.now()
    gateRef.current.cooldownUntil = now + 700
    gateRef.current.wheelControlledUntil = now + 1150
    goToStep(idx, true)
  }

  const current = projects[activeIdx] || projects[0]

  return (
    <MotionConfig reducedMotion="user">
      <div className={styles.deckShell}>
        {(eyebrow || heading || subtitle) ? (
          <div className={styles.deckHeader}>
            {eyebrow ? <span className={styles.deckEyebrow}>{eyebrow}</span> : null}
            {heading ? <h2 className={styles.deckHeading}>{heading}</h2> : null}
            {subtitle ? <p className={styles.deckSubtitle}>{subtitle}</p> : null}
          </div>
        ) : null}

        <section
          ref={deckRef}
          className={styles.deckRunway}
          style={{ height: `${Math.max(1, count) * (isMobileDeck ? 78 : 90)}svh` }}
          aria-label="KIN Property Website Platform Showcase"
        >
          <div ref={stageRef} className={styles.stickyStage}>
            <div className={styles.splitLayout}>
            {/* LEFT COLUMN: SYNCED EDITORIAL INFO */}
            {current ? (
              <div key={current.num} className={styles.infoColumn}>
                <div className={styles.stepMeta}>
                  <span className={styles.stepCounter}>
                    {current.num} / 0{count}
                  </span>
                  <span className={styles.stepPill}>{current.metric}</span>
                </div>

                <h3 className={styles.infoTitle}>{current.name}</h3>
                <p className={styles.infoSummary}>{current.summary}</p>

                <ul className={styles.infoList}>
                  {current.bullets?.map((point, idx) => (
                    <li key={idx} className={styles.infoListItem}>
                      <BsCheckCircleFill aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className={styles.stepBars} role="tablist" aria-label="Website screens">
                  {projects.map((p, idx) => (
                    <button
                      key={p.num}
                      type="button"
                      role="tab"
                      aria-label={`Screen ${p.num}: ${p.name}`}
                      aria-selected={idx === activeIdx}
                      onClick={() => handleStepSelect(idx)}
                      className={`${styles.stepBar} ${idx === activeIdx ? styles.stepBarActive : ''}`}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {/* RIGHT COLUMN: 3D SCROLL-DEALT WEBSITE DECK */}
            <div className={styles.deckColumn}>
              {projects.map((project, idx) => (
                <DeckCard
                  key={`${project.num}-${idx}`}
                  project={project}
                  index={idx}
                  count={count}
                  progress={progress}
                  still={reduceMotion}
                  ground={ground}
                  enterTravel={isMobileDeck ? 46 : 108}
                  stackStep={isMobileDeck ? 1.15 : 1.55}
                  onOpenLightbox={setLightboxIdx}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {lightboxIdx !== null && projects[lightboxIdx] && (
              <motion.div
                className={styles.lightboxBackdrop}
                role="dialog"
                aria-modal="true"
                aria-label={`${projects[lightboxIdx].name} full preview`}
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setLightboxIdx(null)}
              >
                <motion.img
                  src={projects[lightboxIdx].image}
                  alt={`${projects[lightboxIdx].name} full screen preview`}
                  className={styles.lightboxImg}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 6 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  onClick={(e) => e.stopPropagation()}
                />
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </MotionConfig>
  )
}
