import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import BentoWeb from './BentoWeb.jsx'
import BentoMobile from './BentoMobile.jsx'
import BentoAutomation from './BentoAutomation.jsx'
import BentoMarketing from './BentoMarketing.jsx'
import BentoContent from './BentoContent.jsx'
import BentoSEO from './BentoSEO.jsx'
import styles from './ServicesBento.module.css'

const BENTO_SLOTS = [
  { id: 'bento-web', top: '84px', zIndex: 10, accent: '#3b82f6', Component: BentoWeb },
  { id: 'bento-mobile', top: '92px', zIndex: 11, accent: '#8b5cf6', Component: BentoMobile },
  { id: 'bento-automation', top: '100px', zIndex: 12, accent: '#06b6d4', Component: BentoAutomation },
  { id: 'bento-marketing', top: '108px', zIndex: 13, accent: '#f43f5e', Component: BentoMarketing },
  { id: 'bento-content', top: '116px', zIndex: 14, accent: '#d97706', Component: BentoContent },
  { id: 'bento-seo', top: '124px', zIndex: 15, accent: '#10b981', Component: BentoSEO },
]

/**
 * Animates numeric metric tokens in place using GSAP without altering layout.
 * Restores exact original text string on completion.
 */
function animateMetricCounter(el, runningAnimations) {
  const original = el.textContent?.trim() || ''
  const match = original.match(/^(.*?)(\d+(?:\.\d+)?)(.*)$/)
  if (!match) return

  const [, prefix, numStr, suffix] = match
  const target = Number(numStr)
  if (!Number.isFinite(target) || target <= 1) return

  const state = { val: prefix.includes('Top') ? 1 : 0 }
  const anim = gsap.to(state, {
    val: target,
    duration: 1.05,
    delay: 0.16,
    ease: 'power4.out',
    onUpdate: () => {
      el.textContent = `${prefix}${Math.round(state.val)}${suffix}`
    },
    onComplete: () => {
      el.textContent = original
    },
  })
  runningAnimations.push(anim)
}

/**
 * Runs staggered GSAP entrance choreography for a single Bento suite's internal boxes.
 */
function runSuiteEntrance(suiteEl, runningAnimations) {
  if (suiteEl.dataset.bentoRevealed === 'true') return
  suiteEl.dataset.bentoRevealed = 'true'

  const cards = suiteEl.querySelectorAll(`.${styles.cardBase}`)
  const checks = suiteEl.querySelectorAll(`.${styles.heroCheckItem}`)
  const bars = suiteEl.querySelectorAll(`.${styles.statProgressBarFill}`)
  const stats = suiteEl.querySelectorAll(`.${styles.statNumber}`)

  if (cards.length > 0) {
    runningAnimations.push(
      gsap.fromTo(
        cards,
        { opacity: 0, y: 22, scale: 0.975 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.68,
          delay: 0.03,
          stagger: 0.075,
          ease: 'power4.out',
          clearProps: 'opacity,transform',
        }
      )
    )
  }

  if (checks.length > 0) {
    runningAnimations.push(
      gsap.fromTo(
        checks,
        { opacity: 0, x: -12 },
        {
          opacity: 1,
          x: 0,
          duration: 0.5,
          delay: 0.19,
          stagger: 0.065,
          ease: 'power2.out',
        }
      )
    )
  }

  if (bars.length > 0) {
    runningAnimations.push(
      gsap.fromTo(
        bars,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.92,
          delay: 0.22,
          ease: 'power4.out',
        }
      )
    )
  }

  stats.forEach((statEl) => animateMetricCounter(statEl, runningAnimations))
}

/**
 * Services Bento Directory with layered GSAP ScrollTrigger depth compression
 * and Anime.js internal card choreography, cursor spotlights, and 3D icon parallax.
 */
