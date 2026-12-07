import { useState, useEffect, useRef, useId } from 'react'
import { Link } from 'react-router-dom'
import { m as motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLenisGsap } from '../../hooks/useLenisGsap.js'
import { useServiceHeroScroll } from '../../hooks/useServiceHeroScroll.js'
import {
  FaWhatsapp,
  FaPlay,
  FaPause,
  FaArrowRight,
  FaMobileAlt,
  FaSearch,
  FaCode,
  FaImage,
  FaSitemap,
  FaRocket,
  FaLaptopCode,
  FaDatabase
} from 'react-icons/fa'
import EyebrowPill from '../../components/ui/EyebrowPill/EyebrowPill.jsx'
import InteractiveFaq from '../../components/ui/InteractiveFaq/InteractiveFaq.jsx'
import styles from './WebsiteDevelopment.module.css'

gsap.registerPlugin(ScrollTrigger)

const WHATSAPP_NUMBER = '919960240648'
const WHATSAPP_MSG = encodeURIComponent("Hi VeltaZ, I'm interested in website development. I'd like to discuss my requirements and get a project estimate.")
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`

const clampNum = (v, a, b) => (v < a ? a : v > b ? b : v)
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)
const pad2 = (n) => (n < 10 ? '0' : '') + n

const EDGE_HOLD = 0.3
const MID_HOLD = 0.5
const TRANSITION_SPAN = 0.72

function mapProgressWithDwell(raw, n) {
  if (n <= 1) return 0
  const segments = [{ len: EDGE_HOLD, from: 0, to: 0 }]
  for (let i = 0; i < n - 1; i++) {
    segments.push({ len: TRANSITION_SPAN, from: i, to: i + 1 })
    segments.push({ len: i === n - 2 ? EDGE_HOLD : MID_HOLD, from: i + 1, to: i + 1 })
  }
  const total = segments.reduce((sum, s) => sum + s.len, 0)
  let acc = 0
  const clamped = clampNum(raw, 0, 1) * total
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i]
    if (clamped <= acc + seg.len || i === segments.length - 1) {
      const localT = seg.len > 0 ? clampNum((clamped - acc) / seg.len, 0, 1) : 1
      return seg.from + (seg.to - seg.from) * localT
    }
    acc += seg.len
  }
  return n - 1
}

function getStepAnchorProgress(idx, n) {
  if (n <= 1 || idx <= 0) return 0
  if (idx >= n - 1) return 1
  const total = EDGE_HOLD * 2 + (n - 2) * MID_HOLD + (n - 1) * TRANSITION_SPAN
  const center = EDGE_HOLD + idx * TRANSITION_SPAN + (idx - 1) * MID_HOLD + MID_HOLD * 0.5
  return clampNum(center / total, 0, 1)
}

function computeStackPose(p, i, reduced) {
  const enter = i === 0 ? 1 : clampNum(p - (i - 1), 0, 1)
  const depth = clampNum(p - i, 0, 3)
  if (reduced) {
    return {
      y: 0,
      scale: 1,
      rx: 0,
      rz: 0,
      shade: Math.min(depth, 1) * 0.35,
      opacity: enter >= 1 ? 1 : enter
    }
  }
  const e = easeOutCubic(enter)
  const enterOpacity = i === 0 ? 1 : clampNum(enter * 3.2, 0, 1)
  const exitOpacity = depth > 2.4 ? clampNum((3 - depth) / 0.6, 0, 1) : 1
  return {
    y: (1 - e) * 145 - depth * 4.2,
    scale: (1 - depth * 0.045) * (0.94 + 0.06 * e),
    rx: (1 - e) * 11 - depth * 3.5,
    rz: (1 - e) * (i % 2 ? 2.4 : -2.4),
    shade: Math.min(depth, 2) * 0.14,
    opacity: Math.min(enterOpacity, exitOpacity)
  }
}

const poseToTransform = (q) =>
  `translate3d(0,${q.y.toFixed(3)}%,0) perspective(1400px) rotateX(${q.rx.toFixed(3)}deg) rotateZ(${q.rz.toFixed(3)}deg) scale(${q.scale.toFixed(4)})`

const PROCESS_STEPS = [
  {
    step: '01',
    tag: 'DISCOVERY',
    title: 'Define the Goal',
    desc: 'We align on your audience, core pages, and the main enquiry action every visitor should take.',
    outcome: 'Audience brief & conversion map'
  },
  {
    step: '02',
    tag: 'ARCHITECTURE',
    title: 'Structure & Scope',
    desc: 'Clear sitemap, clean user journey, and fixed deliverables agreed before writing a single line of code.',
    outcome: 'Locked sitemap & sprint scope'
  },
  {
    step: '03',
    tag: 'ENGINEERING',
    title: 'Build & Optimize',
    desc: 'Clean React/Node engineering tuned from day one for mobile speed, accessibility, and Google indexing.',
    outcome: 'Fast mobile UI & clean markup'
  },
  {
    step: '04',
    tag: 'LAUNCH QA',
    title: 'Launch & Handover',
    desc: 'Cross-device testing, live deployment, WhatsApp & form routing checks, and 100% source ownership.',
    outcome: 'Verified launch & full handover'
  }
]

const SEO_FOUNDATIONS = [
  {
    icon: <FaMobileAlt />,
    title: 'Responsive Layouts',
    desc: 'Fluid UI engineered cleanly for mobile thumbs, tablets, and desktop viewports.',
    spec: '320px+ Fluid'
  },
  {
    icon: <FaSearch />,
    title: 'Titles & Meta Tags',
    desc: 'Structured titles, descriptions, and OpenGraph previews built for search click-through.',
    spec: 'Meta & OG'
  },
  {
    icon: <FaCode />,
    title: 'Clean Heading Structure',
    desc: 'Logical semantic H1–H4 hierarchy and crawlable internal link architecture.',
    spec: 'Semantic H1–H4'
  },
  {
    icon: <FaImage />,
    title: 'Optimized Media',
    desc: 'Compressed WebP assets, lazy media loading, and descriptive alt attributes.',
    spec: 'WebP Assets'
  },
  {
    icon: <FaSitemap />,
    title: 'Sitemap & Indexing',
    desc: 'Automated XML sitemap setup, canonical tags, and crawl readiness checks.',
    spec: 'XML Sitemap'
  },
  {
    icon: <FaRocket />,
    title: 'Pre-Launch QA',
    desc: 'End-to-end verification of forms, WhatsApp routing, redirects, and load speed.',
    spec: 'Speed & Route QA'
  }
]

const FAQ_ITEMS = [
  {
    num: '01',
    tag: 'ARCHITECTURE',
    q: 'What is the difference between static and dynamic websites?',
    a: 'A business website covers fixed company pages like Home, Services, and Contact. A dynamic site connects to a database or admin dashboard so your team can update listings, blogs, or data anytime.'
  },
  {
    num: '02',
    tag: 'OWNERSHIP',
    q: 'Does website development include domain and hosting?',
    a: 'Domain registration and annual hosting stay billed directly under your own account so you keep 100% ownership. We handle complete server setup, DNS routing, SSL certificates, and live deployment with zero markup.'
  },
  {
    num: '03',
    tag: 'SCALING',
    q: 'Can you add new features later?',
    a: 'Yes. Because we engineer modular codebases with React, Vite, and Node, extra landing pages, client portals, payment flows, or admin API integrations can be added smoothly anytime without rebuilding from scratch.'
  },
  {
    num: '04',
    tag: 'SEO FOUNDATIONS',
    q: 'Is SEO included with the website?',
    a: 'Yes — foundational technical SEO including mobile responsiveness, clean heading hierarchy, custom meta tags, sitemap.xml, and page-speed tuning is built into every site. Ongoing monthly blogging is scoped separately.'
  },
  {
    num: '05',
    tag: 'REDESIGN',
    q: 'Can you redesign an existing website?',
    a: 'Yes. We audit your current site, fix slow bottlenecks, streamline the buyer journey, and rebuild it on a fast modern stack while preserving your existing domain authority, URLs, and search links.'
  },
  {
    num: '06',
    tag: 'SUPPORT',
    q: 'Do you provide maintenance and support after launch?',
    a: 'Yes. Optional monthly maintenance covers uptime monitoring, SSL renewals, cloud backups, dependency security updates for dynamic dashboards, and quick text or visual edits whenever your business evolves.'
  }
]

export default function WebsiteDevelopment() {
  const [activeSeo, setActiveSeo] = useState(0)
  const [projectTab, setProjectTab] = useState('admin') // 'admin' | 'website'
  const [projectVideoPlaying, setProjectVideoPlaying] = useState(true)
  const dotPatternId = useId()

  const heroSectionRef = useRef(null)
  const devWordRef = useRef(null)
  const displayWrapRef = useRef(null)
  const heroVideoRef = useRef(null)
  const projectVideoRef = useRef(null)

  const tssTrackRef = useRef(null)
  const tssCardRefs = useRef([])
  const tssShadeRefs = useRef([])
  const tssChipRefs = useRef([])
  const tssCountRef = useRef(null)
  const tssRailRef = useRef(null)



  // Lenis inertia scroll synced with GSAP ScrollTrigger
  const lenisRef = useLenisGsap({ duration: 1.05, wheelMultiplier: 1.0, touchMultiplier: 1.15 })

  // Pause offscreen videos cleanly so GPU decoder serves only the visible viewport
  useEffect(() => {
    const heroVid = heroVideoRef.current
    const projVid = projectVideoRef.current
    if (typeof IntersectionObserver === 'undefined') return undefined

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target
          if (entry.isIntersecting) {
            if (vid === projVid && !projectVideoPlaying) return
            vid.play().catch(() => { })
          } else {
            vid.pause()
          }
        })
      },
      { rootMargin: '180px 0px' }
    )

    if (heroVid) io.observe(heroVid)
    if (projVid) io.observe(projVid)
    return () => io.disconnect()
  }, [projectTab, projectVideoPlaying])

  // Pinned Hero Choreography across desktop & mobile (Monitor rises + DEVELOPMENT stretches downward & fades)
  useServiceHeroScroll(heroSectionRef, devWordRef, displayWrapRef, {
    desktopStageStartY: 24,
    desktopWordY: 42,
    desktopWordScaleY: 1.24,
    desktopWordOpacity: 0.22,
    mobileStageStartY: 16,
    mobileWordY: 26,
    mobileWordScaleY: 1.2,
    mobileWordOpacity: 0.24,
  })

  // Smooth Inertia-Damped 60fps TiltStackScroll Choreography (Zero Scroll Re-Renders)
  useEffect(() => {
    const trackEl = tssTrackRef.current
    if (!trackEl) return undefined
    const n = PROCESS_STEPS.length
    const mm = gsap.matchMedia()
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)')

    mm.add('(min-width: 769px)', () => {
      let lastIdx = -1
      let rawScroll = 0
      let targetP = 0
      let currentP = 0
      let smoothRail = 0
      const reduced = reducedMq.matches

      const paint = (val, railVal) => {
        for (let i = 0; i < n; i++) {
          const el = tssCardRefs.current[i]
          if (!el) continue
          const q = computeStackPose(val, i, reduced)
          el.style.transform = poseToTransform(q)
          el.style.opacity = String(q.opacity)
          const sh = tssShadeRefs.current[i]
          if (sh) sh.style.opacity = String(q.shade)
        }
        const idx = clampNum(Math.round(val), 0, n - 1)
        if (idx !== lastIdx) {
          lastIdx = idx
          if (tssCountRef.current) tssCountRef.current.textContent = pad2(idx + 1)
          for (let i = 0; i < n; i++) {
            const chip = tssChipRefs.current[i]
            if (!chip) continue
            const isSel = i === idx
            chip.classList.toggle(styles.tssStepChipActive, isSel)
            chip.setAttribute('aria-selected', String(isSel))
          }
        }
        if (tssRailRef.current) {
          tssRailRef.current.style.transform = `scaleX(${clampNum(railVal, 0, 1).toFixed(4)})`
        }
      }

      const st = ScrollTrigger.create({
        trigger: trackEl,
        start: 'top top',
        end: 'bottom bottom',
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          rawScroll = self.progress
          targetP = mapProgressWithDwell(rawScroll, n)
          if (reduced) {
            currentP = targetP
            smoothRail = rawScroll
            paint(currentP, smoothRail)
          }
        }
      })

      rawScroll = st.progress
      targetP = mapProgressWithDwell(rawScroll, n)
      currentP = targetP
      smoothRail = rawScroll
      paint(currentP, smoothRail)

      const onTick = (_time, deltaMs) => {
        if (reduced) return
        const diff = targetP - currentP
        const railDiff = rawScroll - smoothRail
        if (Math.abs(diff) < 0.0005 && Math.abs(railDiff) < 0.0005) {
          if (currentP !== targetP || smoothRail !== rawScroll) {
            currentP = targetP
            smoothRail = rawScroll
            paint(currentP, smoothRail)
          }
          return
        }
        const dt = Math.min((deltaMs || 16.67) / 1000, 0.05)
        const factor = 1 - Math.exp(-9.5 * dt)
        currentP += diff * factor
        smoothRail += railDiff * factor
        paint(currentP, smoothRail)
      }

      gsap.ticker.add(onTick)
      return () => {
        gsap.ticker.remove(onTick)
        st.kill()
      }
    })

    mm.add('(max-width: 768px)', () => {
      for (let i = 0; i < n; i++) {
        const el = tssCardRefs.current[i]
        if (el) {
          el.style.transform = ''
          el.style.opacity = ''
        }
        const sh = tssShadeRefs.current[i]
        if (sh) sh.style.opacity = '0'
      }
    })

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => {
      cancelAnimationFrame(rafId)
      mm.revert()
    }
  }, [])

  const scrollToProcessStep = (idx) => {
    const trackEl = tssTrackRef.current
    if (!trackEl) return
    const scrollable = Math.max(trackEl.offsetHeight - window.innerHeight, 0)
    const top = trackEl.getBoundingClientRect().top + window.scrollY
    const anchor = getStepAnchorProgress(idx, PROCESS_STEPS.length)
    const targetY = top + scrollable * anchor
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.0 })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }

  const toggleProjectVideo = () => {
    const vid = projectVideoRef.current
    if (!vid) return
    if (projectVideoPlaying) {
      vid.pause()
      setProjectVideoPlaying(false)
    } else {
      vid.play().catch(() => { })
      setProjectVideoPlaying(true)
    }
  }

  const switchProjectTab = (tab) => {
    setProjectTab(tab)
    setProjectVideoPlaying(true)
  }

  return (
    <div className={styles.page}>
      {/* ── 1. STUDIO LAPTOP OVER FILLED GRADIENT TYPOGRAPHY HERO ── */}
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
              {/* Giant Typography Layered Behind the Foreground Studio Monitor */}
              <h1 className={styles.heroBackTitle}>
                <span className={styles.heroBackTop}>WEBSITE</span>
                <span ref={devWordRef} className={styles.heroBackBottom}>DEVELOPMENT</span>
              </h1>

              {/* Foreground Ultra-Sleek Thin-Bezel PC Screen Playing Live KIN Property Build */}
              <div ref={displayWrapRef} className={styles.heroDisplayWrap}>
                <div className={styles.displayInteractive}>
                  <div className={styles.displayChassis}>
                    <span className={styles.displayMicroCam} aria-hidden="true" />
                    <div className={styles.displayScreen}>
                      <video
                        ref={heroVideoRef}
                        src="https://pub-e1d70b5018194b73862065bede05370e.r2.dev/lv_0_20261019161435.mp4"
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        className={styles.laptopImg}
                      />
                      <div className={styles.screenGlare} aria-hidden="true" />
                    </div>
                  </div>

                  {/* Sculpted Curved Anodized Aluminum Studio Display Stand */}
                  <div className={styles.studioStandWrap} aria-hidden="true">
                    <svg
                      viewBox="0 0 240 84"
                      className={styles.studioStandSvg}
                      preserveAspectRatio="xMidYMin meet"
                    >
                      <defs>
                        <linearGradient id="studioNeckGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#64748b" />
                          <stop offset="16%" stopColor="#cbd5e1" />
                          <stop offset="52%" stopColor="#e2e8f0" />
                          <stop offset="82%" stopColor="#f8fafc" />
                          <stop offset="100%" stopColor="#cbd5e1" />
                        </linearGradient>
                        <linearGradient id="studioNeckSide" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.45" />
                          <stop offset="14%" stopColor="#ffffff" stopOpacity="0.22" />
                          <stop offset="50%" stopColor="#ffffff" stopOpacity="0" />
                          <stop offset="86%" stopColor="#ffffff" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="#64748b" stopOpacity="0.45" />
                        </linearGradient>
                        <linearGradient id="studioFootLip" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#f8fafc" />
                          <stop offset="60%" stopColor="#cbd5e1" />
                          <stop offset="100%" stopColor="#64748b" />
                        </linearGradient>
                      </defs>

                      {/* Smooth Curved Flared Column */}
                      <path
                        d="M42,0 L198,0 C197,36 202,64 226,75 L14,75 C38,64 43,36 42,0 Z"
                        fill="url(#studioNeckGrad)"
                      />
                      <path
                        d="M42,0 L198,0 C197,36 202,64 226,75 L14,75 C38,64 43,36 42,0 Z"
                        fill="url(#studioNeckSide)"
                      />
                      {/* Machined Front Base Lip */}
                      <rect x="12" y="74" width="216" height="5" rx="2.5" fill="url(#studioFootLip)" />
                    </svg>
                    <div className={styles.studioStandShadow} />
                  </div>
                </div>
              </div>

              {/* Left Track: Service Kicker & Bold Heading */}
              <div className={styles.heroBottomLeft}>
                <span className={styles.heroBottomCodeRow}>
                  <FaCode className={styles.heroCodeBadgeIcon} aria-hidden="true" />
                  <span className={styles.heroBottomLabel}>Web Development</span>
                </span>
                <h2 className={styles.heroLeadTitle}>
                  Crafted for<br />clarity &amp; speed.
                </h2>
              </div>

              {/* Right Track: Compact 4-Line Editorial Description */}
              <div className={styles.heroBottomRight}>
                <p className={styles.heroSub}>
                  We build fast, reliable websites and custom web applications engineered to turn visitors into real enquiries.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. ENGINEERING PROCESS (MINIMAL 2-COL STICKY TILT-STACK) ── */}
      <section className={styles.tssSection} aria-labelledby="how-we-build-heading">
        <div ref={tssTrackRef} className={styles.tssTrack}>
          <div className={styles.tssStage} aria-roledescription="carousel" aria-label="How we build websites">
            <div className="container">
              <div className={styles.tssSplitGrid}>
                <div className={styles.tssHeaderLeft}>
                  <EyebrowPill variant="neutral" dot={false} pulse={false} text="HOW WE BUILD" />
                  <h2 id="how-we-build-heading" className={styles.tssHeading}>
                    Built for Business Goals, Not Bloat.
                  </h2>
                  <p className={styles.tssLead}>
                    A straightforward four-step workflow focused on clear structure, fast speed, and real enquiries.
                  </p>

                  <div className={styles.tssTrackerGroup}>
                    <div className={styles.tssStepTabs} role="tablist" aria-label="Jump to workflow step">
                      {PROCESS_STEPS.map((p, idx) => (
                        <button
                          key={p.step}
                          ref={(el) => {
                            tssChipRefs.current[idx] = el
                          }}
                          type="button"
                          role="tab"
                          aria-selected={idx === 0}
                          className={`${styles.tssStepChip} ${idx === 0 ? styles.tssStepChipActive : ''}`}
                          onClick={() => scrollToProcessStep(idx)}
                        >
                          {p.step}
                        </button>
                      ))}
                    </div>

                    <div className={styles.tssCounterRow} aria-hidden="true">
                      <span className={styles.tssCountText}>
                        <b ref={tssCountRef}>01</b> / {pad2(PROCESS_STEPS.length)}
                      </span>
                      <span className={styles.tssRail}>
                        <i ref={tssRailRef} />
                      </span>
                    </div>
                  </div>
                </div>

                <div className={styles.tssDeck}>
                  {PROCESS_STEPS.map((p, idx) => (
                    <article
                      key={p.step}
                      ref={(el) => {
                        tssCardRefs.current[idx] = el
                      }}
                      className={styles.tssCard}
                      style={{ zIndex: idx + 1 }}
                      aria-roledescription="slide"
                      aria-label={`${p.step} of ${pad2(PROCESS_STEPS.length)}: ${p.title}`}
                    >
                      <div className={styles.tssCardBody}>
                        <div className={styles.tssCardTop}>
                          <span className={styles.tssKicker}>
                            STEP {p.step} · {p.tag}
                          </span>
                          <span className={styles.tssNum} aria-hidden="true">{p.step}</span>
                        </div>

                        <div className={styles.tssCardMain}>
                          <h3 className={styles.tssCardTitle}>{p.title}</h3>
                          <p className={styles.tssCardDesc}>{p.desc}</p>
                        </div>

                        <div className={styles.tssCardFooter}>
                          <span className={styles.tssOutcomeLabel}>OUTCOME</span>
                          <span className={styles.tssOutcomeValue}>{p.outcome}</span>
                        </div>
                      </div>

                      <div
                        ref={(el) => {
                          tssShadeRefs.current[idx] = el
                        }}
                        className={styles.tssShade}
                        aria-hidden="true"
                      />
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. INCLUDED FOUNDATIONS (INTERACTIVE EXPANDING STUDIO PANELS) ── */}
      <section className={styles.sectionBand}>
        <div className="container">
          <div className={styles.seoSplitHeader}>
            <div className={styles.seoHeaderLeft}>
              <EyebrowPill variant="neutral" dot={false} pulse={false} text="INCLUDED IN EVERY BUILD" />
              <h2>SEO &amp; Performance Built In</h2>
            </div>
            <div className={styles.seoHeaderRight}>
              <p>
                Every website ships with clean technical foundations so visitors get fast load times and search engines index pages reliably.
              </p>
            </div>
          </div>

          <div className={styles.seoDeck} role="tablist" aria-label="Included SEO and performance standards">
            {SEO_FOUNDATIONS.map((item, idx) => {
              const isActive = activeSeo === idx
              const numStr = pad2(idx + 1)
              return (
                <button
                  key={item.title}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onMouseEnter={() => setActiveSeo(idx)}
                  onFocus={() => setActiveSeo(idx)}
                  onClick={() => setActiveSeo(idx)}
                  className={`${styles.seoExpPanel} ${isActive ? styles.seoExpPanelActive : ''}`}
                >
                  {/* Collapsed Narrow Strip View */}
                  <div className={styles.seoExpCollapsed} aria-hidden={isActive}>
                    <span className={styles.seoExpStripNum}>{numStr}</span>
                    <span className={styles.seoExpStripIcon}>{item.icon}</span>
                    <span className={styles.seoExpStripLabel}>{item.title}</span>
                  </div>

                  {/* Expanded Matte Card View (Fixed Inner Width Prevents Text Reflow) */}
                  <div className={styles.seoExpExpanded}>
                    <div className={styles.seoExpHead}>
                      <span className={styles.seoExpKicker}>
                        {item.icon}
                        <span>STANDARD {numStr}</span>
                      </span>
                      <span className={styles.seoExpBigNum} aria-hidden="true">{numStr}</span>
                    </div>

                    <div className={styles.seoExpBody}>
                      <h3 className={styles.seoExpTitle}>{item.title}</h3>
                      <p className={styles.seoExpDesc}>{item.desc}</p>
                    </div>

                    <div className={styles.seoExpFooter}>
                      <span className={styles.seoExpFootLabel}>INCLUDED</span>
                      <span className={styles.seoExpFootVal}>{item.spec}</span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── 4. FEATURED PROJECT SHOWCASE ── */}
      <section id="featured-work" className={styles.caseSectionBand}>
        <div className="container">
          <div className={styles.caseSplitHeader}>
            <div className={styles.caseHeaderLeft}>
              <EyebrowPill variant="neutral" dot={false} pulse={false} text="LIVE CASE STUDY" />
              <h2>See a Live Build in Action</h2>
            </div>
            <div className={styles.caseHeaderRight}>
              <p>
                Live walkthrough of the KIN Property build — switch between the Admin CRM and public portal.
              </p>
            </div>
          </div>

          <div className={styles.featuredProjectWrapper}>
            <div className={styles.projectTabRow}>
              <button
                type="button"
                onClick={() => switchProjectTab('admin')}
                className={`${styles.projectTabBtn} ${projectTab === 'admin' ? styles.projectTabActive : ''}`}
              >
                <FaDatabase aria-hidden="true" />
                <span>Admin &amp; CRM Panel</span>
              </button>
              <button
                type="button"
                onClick={() => switchProjectTab('website')}
                className={`${styles.projectTabBtn} ${projectTab === 'website' ? styles.projectTabActive : ''}`}
              >
                <FaLaptopCode aria-hidden="true" />
                <span>Client Portal</span>
              </button>
            </div>

            <div className={styles.projectContentGrid}>
              {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- showcasePlayBtn inside the browser chrome handles keyboard activation without nesting interactive elements */}
              <div
                className={styles.projectVideoDeck}
                onClick={(e) => {
                  if (!e.target.closest('button')) toggleProjectVideo()
                }}
              >
                <div className={styles.browserHeader}>
                  <div className={styles.browserDots} aria-hidden="true">
                    <span className={styles.dotRed} />
                    <span className={styles.dotYellow} />
                    <span className={styles.dotGreen} />
                  </div>
                  <div className={styles.browserUrl}>
                    <span className={styles.urlDesktopText}>
                      {projectTab === 'website' ? 'https://kinpropertymanagement.com' : 'https://admin.kinpropertymanagement.com'}
                    </span>
                    <span className={styles.urlMobileText}>
                      {projectTab === 'website' ? 'kinproperty.com' : 'admin.kinproperty.com'}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={styles.showcasePlayBtn}
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleProjectVideo()
                    }}
                    aria-label={projectVideoPlaying ? 'Pause showcase video' : 'Play showcase video'}
                  >
                    {projectVideoPlaying ? <FaPause size={10} /> : <FaPlay size={10} style={{ marginLeft: 1 }} />}
                  </button>
                </div>

                <div className={styles.projectVideoContainer}>
                  <video
                    ref={projectVideoRef}
                    key={projectTab}
                    src={
                      projectTab === 'website'
                        ? 'https://pub-e1d70b5018194b73862065bede05370e.r2.dev/lv_0_20261019161435.mp4'
                        : 'https://pub-e1d70b5018194b73862065bede05370e.r2.dev/lv_0_20261019162600.mp4'
                    }
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                  />
                </div>
              </div>

              <div className={styles.projectSpecsCol}>
                <div>
                  <span className={styles.projectTag}>
                    {projectTab === 'website' ? 'Client Portal' : 'Admin CRM'}
                  </span>
                  <h3>
                    {projectTab === 'website'
                      ? 'KIN Property Website'
                      : 'KIN Property Admin'}
                  </h3>
                  <p>
                    {projectTab === 'website'
                      ? 'Browse verified Pune properties with instant filters and 1-click WhatsApp enquiries.'
                      : 'Manage property listings, pricing updates, and buyer inquiries from one dashboard.'}
                  </p>
                </div>

                <div className={styles.highlightsList}>
                  {(projectTab === 'website'
                    ? [
                        'Locality, BHK & budget filters',
                        'Photo galleries & RERA details',
                        'Direct 1-click WhatsApp connect'
                      ]
                    : [
                        'Quick property upload & editing',
                        'Live pricing & status controls',
                        'Centralized buyer lead tracking'
                      ]
                  ).map((h) => (
                    <div key={h} className={styles.highlightItem}>
                      <span className={styles.highlightDot} aria-hidden="true" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>

                <div className={styles.projectBtnRow}>
                  <Link to="/kin-property" className="btn btn-outline btn-sm">
                    <span>Full Case Study</span>
                    <FaArrowRight size={11} aria-hidden="true" />
                  </Link>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    <span>Discuss Similar Build</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. FREQUENTLY ASKED QUESTIONS (INTERACTIVE SPOTLIGHT) ── */}
      <InteractiveFaq
        items={FAQ_ITEMS}
        pillVariant="neutral"
        subtitle="Quick, straight answers about process, ownership, and post-launch support."
      />

      {/* ── 6. ARCHITECTURAL PHILOSOPHY QUOTE (DOT PATTERN) ── */}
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
                  <span className={styles.qBold}>&ldquo;A website should be</span>
                  <span className={styles.qThin}>easy to</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qThin}>navigate</span>
                  <span className={styles.qBold}>because</span>
                  <span className={styles.qThin}>simple</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qThin}>experiences</span>
                  <span className={styles.qBold}>convert faster</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qBold}>for your business.&rdquo;</span>
                </span>
              </blockquote>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── 7. FINAL CONVERSION CTA ── */}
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
              <EyebrowPill variant="blue" text="START A PROJECT" />
              <h2>Have a Website or Web App in Mind?</h2>
              <p>
                Share your business goals and requirements — our team will walk you through the right architecture, realistic timeline, and a clear project quote.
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
                  <span>Chat on WhatsApp</span>
                </motion.a>
                <motion.div
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                >
                  <Link to="/contact" className="btn btn-outline btn-lg">
                    <span>Send a Message</span>
                    <FaArrowRight size={13} aria-hidden="true" />
                  </Link>
                </motion.div>
              </div>

              <div className={styles.finalMetaLine}>
                <span>Direct engineering team</span>
                <i aria-hidden="true" />
                <span>Clear scope &amp; timeline</span>
                <i aria-hidden="true" />
                <span>Zero hidden costs</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
