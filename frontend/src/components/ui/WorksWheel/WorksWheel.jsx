import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import styles from './WorksWheel.module.css'

/* Bold full-size card showcase in drum while keeping ring safely inside viewport */
const CARD_H = 0.44
const CARD_MAX_W_DESKTOP = 0.40
const CARD_MAX_W_MOBILE = 0.66
const CARD_RATIO = 1.45
const STEP = 40
const DRUM = 2.15
const LENS = 2.75
const RING_R = 0.94
const BOW = 1.82
const TITLE = 0.17
const INDEX = 0.044
const CULL = 1.6
const RING_DWELL = 0.14
const EASE = 0.16

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const lerp = (a, b, t) => a + (b - a) * t
const rad = (deg) => (deg * Math.PI) / 180
const bowAt = (drumDeg, bow) => -bow * (1 - Math.cos(rad(drumDeg)))

function place(ringDeg, drumDeg, ringR, drumR, bow, m) {
  return (
    `translateX(${m * bowAt(drumDeg, bow)}px)` +
    ` rotateZ(${(1 - m) * ringDeg}deg) translateY(${-(1 - m) * ringR}px)` +
    ` rotateX(${m * drumDeg}deg) translateZ(${m * drumR}px)`
  )
}

export default function WorksWheel({
  items = [],
  label = 'Choose Your Craft',
  action = 'Apply',
  onSelectRole,
  onApplyRole,
  resetKey,
}) {
  const runwayRef = useRef(null)
  const stageRef = useRef(null)
  const wheelRef = useRef(null)
  const cardRefs = useRef([])
  const labelRef = useRef(null)
  const titleRef = useRef(null)
  const activeRef = useRef(0)
  const drumOpenRef = useRef(false)

  const turn = useRef(0)
  const target = useRef(0)
  const wakeLoopRef = useRef(null)

  const [active, setActive] = useState(0)
  const [drumOpen, setDrumOpen] = useState(false)
  const [stage, setStage] = useState({ w: 0, h: 0 })
  const [reduced, setReduced] = useState(false)

  const count = items.length
  const last = Math.max(count - 1, 0)
  const runwayVh = clamp(185 + count * 18, 250, 400)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const read = () => setReduced(query.matches)
    read()
    query.addEventListener('change', read)
    return () => query.removeEventListener('change', read)
  }, [])

  useEffect(() => {
    const el = stageRef.current
    if (!el) return undefined
    const read = () => setStage({ w: el.clientWidth, h: el.clientHeight })
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    target.current = 0
    if (reduced) turn.current = 0
  }, [resetKey, reduced])

  const metrics = useMemo(() => {
    const { w, h } = stage
    const isNarrow = w > 0 && w < 720
    const maxWFactor = isNarrow ? CARD_MAX_W_MOBILE : CARD_MAX_W_DESKTOP
    const cardW = Math.min(h * CARD_H * CARD_RATIO, w * maxWFactor)
    const cardH = cardW / CARD_RATIO
    const drumR = cardH * DRUM
    const ringR = cardH * RING_R
    const ringScale = count
      ? clamp((((2 * Math.PI * ringR) / count) * 0.76) / (cardW || 1), 0.22, 0.66)
      : 1

    return {
      isNarrow,
      cardW,
      cardH,
      ringR,
      ringScale,
      drumR,
      bow: cardH * BOW,
      depth: cardH * LENS,
      title: clamp(cardH * TITLE, 24, 52),
      index: clamp(cardH * INDEX, 12.5, 15),
    }
  }, [stage, count])

  useEffect(() => {
    if (!stage.h || !count) return undefined
    let frame = 0
    let inView = true
    const { ringR, ringScale, drumR, bow, isNarrow } = metrics

    const stopLoop = () => {
      if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }

    const draw = () => {
      frame = 0

      const runway = runwayRef.current
      if (runway) {
        const rect = runway.getBoundingClientRect()
        const maxTravel = Math.max(1, rect.height - window.innerHeight)
        const rawProgress = clamp(-rect.top / maxTravel, 0, 1)
        const rotProgress =
          rawProgress <= RING_DWELL
            ? 0
            : (rawProgress - RING_DWELL) / (1 - RING_DWELL)
        target.current = rotProgress * (last + 1)
      }

      const gap = target.current - turn.current
      if (Math.abs(gap) < 0.0005) turn.current = target.current
      else turn.current += gap * (reduced ? 1 : EASE)

      const t = turn.current
      const m = clamp(t, 0, 1)
      const pos = Math.max(0, t - 1)

      if (wheelRef.current) {
        wheelRef.current.style.transform = `translateZ(${-m * drumR}px)`
      }

      for (let i = 0; i < count; i += 1) {
        const d = i - pos
        const drumDeg = d * STEP
        const card = cardRefs.current[i]
        if (card) {
          card.style.transform = place(
            d * (360 / count),
            drumDeg,
            ringR,
            drumR,
            bow,
            m
          )
          const hidden = m > 0.5 && Math.abs(d) > CULL
          let opacity = hidden ? 0 : 1
          if (!hidden && isNarrow && m > 0.45 && d > 0.22) {
            const lowerFade = 1 - clamp((d - 0.22) / 0.42, 0, 1)
            const drumBlend = clamp((m - 0.45) / 0.25, 0, 1)
            opacity = lerp(1, lowerFade, drumBlend)
          }
          card.style.opacity = opacity.toFixed(3)
          card.style.pointerEvents = opacity > 0.15 ? 'auto' : 'none'
          card.style.zIndex = String(Math.round(100 - Math.abs(d) * 2))
        }
        const face = card?.firstElementChild
        if (face) face.style.transform = `scale(${lerp(ringScale, 1, m)})`
      }

      if (labelRef.current) labelRef.current.style.opacity = String(1 - m)
      if (titleRef.current) titleRef.current.style.opacity = String(m)

      const near = clamp(Math.round(pos), 0, last)
      if (activeRef.current !== near) {
        activeRef.current = near
        setActive(near)
      }

      const openNow = m > 0.65
      if (drumOpenRef.current !== openNow) {
        drumOpenRef.current = openNow
        setDrumOpen(openNow)
      }

      const settling = Math.abs(target.current - turn.current) >= 0.0005
      if (inView && !document.hidden && settling) {
        frame = requestAnimationFrame(draw)
      }
    }

    const startLoop = () => {
      if (!frame && inView && !document.hidden) {
        frame = requestAnimationFrame(draw)
      }
    }
    wakeLoopRef.current = startLoop

    const io =
      typeof IntersectionObserver !== 'undefined' && runwayRef.current
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true
              if (inView) startLoop()
              else stopLoop()
            },
            { rootMargin: '250px 0px' }
          )
        : null
    if (runwayRef.current) io?.observe(runwayRef.current)

    const onScroll = () => startLoop()
    window.addEventListener('scroll', onScroll, { passive: true })

    const handleVisibilityChange = () => {
      if (document.hidden) stopLoop()
      else startLoop()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    draw()
    return () => {
      wakeLoopRef.current = null
      stopLoop()
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      io?.disconnect()
    }
  }, [metrics, stage.h, count, last, reduced])

  const scrollToTurn = useCallback(
    (desiredTurn) => {
      const runway = runwayRef.current
      if (!runway) return
      const rect = runway.getBoundingClientRect()
      const docTop = window.scrollY + rect.top
      const maxTravel = Math.max(1, rect.height - window.innerHeight)
      const clampedTurn = clamp(desiredTurn, 0, last + 1)
      const rotP = last + 1 > 0 ? clampedTurn / (last + 1) : 0
      const rawP = rotP <= 0 ? 0 : RING_DWELL + rotP * (1 - RING_DWELL)
      const targetY = docTop + rawP * maxTravel

      const activeLenis =
        typeof window !== 'undefined' ? window.__veltaLenis : null
      if (activeLenis) {
        activeLenis.scrollTo(targetY, { duration: 0.85 })
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' })
      }
      wakeLoopRef.current?.()
    },
    [last]
  )

  const handleCardSelect = (_event, item, i) => {
    if (!drumOpenRef.current || activeRef.current !== i) {
      scrollToTurn(i + 1)
      onSelectRole?.(item)
      return
    }
    onApplyRole?.(item)
  }

  const activeItem = items[active] || items[0]
  if (!activeItem) return null

  return (
    <div
      ref={runwayRef}
      className={styles.runway}
      style={{ height: `${runwayVh}vh` }}
    >
      <section aria-label={label} className={styles.stickyStage}>
        <div
          ref={stageRef}
          className={styles.stageFrame}
          style={{ perspective: `${metrics.depth}px` }}
        >
          <div
            ref={wheelRef}
            tabIndex={0}
            role="listbox"
            aria-label={label}
            aria-activedescendant={`works-wheel-${active}`}
            className={styles.wheelOrigin}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                scrollToTurn(Math.min(last + 1, Math.round(turn.current) + 1))
              } else if (event.key === 'ArrowUp') {
                scrollToTurn(Math.max(0, Math.round(turn.current) - 1))
              } else if ((event.key === 'Enter' || event.key === ' ') && drumOpenRef.current) {
                onApplyRole?.(activeItem)
              } else {
                return
              }
              event.preventDefault()
            }}
          >
            {items.map((item, i) => {
              const isFront = drumOpen && i === active
              return (
                // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus -- listbox container owns keyboard handling (arrow/enter)
                <div
                  key={item.slug || item.title}
                  id={`works-wheel-${i}`}
                  role="option"
                  aria-selected={isFront}
                  aria-label={action ? `${item.title} — ${action}` : item.title}
                  ref={(node) => {
                    cardRefs.current[i] = node
                  }}
                  onClick={(e) => handleCardSelect(e, item, i)}
                  className={styles.cardSlot}
                  style={{
                    width: metrics.cardW,
                    height: metrics.cardH,
                    marginLeft: -metrics.cardW / 2,
                    marginTop: -metrics.cardH / 2,
                  }}
                >
                  <span
                    className={`${styles.cardFace} ${
                      isFront ? styles.cardFaceActive : ''
                    }`}
                  >
                    <img
                      src={item.previewImg || item.image}
                      alt={item.title}
                      draggable={false}
                      className={styles.cardImg} loading="lazy" decoding="async" />
                  </span>
                </div>
              )
            })}
          </div>

          {/* Ring Center Label */}
          <div
            ref={labelRef}
            className={styles.centerRingLabel}
            style={{ fontSize: metrics.title }}
          >
            <span>{label}</span>
          </div>

          {/* Left Focal Title beside open drum */}
          <div
            ref={titleRef}
            className={styles.frontTitleSlot}
            style={{ fontSize: metrics.title }}
          >
            <span className={styles.frontRoleName}>
              <span className={styles.frontTextChip}>{activeItem.title}</span>
            </span>
            <span className={styles.frontRoleMeta}>
              <span className={styles.frontTextChip}>
                {activeItem.workMode} · {activeItem.compensation}
              </span>
            </span>
            {action && (
              <button
                type="button"
                tabIndex={drumOpen ? 0 : -1}
                onClick={() => onApplyRole?.(activeItem)}
                className={`${styles.frontApplyBtn} ${
                  drumOpen ? styles.frontApplyBtnReady : ''
                }`}
              >
                <span>{action}</span>
                <svg
                  viewBox="0 0 12 12"
                  className={styles.frontApplyBtnArrow}
                  aria-hidden="true"
                >
                  <path
                    d="M3 9 9 3M4 3h5v5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
          </div>

          {/* Right Index List */}
          <ol className={styles.indexList} style={{ fontSize: metrics.index }}>
            {items.map((item, i) => (
              <li key={item.slug || item.title}>
                <button
                  type="button"
                  onClick={() => {
                    scrollToTurn(i + 1)
                    onSelectRole?.(item)
                  }}
                  className={`${styles.indexBtn} ${
                    i === active ? styles.indexBtnActive : ''
                  }`}
                >
                  {item.title}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  )
}