export default function ServicesBentoStack() {
  const sectionRef = useRef(null)
  const slotRefs = useRef([])

  useEffect(() => {
    const sectionEl = sectionRef.current
    if (!sectionEl) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) return

    gsap.registerPlugin(ScrollTrigger)

    const runningAnimations = []
    const slots = slotRefs.current.filter(Boolean)
    const suites = slots
      .map((slot) => slot.querySelector(`.${styles.bentoSuite}`))
      .filter(Boolean)

    // 1. GSAP ScrollTrigger: GPU-only outer sticky card depth compression on desktop
    const mm = gsap.matchMedia()
    mm.add('(min-width: 821px)', () => {
      suites.forEach((suiteEl) => {
        gsap.set(suiteEl, { clearProps: 'transform' })
      })

      for (let i = 0; i < slots.length - 1; i += 1) {
        const currentSuite = suites[i]
        const nextSlot = slots[i + 1]
        if (!currentSuite || !nextSlot) continue

        gsap.fromTo(
          currentSuite,
          { scale: 1, y: 0 },
          {
            scale: 0.955 - (slots.length - 2 - i) * 0.005,
            y: -12,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: nextSlot,
              start: 'top 92%',
              end: 'top 120px',
              scrub: 0.15,
              invalidateOnRefresh: true,
            },
          }
        )
      }
    })

    // 2. Anime.js: inner bento cards staggered entrance, checklist, bars & stat counters
    suites.forEach((suiteEl) => {
      suiteEl.dataset.bentoRevealed = 'false'
      const cards = suiteEl.querySelectorAll(`.${styles.cardBase}`)
      const checks = suiteEl.querySelectorAll(`.${styles.heroCheckItem}`)
      const bars = suiteEl.querySelectorAll(`.${styles.statProgressBarFill}`)
      cards.forEach((el) => {
        el.style.opacity = '0'
      })
      checks.forEach((el) => {
        el.style.opacity = '0'
      })
      bars.forEach((el) => {
        el.style.transform = 'scaleX(0)'
      })
    })

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          runSuiteEntrance(entry.target, runningAnimations)
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.06, rootMargin: '0px 0px 40px 0px' }
    )

    suites.forEach((suiteEl) => observer.observe(suiteEl))

    // 3. Lightweight pointer spotlight (active card only), 3D icon parallax & magnetic arrow
    const isFinePointer =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine)').matches

    const cleanups = []
    if (isFinePointer) {
      suites.forEach((suiteEl) => {
        let rafId = 0
        let lastEvent = null
        let lastHoveredCard = null

        const updatePointerEffects = () => {
          rafId = 0
          const e = lastEvent
          if (!e) return

          const hoveredCard = e.target instanceof Element ? e.target.closest(`.${styles.cardBase}`) : null
          if (lastHoveredCard && lastHoveredCard !== hoveredCard) {
            lastHoveredCard.style.setProperty('--mx', '-999px')
            lastHoveredCard.style.setProperty('--my', '-999px')
          }
          if (hoveredCard && suiteEl.contains(hoveredCard)) {
            const rect = hoveredCard.getBoundingClientRect()
            hoveredCard.style.setProperty('--mx', `${e.clientX - rect.left}px`)
            hoveredCard.style.setProperty('--my', `${e.clientY - rect.top}px`)
            lastHoveredCard = hoveredCard
          } else {
            lastHoveredCard = null
          }

          const iconBox = suiteEl.querySelector(`.${styles.cardIconSquare}`)
          if (iconBox) {
            if (hoveredCard === iconBox) {
              const rect = iconBox.getBoundingClientRect()
              const dx = (e.clientX - (rect.left + rect.width / 2)) / 52
              const dy = (e.clientY - (rect.top + rect.height / 2)) / 52
              const clampedX = Math.max(-1, Math.min(1, dx))
              const clampedY = Math.max(-1, Math.min(1, dy))
              iconBox.style.setProperty('--icon-ry', `${(clampedX * 10).toFixed(2)}deg`)
              iconBox.style.setProperty('--icon-rx', `${(-clampedY * 10).toFixed(2)}deg`)
              iconBox.style.setProperty('--icon-tx', `${(clampedX * 4).toFixed(2)}px`)
              iconBox.style.setProperty('--icon-ty', `${(clampedY * 4).toFixed(2)}px`)
            } else {
              iconBox.style.setProperty('--icon-rx', '0deg')
              iconBox.style.setProperty('--icon-ry', '0deg')
              iconBox.style.setProperty('--icon-tx', '0px')
              iconBox.style.setProperty('--icon-ty', '0px')
            }
          }

          const actionCard = suiteEl.querySelector(`.${styles.cardAction}`)
          const actionBtn = suiteEl.querySelector(`.${styles.actionCircleBtn}`)
          if (actionCard && actionBtn) {
            if (actionCard.matches(':hover')) {
              const btnRect = actionBtn.getBoundingClientRect()
              const pullX = Math.max(-6, Math.min(6, (e.clientX - (btnRect.left + btnRect.width / 2)) * 0.14))
              const pullY = Math.max(-5, Math.min(5, (e.clientY - (btnRect.top + btnRect.height / 2)) * 0.14))
              actionBtn.style.setProperty('--mag-x', `${pullX.toFixed(2)}px`)
              actionBtn.style.setProperty('--mag-y', `${pullY.toFixed(2)}px`)
            } else {
              actionBtn.style.setProperty('--mag-x', '0px')
              actionBtn.style.setProperty('--mag-y', '0px')
            }
          }
        }

        const onPointerMove = (e) => {
          lastEvent = e
          if (!rafId) {
            rafId = window.requestAnimationFrame(updatePointerEffects)
          }
        }

        const onPointerLeave = () => {
          if (rafId) {
            window.cancelAnimationFrame(rafId)
            rafId = 0
          }
          lastEvent = null
          if (lastHoveredCard) {
            lastHoveredCard.style.setProperty('--mx', '-999px')
            lastHoveredCard.style.setProperty('--my', '-999px')
            lastHoveredCard = null
          }
          const iconBox = suiteEl.querySelector(`.${styles.cardIconSquare}`)
          if (iconBox) {
            iconBox.style.setProperty('--icon-rx', '0deg')
            iconBox.style.setProperty('--icon-ry', '0deg')
            iconBox.style.setProperty('--icon-tx', '0px')
            iconBox.style.setProperty('--icon-ty', '0px')
          }
          const actionBtn = suiteEl.querySelector(`.${styles.actionCircleBtn}`)
          if (actionBtn) {
            actionBtn.style.setProperty('--mag-x', '0px')
            actionBtn.style.setProperty('--mag-y', '0px')
          }
        }

        suiteEl.addEventListener('pointermove', onPointerMove)
        suiteEl.addEventListener('pointerleave', onPointerLeave)
        cleanups.push(() => {
          if (rafId) window.cancelAnimationFrame(rafId)
          suiteEl.removeEventListener('pointermove', onPointerMove)
          suiteEl.removeEventListener('pointerleave', onPointerLeave)
        })
      })
    }

    return () => {
      observer.disconnect()
      mm.revert()
      runningAnimations.forEach((anim) => anim?.revert?.())
      cleanups.forEach((fn) => fn())
      suites.forEach((suiteEl) => {
        delete suiteEl.dataset.bentoRevealed
        suiteEl.querySelectorAll(`.${styles.cardBase}`).forEach((el) => {
          el.style.opacity = ''
          el.style.transform = ''
        })
        suiteEl.querySelectorAll(`.${styles.heroCheckItem}`).forEach((el) => {
          el.style.opacity = ''
          el.style.transform = ''
        })
        suiteEl.querySelectorAll(`.${styles.statProgressBarFill}`).forEach((el) => {
          el.style.transform = ''
        })
      })
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      className={styles.sectionWrapper}
      aria-label="Services 4-Box Bento Directory"
      id="bento-directory"
    >
      {BENTO_SLOTS.map(({ id, top, zIndex, accent, Component }, index) => (
        <div
          key={id}
          id={id}
          ref={(el) => {
            slotRefs.current[index] = el
          }}
          style={{
            position: 'sticky',
            top,
            zIndex,
            marginBottom: '32px',
            scrollMarginTop: '100px',
            '--bento-accent': accent,
          }}
        >
          <Component />
        </div>
      ))}
    </section>
  )
}
