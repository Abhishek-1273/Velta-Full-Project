import { useEffect, useRef, useState } from 'react'
import styles from './WordLoader.module.css'

const DEFAULT_WORDS = [
  'Web Development',
  'Mobile Applications',
  'SEO & Visibility',
  'Custom Software',
]

// 4 words x 1.5s = 6.0s smooth intro while Home & WebGL warm up behind the curtain.
// Tracked per SPA page load (window.__VELTAZ_PRELOADER_DONE__) so internal route
// changes never replay it, while full page reloads (F5) show the intro cleanly.
const WORD_DURATION_MS = 1500
const FONT_WAIT_CAP_MS = 450
const EXIT_BUFFER_MS = 40
const EXIT_DURATION_MS = 880
const MAX_WAIT_MS = 11500

function hasSeenIntro() {
  if (typeof window === 'undefined') return true
  return Boolean(window.__VELTAZ_PRELOADER_DONE__)
}

function markIntroSeen() {
  if (typeof window === 'undefined') return
  window.__VELTAZ_PRELOADER_DONE__ = true
  window.dispatchEvent(new Event('veltaz:preloader-done'))
}

export default function WordLoader({ words = DEFAULT_WORDS }) {
  const [readyToAnimate, setReadyToAnimate] = useState(false)
  const [activeIdx, setActiveIdx] = useState(0)
  const [isWordExiting, setIsWordExiting] = useState(false)
  const [isExiting, setIsExiting] = useState(false)
  const [isRemoved, setIsRemoved] = useState(false)
  const completeSequenceRef = useRef(null)
  const wasLockedRef = useRef(false)

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const fallback = document.getElementById('pre-react-fallback')
      if (fallback) fallback.remove()
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (hasSeenIntro() || prefersReducedMotion || !words.length) {
      markIntroSeen()
      setIsRemoved(true)
      return undefined
    }

    let cancelled = false
    let started = false
    let sequenceDone = false
    let assetsReady = false
    let hasExited = false

    const timers = []

    const tryTriggerExit = () => {
      if (cancelled || hasExited || !sequenceDone || !assetsReady) return
      hasExited = true
      setIsWordExiting(true)
      timers.push(
        setTimeout(() => {
          if (cancelled) return
          setIsExiting(true)
          markIntroSeen()
        }, EXIT_BUFFER_MS)
      )
      timers.push(
        setTimeout(() => {
          if (!cancelled) setIsRemoved(true)
        }, EXIT_BUFFER_MS + EXIT_DURATION_MS)
      )
    }

    // Ensure logo assets preload cleanly behind the curtain
    const heroImgs = ['/logo/logo.webp', '/logo/logo-only.webp?v=3']
    const imgPromises = heroImgs.map(
      (url) =>
        new Promise((resolve) => {
          const img = new Image()
          img.src = url
          if (img.decode) {
            img.decode().then(resolve).catch(resolve)
          } else {
            img.onload = resolve
            img.onerror = resolve
          }
        })
    )

    const fontReadyPromise =
      document.fonts && document.fonts.ready
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve()

    Promise.all([fontReadyPromise, ...imgPromises]).then(() => {
      assetsReady = true
      tryTriggerExit()
    })

    let raf1 = 0
    let raf2 = 0

    completeSequenceRef.current = () => {
      if (cancelled || sequenceDone) return
      sequenceDone = true
      tryTriggerExit()
    }

    const startWordSequence = () => {
      if (cancelled || started) return
      started = true
      setReadyToAnimate(true)

      // Align JS word-index timers with first compositor paint of CSS keyframes
      // so JS state & CSS progress bar remain locked even if early WebGL stalls occur.
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          if (cancelled) return
          for (let i = 1; i < words.length; i += 1) {
            timers.push(
              setTimeout(() => {
                if (!cancelled) setActiveIdx(i)
              }, i * WORD_DURATION_MS)
            )
          }
          // Fallback completion guard if animationend does not fire (e.g. non-browser env)
          timers.push(
            setTimeout(() => {
              completeSequenceRef.current?.()
            }, words.length * WORD_DURATION_MS + 400)
          )
        })
      })
    }

    // Wait briefly for Plus Jakarta Sans 800 so the typography never swaps mid-preloader
    const waitForHeadingFont =
      document.fonts && typeof document.fonts.load === 'function'
        ? Promise.race([
            document.fonts.load('800 40px "Plus Jakarta Sans"').catch(() => {}),
            new Promise((resolve) => timers.push(setTimeout(resolve, FONT_WAIT_CAP_MS))),
          ])
        : Promise.resolve()

    waitForHeadingFont.then(startWordSequence)

    // Hard safety cap so slow network never traps the preloader indefinitely
    timers.push(
      setTimeout(() => {
        assetsReady = true
        sequenceDone = true
        startWordSequence()
        tryTriggerExit()
      }, MAX_WAIT_MS)
    )

    return () => {
      cancelled = true
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      completeSequenceRef.current = null
      timers.forEach(clearTimeout)
    }
  }, [words])

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return undefined

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const releaseLock = () => {
      document.documentElement.removeAttribute('data-preloader-open')
      document.body.removeAttribute('data-preloader-open')
      if (wasLockedRef.current && !window.location.hash) {
        window.scrollTo(0, 0)
        window.__veltaLenis?.scrollTo?.(0, { immediate: true, force: true })
      }
      wasLockedRef.current = false
      window.__veltaLenis?.start?.()
    }

    if (isRemoved || hasSeenIntro() || prefersReduced || !words.length) {
      releaseLock()
      return undefined
    }

    wasLockedRef.current = true
    document.documentElement.setAttribute('data-preloader-open', 'true')
    document.body.setAttribute('data-preloader-open', 'true')
    window.__veltaLenis?.stop?.()

    const blockScrollEvent = (e) => {
      e.preventDefault()
      e.stopPropagation()
    }
    const blockScrollKeys = (e) => {
      if (['Space', 'PageDown', 'PageUp', 'End', 'Home', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        e.preventDefault()
      }
    }

    window.addEventListener('wheel', blockScrollEvent, { passive: false, capture: true })
    window.addEventListener('touchmove', blockScrollEvent, { passive: false, capture: true })
    window.addEventListener('keydown', blockScrollKeys, { passive: false, capture: true })

    return () => {
      window.removeEventListener('wheel', blockScrollEvent, { capture: true })
      window.removeEventListener('touchmove', blockScrollEvent, { capture: true })
      window.removeEventListener('keydown', blockScrollKeys, { capture: true })
      releaseLock()
    }
  }, [isRemoved, words.length])

  if (isRemoved) return null

  const barFraction = !readyToAnimate
    ? 0
    : words.length
      ? isExiting || isWordExiting
        ? 1
        : (activeIdx + 1) / words.length
      : 1
  const progressPercent = Math.round(barFraction * 100)

  return (
    <div
      className={`${styles.overlay} ${isExiting ? styles.exitingLift : ''}`}
      role="progressbar"
      aria-label="Site loading preloader"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progressPercent}
    >
      <div className={`${styles.centerContainer} ${isExiting ? styles.centerLiftFade : ''}`}>
        <div className={styles.wordViewport}>
          {readyToAnimate &&
            words.map((word, wIdx) => {
              const isCurrent = wIdx === activeIdx && !isWordExiting
              const chars = word.split('')
              const charStaggerMs = Math.min(20, Math.floor(320 / Math.max(chars.length - 1, 1)))
              const charDurationMs = Math.max(
                600,
                WORD_DURATION_MS - (chars.length - 1) * charStaggerMs
              )
              const isFinalWord = wIdx === words.length - 1
              return (
                <span
                  key={wIdx}
                  className={styles.wordContainer}
                  aria-label={word}
                  aria-hidden={!isCurrent}
                >
                  {chars.map((char, cIdx) => (
                    <span
                      key={cIdx}
                      className={`${styles.char} ${isFinalWord ? styles.charFinal : styles.charCycle}`}
                      style={{
                        animationDuration: `${charDurationMs}ms`,
                        animationDelay: `${wIdx * WORD_DURATION_MS + cIdx * charStaggerMs}ms`,
                      }}
                      aria-hidden="true"
                    >
                      {char === ' ' ? '\u00A0' : char}
                    </span>
                  ))}
                </span>
              )
            })}
        </div>

        <div className={styles.indicatorWrap}>
          <div
            className={`${styles.indicatorFill} ${readyToAnimate ? styles.indicatorFillRun : ''}`}
            style={{
              animationDuration: `${Math.max(words.length, 1) * WORD_DURATION_MS}ms`,
            }}
            onAnimationEnd={() => completeSequenceRef.current?.()}
          />
        </div>
      </div>

      <div className={`${styles.laserHairline} ${isExiting ? styles.laserHairlineActive : ''}`} />
    </div>
  )
}
