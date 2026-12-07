import { useState, useEffect, useRef, useId } from 'react'
import { Link } from 'react-router-dom'
import { m as motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLenisGsap } from '../../hooks/useLenisGsap.js'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import { useServiceHeroScroll } from '../../hooks/useServiceHeroScroll.js'
import {
  FaWhatsapp,
  FaArrowRight,
  FaBolt,
  FaFileExcel,
  FaEnvelope,
  FaCalendarCheck,
  FaUserCheck,
  FaClock,
} from 'react-icons/fa'
import EyebrowPill from '../../components/ui/EyebrowPill/EyebrowPill.jsx'
import InteractiveFaq from '../../components/ui/InteractiveFaq/InteractiveFaq.jsx'
import styles from './AutomationSystems.module.css'

gsap.registerPlugin(ScrollTrigger)

const WHATSAPP_NUMBER = '919960240648'
const WHATSAPP_MSG = encodeURIComponent("Hi VeltaZ, I'm interested in business automation systems. I'd like to discuss our workflows and get an estimate.")
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`

const CORE_AUTOMATIONS = [
  {
    id: 'whatsapp',
    num: '01',
    title: 'WhatsApp Query',
    tag: '24/7 REPLY',
    tintRgb: '8, 145, 178',
    accentHex: '#0e7490',
    darkAccentHex: '#22d3ee',
    icon: FaWhatsapp,
    desc: 'Instant Cloud API replies, brochure PDFs, and smart agent handoff under 5 seconds.',
    metric: '< 5s Response Time',
  },
  {
    id: 'excel',
    num: '02',
    title: 'Excel & Sheets Sync',
    tag: 'DATA SYNC',
    tintRgb: '14, 116, 144',
    accentHex: '#0f766e',
    darkAccentHex: '#2dd4bf',
    icon: FaFileExcel,
    desc: 'Every website and ad lead logged cleanly alongside your existing sheet formulas.',
    metric: '10+ Hrs Saved / Wk',
  },
  {
    id: 'email',
    num: '03',
    title: 'Email & Invoices',
    tag: 'TRANSACTIONAL',
    tintRgb: '2, 132, 199',
    accentHex: '#0369a1',
    darkAccentHex: '#38bdf8',
    icon: FaEnvelope,
    desc: 'Automated onboarding sequences, booking confirmations, and dynamic PDF invoices.',
    metric: '3x Faster Follow-Up',
  },
  {
    id: 'appointment',
    num: '04',
    title: 'Calendar Booking',
    tag: 'ZERO NO-SHOWS',
    tintRgb: '13, 148, 136',
    accentHex: '#0f766e',
    darkAccentHex: '#34d399',
    icon: FaCalendarCheck,
    desc: 'Live calendar slots with Google Meet links and timed WhatsApp call reminders.',
    metric: '75% Fewer No-Shows',
  },
  {
    id: 'lead',
    num: '05',
    title: 'Lead Routing',
    tag: 'INSTANT ROUTE',
    tintRgb: '2, 132, 199',
    accentHex: '#0369a1',
    darkAccentHex: '#60a5fa',
    icon: FaUserCheck,
    desc: 'Filter Meta & site inquiries by budget or location and assign reps in real time.',
    metric: '< 10s Lead Delivery',
  },
  {
    id: 'followup',
    num: '06',
    title: 'Smart Follow-Ups',
    tag: 'DEAL RECOVERY',
    tintRgb: '180, 83, 9',
    accentHex: '#b45309',
    darkAccentHex: '#fbbf24',
    icon: FaClock,
    desc: 'Multi-step check-ins that automatically pause the moment a buyer responds.',
    metric: '35%+ Deal Recovery',
  },
]

const clampNum = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

const mapProgressWithDwell = (rawProgress, n) => {
  const scaled = rawProgress * (n - 1)
  const base = Math.floor(scaled)
  if (base >= n - 1) return n - 1
  const frac = scaled - base
  const dwell = 0.22
  if (frac < dwell) return base
  if (frac > 1 - dwell) return base + 1
  const t = (frac - dwell) / (1 - 2 * dwell)
  return base + t * t * (3 - 2 * t)
}

const BLUEPRINT_NODES = [
  {
    id: 'intake',
    kind: 'trigger',
    kindLabel: 'TRIGGER',
    label: 'Lead Inquiry',
    detail: 'Captures website forms & Meta Ads leads in real time.',
    tool: 'Webhook · <5s',
    offsetRow: 'high',
    icon: FaBolt,
  },
  {
    id: 'sheets',
    kind: 'integration',
    kindLabel: 'INTEGRATION',
    label: 'Sheets Sync',
    detail: 'Logs formatted contact row, UTM source & lead status.',
    tool: 'Google Sheets',
    offsetRow: 'low',
    icon: FaFileExcel,
  },
  {
    id: 'whatsapp',
    kind: 'agent',
    kindLabel: 'AUTO REPLY',
    label: 'WhatsApp Reply',
    detail: 'Sends instant greeting & brochure PDF via Cloud API.',
    tool: 'Cloud API',
    offsetRow: 'high',
    icon: FaWhatsapp,
  },
  {
    id: 'calendar',
    kind: 'delivery',
    kindLabel: 'DELIVERY',
    label: 'Book Calendar',
    detail: 'Shares Meet slot automatically & pauses follow-up drip.',
    tool: 'Calendar · Sync',
    offsetRow: 'low',
    icon: FaCalendarCheck,
  },
]

const FAQ_ITEMS = [
  {
    num: '01',
    tag: 'WHATSAPP API',
    q: 'How does WhatsApp automation work?',
    a: 'Official Meta Cloud API webhooks listen for incoming ad or website queries, send instant welcome replies or price brochures in seconds, and route serious buyer chats directly to your sales team.',
  },
  {
    num: '02',
    tag: 'SPREADSHEETS',
    q: 'Will Sheets sync break my formulas?',
    a: 'No. Clean validated lead rows append safely into dedicated columns alongside your existing formulas, pivot tables, and conditional formatting without ever overwriting or breaking any sheet calculations.',
  },
  {
    num: '03',
    tag: 'BOOKINGS',
    q: 'How do calendar reminders cut no-shows?',
    a: 'Booked prospects automatically receive Google Calendar invites, verified Meet links, and timed WhatsApp reminders 2 hours and 15 minutes before calls—cutting forgotten meetings and wasted slots.',
  },
  {
    num: '04',
    tag: 'SMART STOP',
    q: 'Do follow-ups stop when clients reply?',
    a: 'Yes. Active two-way reply listeners immediately halt all automated drip follow-ups the very second a prospect replies on WhatsApp, sends an email back, or books a calendar slot.',
  },
  {
    num: '05',
    tag: 'INTEGRATIONS',
    q: 'Can this connect with our CRM?',
    a: 'We connect cleanly to Meta Instant Forms, website contact hooks, Gmail, Google Sheets, WhatsApp Cloud API, Razorpay, and custom CRMs using official webhooks so zero leads slip through manually.',
  },
  {
    num: '06',
    tag: 'OWNERSHIP',
    q: 'Do we own the automation workflows?',
    a: '100%. All custom automation workflows, Google Sheets, webhook scripts, and official API keys belong completely to your business with zero per-lead royalties or vendor lock-in fees.',
  },
]

export default function AutomationSystems() {
  const [activeCardIdx, setActiveCardIdx] = useState(0)
  const isMobileCap = useMediaQuery('(max-width: 820px)')
  const [bpSelectedIdx, setBpSelectedIdx] = useState(0)
  const [bpDraggingIdx, setBpDraggingIdx] = useState(-1)
  const [bpHasMoved, setBpHasMoved] = useState(false)
  const [bpEdgePaths, setBpEdgePaths] = useState([])
  const heroSectionRef = useRef(null)
  const autoWordRef = useRef(null)
  const consoleWrapRef = useRef(null)
  const capSectionRef = useRef(null)
  const capCardRefs = useRef([])
  const capTriggerRef = useRef(null)
  const bpCanvasRef = useRef(null)
  const bpNodeRefs = useRef([])
  const bpOffsetsRef = useRef(BLUEPRINT_NODES.map(() => ({ x: 0, y: 0 })))
  const bpDragSessionRef = useRef(null)
  const bpComputeEdgesRef = useRef(() => { })
  const dotPatternId = useId()
  const edgeGradId = useId()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // Lenis inertia scroll synced with GSAP ScrollTrigger
  useLenisGsap({ duration: 1.05, wheelMultiplier: 1.0, touchMultiplier: 1.15 })

  // Pinned Hero Choreography across desktop & mobile (Pipeline Console rises + AUTOMATION stretches & fades)
  useServiceHeroScroll(heroSectionRef, autoWordRef, consoleWrapRef, {
    desktopStageStartY: 24,
    desktopWordY: 38,
    desktopWordScaleY: 1.22,
    desktopWordOpacity: 0.38,
  })

  // Scroll-Driven 3D Curved Carousel Choreography (Zero Bottom Slider, Smooth Desktop Pin)
  useEffect(() => {
    const sectionEl = capSectionRef.current
    if (!sectionEl) return undefined

    const n = CORE_AUTOMATIONS.length
    const mm = gsap.matchMedia()

    const clearInlineTransforms = () => {
      for (let i = 0; i < n; i += 1) {
        const el = capCardRefs.current[i]
        if (!el) continue
        el.style.transform = ''
        el.style.opacity = ''
        el.style.zIndex = ''
        el.style.pointerEvents = ''
      }
    }

    mm.add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
      let rawScroll = 0
      let targetP = 0
      let currentP = 0
      let lastIdx = -1

      const getStepPx = () => {
        const w = window.innerWidth
        if (w <= 1040) return 290
        if (w <= 1280) return 324
        return 348
      }

      const paintDeck = (val) => {
        const step = getStepPx()
        for (let i = 0; i < n; i += 1) {
          const el = capCardRefs.current[i]
          if (!el) continue

          let diff = i - val
          if (diff > n / 2) diff -= n
          if (diff < -n / 2) diff += n

          const abs = Math.abs(diff)
          const xShift = diff * step * (abs > 1 ? 0.94 : 1)
          const scale = abs <= 1 ? 1 - abs * 0.14 : Math.max(0.7, 0.86 - (abs - 1) * 0.14)
          const rotateY = clampNum(-diff * 20, -32, 32)
          const opacity =
            abs <= 1
              ? 1 - abs * 0.12
              : abs <= 2.35
                ? Math.max(0, 0.88 * (1 - (abs - 1) / 1.35))
                : 0
          const zIndex = Math.round(20 - abs * 4)

          el.style.transform = `translate3d(${xShift.toFixed(1)}px, 0, 0) scale(${scale.toFixed(4)}) rotateY(${rotateY.toFixed(2)}deg)`
          el.style.opacity = opacity.toFixed(3)
          el.style.zIndex = String(zIndex)
          el.style.pointerEvents = abs <= 2.05 ? 'auto' : 'none'
        }

        const nearestIdx = ((Math.round(val) % n) + n) % n
        if (nearestIdx !== lastIdx) {
          lastIdx = nearestIdx
          setActiveCardIdx(nearestIdx)
        }
      }

      const st = ScrollTrigger.create({
        trigger: sectionEl,
        start: 'top top',
        end: '+=1380',
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          rawScroll = self.progress
          targetP = mapProgressWithDwell(rawScroll, n)
        },
      })

      capTriggerRef.current = st
      paintDeck(0)

      const onTick = (_time, deltaMs) => {
        const diff = targetP - currentP
        if (Math.abs(diff) < 0.0006) {
          if (currentP !== targetP) {
            currentP = targetP
            paintDeck(currentP)
          }
          return
        }
        const dt = Math.min((deltaMs || 16.67) / 1000, 0.05)
        const factor = 1 - Math.exp(-10 * dt)
        currentP += diff * factor
        paintDeck(currentP)
      }

      gsap.ticker.add(onTick)
      const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh())

      return () => {
        cancelAnimationFrame(refreshId)
        gsap.ticker.remove(onTick)
        capTriggerRef.current = null
        st.kill()
        clearInlineTransforms()
      }
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      clearInlineTransforms()
    })

    mm.add('(max-width: 820px) and (prefers-reduced-motion: no-preference)', () => {
      clearInlineTransforms()

      if (typeof IntersectionObserver === 'undefined') return undefined

      const ratios = new Array(n).fill(0)
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const idx = capCardRefs.current.indexOf(entry.target)
            if (idx !== -1) ratios[idx] = entry.intersectionRatio
          })

          let bestIdx = -1
          let bestRatio = 0.25
          for (let i = 0; i < n; i += 1) {
            if (ratios[i] > bestRatio) {
              bestRatio = ratios[i]
              bestIdx = i
            }
          }
          if (bestIdx !== -1) {
            setActiveCardIdx(bestIdx)
          }
        },
        {
          rootMargin: '-22% 0px -22% 0px',
          threshold: [0.15, 0.35, 0.55, 0.75, 0.9],
        },
      )

      for (let i = 0; i < n; i += 1) {
        const el = capCardRefs.current[i]
        if (el) observer.observe(el)
      }

      return () => observer.disconnect()
    })

    return () => mm.revert()
  }, [])

  const scrollToCapabilityCard = (idx) => {
    const st = capTriggerRef.current
    if (!st) {
      setActiveCardIdx(idx)
      return
    }
    const targetProgress = idx / (CORE_AUTOMATIONS.length - 1)
    const targetScrollY = st.start + (st.end - st.start) * targetProgress
    const activeLenis = typeof window !== 'undefined' ? window.__veltaLenis : null
    if (activeLenis) {
      activeLenis.scrollTo(targetScrollY)
      return
    }
    window.scrollTo({ top: targetScrollY, behavior: 'smooth' })
  }

  // Measure crisp Bezier connector pipes dynamically between the 4 blueprint nodes
  useEffect(() => {
    const canvasEl = bpCanvasRef.current
    if (!canvasEl) return undefined

    const computeEdges = () => {
      const canvasRect = canvasEl.getBoundingClientRect()
      if (!canvasRect.width) return

      const isStacked = window.innerWidth <= 900
      const next = []

      for (let i = 0; i < BLUEPRINT_NODES.length - 1; i += 1) {
        const aEl = bpNodeRefs.current[i]
        const bEl = bpNodeRefs.current[i + 1]
        if (!aEl || !bEl) continue

        const aRect = aEl.getBoundingClientRect()
        const bRect = bEl.getBoundingClientRect()

        if (isStacked) {
          const x1 = aRect.left + aRect.width / 2 - canvasRect.left
          const y1 = aRect.bottom - canvasRect.top
          const x2 = bRect.left + bRect.width / 2 - canvasRect.left
          const y2 = bRect.top - canvasRect.top
          const dy = Math.max(20, (y2 - y1) * 0.52)
          next.push({
            id: `bp-edge-${i}`,
            x1,
            y1,
            x2,
            y2,
            d: `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`,
          })
        } else {
          const x1 = aRect.right - canvasRect.left
          const y1 = aRect.top + aRect.height / 2 - canvasRect.top
          const x2 = bRect.left - canvasRect.left
          const y2 = bRect.top + bRect.height / 2 - canvasRect.top
          const dx = Math.max(44, Math.abs(x2 - x1) * 0.5)
          next.push({
            id: `bp-edge-${i}`,
            x1,
            y1,
            x2,
            y2,
            d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`,
          })
        }
      }

      setBpEdgePaths(next)
    }

    bpComputeEdgesRef.current = computeEdges

    const frame = requestAnimationFrame(computeEdges)
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(computeEdges) : null
    ro?.observe(canvasEl)
    window.addEventListener('resize', computeEdges, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      ro?.disconnect()
      window.removeEventListener('resize', computeEdges)
    }
  }, [])

  const handleBpNodePointerDown = (idx, e) => {
    if (e.button !== undefined && e.button !== 0) return
    const el = bpNodeRefs.current[idx]
    const canvasEl = bpCanvasRef.current
    if (!el || !canvasEl) return

    el.setPointerCapture?.(e.pointerId)
    const canvasRect = canvasEl.getBoundingClientRect()
    const nodeRect = el.getBoundingClientRect()
    const orig = bpOffsetsRef.current[idx]

    const baseLeft = nodeRect.left - orig.x
    const baseTop = nodeRect.top - orig.y
    const pad = 10

    bpDragSessionRef.current = {
      idx,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: orig.x,
      origY: orig.y,
      minX: canvasRect.left + pad - baseLeft,
      maxX: canvasRect.right - pad - (baseLeft + nodeRect.width),
      minY: canvasRect.top + pad - baseTop,
      maxY: canvasRect.bottom - pad - (baseTop + nodeRect.height),
      moved: false,
    }

    setBpSelectedIdx(idx)
    setBpDraggingIdx(idx)
  }

  const handleBpNodePointerMove = (e) => {
    const s = bpDragSessionRef.current
    if (!s || e.pointerId !== s.pointerId) return
    const el = bpNodeRefs.current[s.idx]
    if (!el) return

    const dx = e.clientX - s.startX
    const dy = e.clientY - s.startY
    if (!s.moved && Math.hypot(dx, dy) > 4) {
      s.moved = true
      setBpHasMoved(true)
    }

    const nx = Math.max(s.minX, Math.min(s.maxX, s.origX + dx))
    const ny = Math.max(s.minY, Math.min(s.maxY, s.origY + dy))
    bpOffsetsRef.current[s.idx] = { x: nx, y: ny }
    el.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`
    if (!s.edgeRaf) {
      s.edgeRaf = requestAnimationFrame(() => {
        s.edgeRaf = 0
        bpComputeEdgesRef.current()
      })
    }
  }

  const handleBpNodePointerUp = (e) => {
    const s = bpDragSessionRef.current
    if (!s || e.pointerId !== s.pointerId) return
    if (s.edgeRaf) cancelAnimationFrame(s.edgeRaf)
    const el = bpNodeRefs.current[s.idx]
    el?.releasePointerCapture?.(e.pointerId)
    bpDragSessionRef.current = null
    setBpDraggingIdx(-1)
    bpComputeEdgesRef.current()
  }

  const resetBlueprintLayout = () => {
    bpOffsetsRef.current = BLUEPRINT_NODES.map(() => ({ x: 0, y: 0 }))
    bpNodeRefs.current.forEach((el) => {
      if (el) el.style.transform = ''
    })
    setBpHasMoved(false)
    requestAnimationFrame(() => bpComputeEdgesRef.current())
  }

  return (
    <div className={styles.pageContainer}>

      {/* ── 1. PURE TYPOGRAPHIC CYAN HERO ── */}
      <section ref={heroSectionRef} className={styles.hero}>
        <div className={styles.heroGlow} aria-hidden="true" />
        <div className={styles.heroWaveBg} aria-hidden="true">
          <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className={styles.heroWaveSvg}>
            <path
              fill="currentColor"
              d="M0,192 C280,272 520,256 760,210 C1020,160 1240,90 1440,64 L1440,320 L0,320 Z"
            />
          </svg>
        </div>

        <div className="container">
          <div className={styles.heroStage}>
            <div className={styles.heroShowcaseStage}>
              {/* Oversized Stacked Display Type Across Stage (Exact VeltaZ Hero Geometry) */}
              <h1 className={styles.heroBackTitle}>
                <span className={styles.heroBackTop}>WORKFLOW</span>
                <span ref={autoWordRef} className={styles.heroBackBottom}>AUTOMATION</span>
              </h1>

              {/* Center Hero Artwork in Sleek Control-Surface Slate Tablet (Distinct from PC Monitor) */}
              <div ref={consoleWrapRef} className={styles.heroDisplayWrap}>
                <div className={styles.displayInteractive}>
                  <div className={styles.controlSurface}>
                    <div className={styles.controlRim} aria-hidden="true" />
                    <div className={styles.displayScreen}>
                      <img
                        src="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497780/workflow-automation-loop_lfxigg.webp"
                        alt="Human teams and automated agents connected in a seamless VeltaZ workflow loop"
                        width={1671}
                        height={941}
                        className={styles.heroArtworkImg}
                        loading="eager"
                        decoding="async"
                        fetchPriority="high"
                      />
                      <div className={styles.screenGlare} aria-hidden="true" />
                    </div>
                  </div>
                  <div className={styles.controlSurfaceShadow} aria-hidden="true" />
                </div>
              </div>

              {/* Left Editorial Track */}
              <div className={styles.heroBottomLeft}>
                <div className={styles.heroBottomCodeRow}>
                  <FaBolt className={styles.heroCodeBadgeIcon} aria-hidden="true" />
                  <span className={styles.heroBottomLabel}>WHATSAPP · SHEETS · CRM</span>
                </div>
                <p className={styles.heroLeadTitle}>
                  Zero manual busywork. Built to sync.
                </p>
              </div>

              {/* Right Editorial Track */}
              <div className={styles.heroBottomRight}>
                <p className={styles.heroSub}>
                  Automated WhatsApp replies, live Excel pipelines, smart follow-ups, and instant calendar routing running 24/7.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. SIX HIGH-IMPACT AUTOMATIONS (SCROLL-DRIVEN 3D GRADIENT DECK) ── */}
      <section ref={capSectionRef} id="automations-list" className={styles.capabilitiesSection}>
        {/* Smooth Cross-Fading Dynamic Ambient Background Tint per Active Card */}
        <div className={styles.gTintBackdrop} aria-hidden="true">
          {CORE_AUTOMATIONS.map((item, idx) => (
            <div
              key={item.id}
              className={`${styles.gTintLayer} ${activeCardIdx === idx ? styles.gTintLayerActive : ''}`}
              style={{
                background: `radial-gradient(ellipse 68% 58% at 50% 54%, rgba(${item.tintRgb}, 0.14) 0%, rgba(${item.tintRgb}, 0.04) 48%, transparent 78%)`,
              }}
            />
          ))}
        </div>

        <div className={`container ${styles.gSectionContainer}`}>
          <motion.div
            className={styles.sectionHeader}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <EyebrowPill variant="cyan" dot={false} pulse={false} text="CORE CAPABILITIES" />
            <h2>Six Automations Built Around Your Tools</h2>
          </motion.div>

          {/* Curved 3D Perspective Stage Driven by Scroll (Stacked Cards on Mobile) */}
          <motion.div
            className={styles.gCarouselMask}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.gCarouselStage}>
              {CORE_AUTOMATIONS.map((item, idx) => {
                const Icon = item.icon
                const isCenter = activeCardIdx === idx

                return (
                  <div
                    key={item.id}
                    ref={(el) => {
                      capCardRefs.current[idx] = el
                    }}
                    className={styles.gCardSlot}
                  >
                    <motion.article
                      onClick={() => scrollToCapabilityCard(idx)}
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); scrollToCapabilityCard(idx) } }}
                      initial={isMobileCap ? { opacity: 0, y: 26, scale: 0.96 } : false}
                      whileInView={
                        isMobileCap
                          ? { opacity: 1, y: isCenter ? -2 : 0, scale: isCenter ? 1.012 : 1 }
                          : undefined
                      }
                      viewport={isMobileCap ? { once: true, amount: 0.2 } : undefined}
                      whileTap={isMobileCap ? { scale: 0.985 } : undefined}
                      transition={
                        isMobileCap
                          ? { type: 'spring', stiffness: 320, damping: 24, delay: (idx % 2) * 0.05 }
                          : undefined
                      }
                      style={{
                        '--card-rgb': item.tintRgb,
                        '--card-hex': item.accentHex,
                        '--card-hex-dark': item.darkAccentHex,
                        '--card-idx': idx,
                      }}
                      className={`${styles.gCard} ${isCenter ? styles.gCardActive : ''}`}
                    >
                      <div className={styles.gCardArtGrid} aria-hidden="true" />
                      <div className={styles.gCardRadialGlow} aria-hidden="true" />

                      <div className={styles.gCardTop}>
                        <span className={styles.gCardNum}>{item.num}</span>
                        <span className={styles.gCardTag}>{item.tag}</span>
                      </div>

                      <div className={styles.gCardCenterEmblem}>
                        <span className={styles.gCardIconHalo} aria-hidden="true" />
                        <div className={styles.gCardIconPod}>
                          <Icon size={25} />
                        </div>
                      </div>

                      <div className={styles.gCardBottom}>
                        <h3>{item.title}</h3>
                        <p className={styles.gCardDesc}>{item.desc}</p>
                        <span className={styles.gCardMetric}>
                          <FaBolt size={10} />
                          {item.metric}
                        </span>
                      </div>
                    </motion.article>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── 3. LIVE WORKFLOW BLUEPRINT (CLEAN N8N NODE CANVAS) ── */}
      <section className={styles.blueprintSection} aria-labelledby="bp-heading">
        <div className="container">
          <motion.div
            className={styles.sectionHeader}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <EyebrowPill variant="cyan" dot={false} pulse={false} text="END-TO-END PIPELINE" />
            <h2 id="bp-heading">How Your Tools Run Together</h2>
            <p>
              One incoming inquiry automatically updates spreadsheets, sends WhatsApp catalogs, and books your calendar.
            </p>
          </motion.div>

          <motion.div
            className={styles.wbFrame}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div ref={bpCanvasRef} className={styles.wbCanvas}>
              {/* Pulsing Bezier Pipes SVG Layer */}
              <svg className={styles.wbSvgOverlay} aria-hidden="true">
                <defs>
                  <linearGradient id={edgeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0891b2" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
                {bpEdgePaths.map((edge) => (
                  <g key={edge.id}>
                    <path d={edge.d} className={styles.wbEdgeHalo} />
                    <path
                      d={edge.d}
                      className={styles.wbEdge}
                      style={{ stroke: `url(#${edgeGradId})` }}
                    />
                    <path d={edge.d} className={styles.wbEdgePulse} />
                    <circle cx={edge.x1} cy={edge.y1} r="4" className={styles.wbPort} />
                    <circle cx={edge.x2} cy={edge.y2} r="4" className={styles.wbPort} />
                  </g>
                ))}
              </svg>

              {/* Clean 4 Draggable n8n Blueprint Nodes */}
              <div className={styles.wbNodeTrack}>
                {BLUEPRINT_NODES.map((node, idx) => {
                  const Icon = node.icon
                  const isSelected = bpSelectedIdx === idx
                  const isDragging = bpDraggingIdx === idx
                  return (
                    <motion.article
                      key={node.id}
                      ref={(el) => {
                        bpNodeRefs.current[idx] = el
                      }}
                      onPointerDown={(e) => handleBpNodePointerDown(idx, e)}
                      onPointerMove={handleBpNodePointerMove}
                      onPointerUp={handleBpNodePointerUp}
                      onPointerCancel={handleBpNodePointerUp}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.4, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
                      data-kind={node.kind}
                      data-selected={isSelected}
                      data-dragging={isDragging}
                      className={`${styles.wbNode} ${node.offsetRow === 'low' ? styles.wbNodeLow : styles.wbNodeHigh}`}
                    >
                      <div className={styles.wbNodeHead}>
                        <span className={styles.wbGlyph}>
                          <Icon size={14} />
                        </span>
                        <div className={styles.wbNodeTitles}>
                          <strong>{node.label}</strong>
                          <small>{node.kindLabel}</small>
                        </div>
                      </div>

                      <div className={styles.wbNodeBody}>
                        <p>{node.detail}</p>
                        <span>{node.tool}</span>
                      </div>
                    </motion.article>
                  )
                })}
              </div>
            </div>

            <div className={styles.wbStatus}>
              <span>
                <i aria-hidden="true" /> 4 live synced steps
              </span>
              {bpHasMoved ? (
                <button type="button" onClick={resetBlueprintLayout} className={styles.wbResetBtn}>
                  Reset layout
                </button>
              ) : (
                <span>Zero manual entry</span>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── 4. FREQUENTLY ASKED QUESTIONS (INTERACTIVE SPOTLIGHT) ── */}
      <InteractiveFaq
        items={FAQ_ITEMS}
        pillVariant="cyan"
        subtitle="Direct answers on API reliability, spreadsheet safety, integrations, and ownership."
      />

      {/* ── 4. ARCHITECTURAL PHILOSOPHY QUOTE (DOT PATTERN) ── */}
      <section className={styles.quoteSection}>
        <div className="container">
          <motion.div
            className={styles.quoteFrame}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          >
            <svg aria-hidden="true" className={styles.quoteDotPattern}>
              <defs>
                <pattern
                  id={dotPatternId}
                  width={5}
                  height={5}
                  patternUnits="userSpaceOnUse"
                  patternContentUnits="userSpaceOnUse"
                >
                  <circle cx={1} cy={0.5} r={0.55} />
                </pattern>
              </defs>
              <rect width="100%" height="100%" strokeWidth={0} fill={`url(#${dotPatternId})`} />
            </svg>

            <span className={`${styles.quoteCorner} ${styles.quoteCornerTL}`} aria-hidden="true" />
            <span className={`${styles.quoteCorner} ${styles.quoteCornerTR}`} aria-hidden="true" />
            <span className={`${styles.quoteCorner} ${styles.quoteCornerBL}`} aria-hidden="true" />
            <span className={`${styles.quoteCorner} ${styles.quoteCornerBR}`} aria-hidden="true" />

            <div className={styles.quoteInner}>
              <p className={styles.quoteKicker}>We believe</p>
              <blockquote className={styles.quoteText}>
                <span className={styles.quoteLine}>
                  <span className={styles.qBold}>&ldquo;Automation should feel</span>
                  <span className={styles.qThin}>calm</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qThin}>day to day</span>
                  <span className={styles.qBold}>because</span>
                  <span className={styles.qThin}>teams</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qThin}>need time for</span>
                  <span className={styles.qBold}>growth, not</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qBold}>repetitive busywork.&rdquo;</span>
                </span>
              </blockquote>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── 5. FINAL CONVERSION CTA (CYAN BORDERBEAM) ── */}
      <section className={styles.finalCtaSection}>
        <div className="container">
          <motion.div
            className={styles.finalCtaCard}
            initial={{ opacity: 0, y: 22, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          >
            <div className={styles.borderBeamWrap} aria-hidden="true">
              <div className={styles.borderBeamLine} />
            </div>
            <div className={styles.finalCtaGlow} aria-hidden="true" />

            <div className={styles.finalCtaInner}>
              <EyebrowPill variant="cyan" dot={false} pulse={false} text="ELIMINATE MANUAL WORK" />
              <h2>Let&rsquo;s Engineer Your Custom Automation.</h2>
              <p>
                Tell us where your team spends manual hours — we&rsquo;ll design a reliable, client-owned workflow blueprint for WhatsApp, Sheets, and Leads.
              </p>

              <div className={styles.finalBtnRow}>
                <motion.a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-lg"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                >
                  <FaWhatsapp size={19} aria-hidden="true" />
                  <span>Discuss Your Workflow</span>
                </motion.a>
                <motion.div
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                >
                  <Link to="/contact" className="btn btn-outline btn-lg">
                    <span>Send Specification</span>
                    <FaArrowRight size={13} aria-hidden="true" />
                  </Link>
                </motion.div>
              </div>

              <div className={styles.finalMetaLine}>
                <span>100% workflow ownership</span>
                <i aria-hidden="true" />
                <span>Zero per-lead royalties</span>
                <i aria-hidden="true" />
                <span>Official webhooks &amp; APIs</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  )
}
