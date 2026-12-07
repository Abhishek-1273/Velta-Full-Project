import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BsArrowRight } from 'react-icons/bs'
import { syncLenisScroll } from '../../../hooks/useLenis.js'
import styles from './MomentumRing.module.css'

function normalizeWrappedDiff(deg) {
  return ((deg % 360) + 540) % 360 - 180
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val))
}

function easeOutQuint(t) {
  return 1 - Math.pow(1 - t, 4.2)
}

/**
 * Minimal Scroll-Synchronized 3D Ring.
 * Advances smoothly one deliverable at a time (01 -> 02 -> ... -> 06) using a calm,
 * eye-friendly 720ms cubic-quintic glide with razor-sharp typography.
 */
export default function MomentumRing({
  heading = 'Scope of Work',
  subtitle = 'Six integrated pillars — scroll through each deliverable',
  items = [],
  onNavigateChapter,
}) {
  const baseCount = items.length || 6

  // Duplicate the 6 pillars into a 12-face seamless ring (30° apart)
  // so peripheral curved cards frame both 01 and 06 evenly.
  const faces = useMemo(() => {
    if (!items.length) return []
    return items.length < 8 ? [...items, ...items] : items
  }, [items])

  const count = faces.length || 12
  const stepDeg = 360 / count

  const [activeSlot, setActiveSlot] = useState(0)

  const runwayRef = useRef(null)
  const stickyRef = useRef(null)
  const rotorRef = useRef(null)
  const faceRefs = useRef([])

  const stateRef = useRef({
    currentAngle: 0,
    startAngle: 0,
    targetAngle: 0,
    animStartTime: 0,
    animDuration: 720,
    animating: false,
    lockedStep: 0,
    lastDisplayedStep: 0,
    cooldownUntil: 0,
    wheelControlledUntil: 0,
    dragging: false,
    startX: 0,
    dragTriggered: false,
    movedDist: 0,
    radius: 695,
    rafId: 0,
  })

  const applyTransforms = useCallback(
    (angleDeg) => {
      const s = stateRef.current
      if (rotorRef.current) {
        rotorRef.current.style.transform = `translateZ(-${s.radius}px) rotateX(-3deg) rotateY(${angleDeg.toFixed(3)}deg)`
      }

      faceRefs.current.forEach((faceEl, i) => {
        if (!faceEl) return
        const worldDeg = angleDeg + i * stepDeg
        const wrapped = normalizeWrappedDiff(worldDeg)
        const absDeg = Math.abs(wrapped)

        const visible = absDeg < 62
        const isFront = absDeg < stepDeg * 0.4
        faceEl.style.opacity = visible ? (isFront ? '1' : '0.88') : '0'
        faceEl.style.visibility = visible ? 'visible' : 'hidden'
        faceEl.style.pointerEvents = visible ? 'auto' : 'none'
        faceEl.dataset.active = isFront ? 'true' : 'false'
        faceEl.setAttribute('aria-hidden', isFront ? 'false' : 'true')
      })
    },
    [stepDeg]
  )

  const startGlideToStep = useCallback(
    (nextIdx, syncDocScroll = true) => {
      const s = stateRef.current
      const clamped = clamp(nextIdx, 0, baseCount - 1)
      const nextTarget = -clamped * stepDeg

      s.lockedStep = clamped
      setActiveSlot(clamped)
      if (Math.abs(s.currentAngle - nextTarget) > 0.05 || s.targetAngle !== nextTarget) {
        s.startAngle = s.currentAngle
        s.targetAngle = nextTarget
        s.animStartTime = performance.now()
        s.animDuration = 720
        s.animating = true
      }

      if (syncDocScroll && runwayRef.current && typeof window !== 'undefined') {
        const el = runwayRef.current
        const stickyEl = stickyRef.current
        const rect = el.getBoundingClientRect()
        const stickTop = stickyEl ? parseFloat(getComputedStyle(stickyEl).top) || 0 : 0
        const stickH = stickyEl ? stickyEl.offsetHeight : window.innerHeight
        const docTop = window.scrollY + rect.top
        const maxScroll = Math.max(1, el.offsetHeight - stickH)
        const progress = baseCount > 1 ? clamped / (baseCount - 1) : 0
        syncLenisScroll(docTop - stickTop + progress * maxScroll)
      }
      s.wakeLoop?.()
    },
    [baseCount, stepDeg]
  )

  useEffect(() => {
    const s = stateRef.current

    const syncRadius = () => {
      if (typeof window === 'undefined') return
      s.radius = window.innerWidth <= 560 ? 560 : window.innerWidth <= 960 ? 600 : 695
      faceRefs.current.forEach((faceEl, i) => {
        if (!faceEl) return
        faceEl.style.transform = `rotateY(${i * stepDeg}deg) translateZ(${s.radius}px)`
      })
      applyTransforms(s.currentAngle)
    }

    syncRadius()
    window.addEventListener('resize', syncRadius, { passive: true })

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const handleWheel = (e) => {
      if (prefersReduced || window.innerWidth <= 768) return
      const el = runwayRef.current
      const stickyEl = stickyRef.current
      if (!el) return

      const absY = Math.abs(e.deltaY)
      if (absY < 4) return

      const rect = el.getBoundingClientRect()
      const stickTop = stickyEl ? parseFloat(getComputedStyle(stickyEl).top) || 0 : 0
      const stickH = stickyEl ? stickyEl.offsetHeight : window.innerHeight
      const docTop = window.scrollY + rect.top
      const now = performance.now()
      const dir = e.deltaY > 0 ? 1 : -1

      // Catch downward entry from Hero right on card 01
      if (dir > 0 && rect.top > stickTop && rect.top <= stickTop + 180 && rect.top - Math.max(absY, 72) <= stickTop) {
        e.preventDefault()
        s.cooldownUntil = now + 560
        s.wheelControlledUntil = now + 1100
        startGlideToStep(0, false)
        syncLenisScroll(docTop - stickTop + 1)
        return
      }

      const pinBottom = stickTop + stickH
      const isPinned = rect.top <= stickTop + 8 && rect.bottom >= pinBottom - 8
      if (!isPinned) return

      const atEndBoundary =
        (dir > 0 && s.lockedStep >= baseCount - 1) || (dir < 0 && s.lockedStep <= 0)

      if (atEndBoundary) {
        return
      }

      // Strictly lock wheel inside pinned carousel: 1 gesture = 1 card
      e.preventDefault()

      if (now < s.cooldownUntil) return

      s.cooldownUntil = now + 680
      s.wheelControlledUntil = now + 1150
      startGlideToStep(s.lockedStep + dir, true)
    }

    window.addEventListener('wheel', handleWheel, { passive: false, capture: true })

    let inView = true

    const stopLoop = () => {
      if (s.rafId) {
        window.cancelAnimationFrame(s.rafId)
        s.rafId = 0
      }
    }

    const tick = (now) => {
      s.rafId = 0
      const el = runwayRef.current
      if (el && now > s.wheelControlledUntil) {
        const stickyEl = stickyRef.current
        const rect = el.getBoundingClientRect()
        const stickTop = stickyEl ? parseFloat(getComputedStyle(stickyEl).top) || 0 : 0
        const stickH = stickyEl ? stickyEl.offsetHeight : window.innerHeight
        const maxScroll = Math.max(1, el.offsetHeight - stickH)
        const ratio = clamp((stickTop - rect.top) / maxScroll, 0, 1)
        const discreteStep = clamp(Math.round(ratio * (baseCount - 1)), 0, baseCount - 1)
        if (discreteStep !== s.lockedStep) {
          startGlideToStep(discreteStep, false)
        }
      }

      if (prefersReduced) {
        s.currentAngle = s.targetAngle
        s.animating = false
        applyTransforms(s.currentAngle)
      } else if (s.animating) {
        const elapsed = Math.max(0, now - s.animStartTime)
        const t = clamp(elapsed / s.animDuration, 0, 1)
        const eased = easeOutQuint(t)
        s.currentAngle = s.startAngle + (s.targetAngle - s.startAngle) * eased
        applyTransforms(s.currentAngle)

        if (t >= 1) {
          s.currentAngle = s.targetAngle
          s.animating = false
          applyTransforms(s.currentAngle)
        }
      }

      const nearestSlot = clamp(Math.round(-s.currentAngle / stepDeg), 0, baseCount - 1)
      if (nearestSlot !== s.lastDisplayedStep) {
        s.lastDisplayedStep = nearestSlot
        setActiveSlot(nearestSlot)
      }

      if (s.animating && ((inView && !document.hidden) || s.animating)) {
        s.rafId = window.requestAnimationFrame(tick)
      }
    }

    const startLoop = () => {
      if (!s.rafId && ((inView && !document.hidden) || s.animating)) {
        s.rafId = window.requestAnimationFrame(tick)
      }
    }
    s.wakeLoop = startLoop

    const io =
      typeof IntersectionObserver !== 'undefined' && runwayRef.current
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true
              if (inView) startLoop()
              else if (!s.animating) stopLoop()
            },
            { rootMargin: '250px 0px' }
          )
        : null
    if (runwayRef.current) io?.observe(runwayRef.current)

    const onScroll = () => startLoop()
    window.addEventListener('scroll', onScroll, { passive: true })

    const handleVisibilityChange = () => {
      if (document.hidden && !s.animating) stopLoop()
      else startLoop()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    tick(performance.now())

    return () => {
      s.wakeLoop = null
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', syncRadius)
      window.removeEventListener('wheel', handleWheel, { capture: true })
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      io?.disconnect()
      stopLoop()
    }
  }, [applyTransforms, baseCount, startGlideToStep, stepDeg])

  const scrollToStep = useCallback(
    (stepIdx) => {
      const now = performance.now()
      stateRef.current.cooldownUntil = now + 680
      stateRef.current.wheelControlledUntil = now + 1150
      startGlideToStep(stepIdx, true)
    },
    [startGlideToStep]
  )

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    const s = stateRef.current
    s.dragging = true
    s.startX = e.clientX
    s.dragTriggered = false
    s.movedDist = 0
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const handlePointerMove = (e) => {
    const s = stateRef.current
    if (!s.dragging || s.dragTriggered) return
    const dx = e.clientX - s.startX
    s.movedDist = Math.abs(dx)
    if (s.movedDist > 42) {
      s.dragTriggered = true
      const dir = dx < 0 ? 1 : -1
      scrollToStep(s.lockedStep + dir)
    }
  }

  const handlePointerEnd = (e) => {
    const s = stateRef.current
    if (!s.dragging) return
    s.dragging = false
    if (e.currentTarget?.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  return (
    <section id="project-snapshot" ref={runwayRef} className={styles.scrollRunway}>
      <div ref={stickyRef} className={styles.stickyFrame}>
        <div className={styles.headerBlock}>
          <h2 className={styles.heading}>{heading}</h2>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>

        <div
          className={styles.ringViewport}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          role="region"
          aria-label="KIN Property Scope of Work 3D Ring"
        >
          <div className={styles.perspectiveStage}>
            <div ref={rotorRef} className={styles.cylinderRotor}>
              {faces.map((item, idx) => {
                const logicalIdx = idx % baseCount
                const isFront = activeSlot === logicalIdx

                return (
                  <article
                    key={`${item.num}-${idx}`}
                    ref={(el) => {
                      faceRefs.current[idx] = el
                    }}
                    aria-hidden={idx >= baseCount ? 'true' : undefined}
                    className={styles.ringFace}
                    onClick={() => {
                      if (stateRef.current.movedDist > 12) return
                      if (isFront) {
                        onNavigateChapter?.(null, item.targetId)
                      } else {
                        scrollToStep(logicalIdx)
                      }
                    }}
                  >
                    <div className={styles.cardTopRow}>
                      <div className={styles.cardIcon}>
                        {item.icon}
                      </div>
                      <span className={styles.cardNum}>{item.num}</span>
                    </div>

                    <div className={styles.cardBody}>
                      <h3 className={styles.cardTitle}>{item.title}</h3>
                      <p className={styles.cardDesc}>{item.desc}</p>
                    </div>

                    <div className={styles.cardFooter}>
                      <span className={styles.cardMetric}>{item.metric}</span>
                      <span className={styles.cardLink}>
                        Chapter {item.num} <BsArrowRight aria-hidden="true" />
                      </span>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        </div>

        {items.length > 0 ? (
          <div className={styles.stepIndicators} role="tablist" aria-label="Deliverable steps">
            {items.map((item, idx) => (
              <button
                key={item.num}
                type="button"
                role="tab"
                aria-label={`Step ${item.num}: ${item.title}`}
                aria-selected={activeSlot === idx}
                className={`${styles.stepBar} ${activeSlot === idx ? styles.stepBarActive : ''}`}
                onClick={() => scrollToStep(idx)}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}
