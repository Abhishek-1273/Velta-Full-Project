import { useState, useEffect, useRef, useId } from 'react'
import { Link } from 'react-router-dom'
import { m as motion, useReducedMotion, LazyMotion, domMax } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLenisGsap } from '../../hooks/useLenisGsap.js'
import { useServiceHeroScroll } from '../../hooks/useServiceHeroScroll.js'
import { 
  FaWhatsapp, 
  FaArrowRight, 
  FaMobileAlt, 
  FaBell, 
  FaShieldAlt, 
  FaRocket,
  FaPlay,
  FaPause,
} from 'react-icons/fa'
import EyebrowPill from '../../components/ui/EyebrowPill/EyebrowPill.jsx'
import InteractiveFaq from '../../components/ui/InteractiveFaq/InteractiveFaq.jsx'
import styles from './MobileAppDevelopment.module.css'

gsap.registerPlugin(ScrollTrigger)

const clampNum = (v, a, b) => (v < a ? a : v > b ? b : v)
const pad2 = (n) => (n < 10 ? '0' : '') + n

const EDGE_HOLD = 0.28
const MID_HOLD = 0.48
const TRANSITION_SPAN = 0.74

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
  if (n <= 1) return 0
  if (idx <= 0) return 0
  if (idx >= n - 1) return 1
  const total = EDGE_HOLD * 2 + (n - 1) * TRANSITION_SPAN + Math.max(0, n - 2) * MID_HOLD
  const dist = EDGE_HOLD + idx * TRANSITION_SPAN + (idx - 1) * MID_HOLD + MID_HOLD * 0.5
  return clampNum(dist / total, 0, 1)
}

const DOLLY_LANES = [-1, 1, -1, 1]

function computeDollyPose(p, idx, reduced) {
  const diff = idx - p
  if (reduced) {
    const active = Math.abs(diff) < 0.5
    return {
      transform: 'translate3d(0px, 0px, 0px) scale(1)',
      opacity: active ? 1 : 0,
      shade: 0,
      zIndex: active ? 10 : 1,
      active
    }
  }

  const lane = DOLLY_LANES[idx % DOLLY_LANES.length]

  if (diff < 0) {
    // Flying forward past the viewer camera and gently fading out
    const passed = -diff
    const s = 1 + passed * 0.34
    const tx = lane * (95 + passed * 70)
    const ty = passed * -20
    const opacity = clampNum(1 - passed * 1.45, 0, 1)
    return {
      transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0px) scale(${s.toFixed(4)})`,
      opacity,
      shade: 0,
      zIndex: 25 + idx,
      active: passed < 0.35
    }
  }

  // Portrait cards alternating smoothly in 3D depth without covering each other
  const s = Math.pow(0.74, diff)
  const tx = lane * (95 + diff * 80)
  const ty = -diff * 14
  const opacity = diff <= 0.12 ? 1 : clampNum(1 - diff * 0.28, 0.14, 0.86)
  const shade = clampNum(diff * 0.2, 0, 0.48)
  const zIndex = Math.max(1, 20 - idx * 2)

  return {
    transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0px) scale(${s.toFixed(4)})`,
    opacity,
    shade,
    zIndex,
    active: diff < 0.35
  }
}

const HERO_PHONES = [
  {
    id: 'docket14',
    label: 'Docket14 Mobile App',
    img: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1786538519/Screenshot_20260812_180225_Docket_14.jpg_nxm7zh.jpg'
  },
  {
    id: 'kinflow',
    label: 'PropVia Mobile App',
    img: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1795944340/kinflow_r6vaux.jpg'
  },
  {
    id: 'kin-property',
    label: 'KIN Property Mobile UI',
    img: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1792863186/homepage_dlafct.png'
  }
]

const CAPABILITIES = [
  {
    num: '01',
    id: 'cap-cross',
    icon: <FaMobileAlt aria-hidden="true" />,
    title: 'Cross-Platform iOS & Android',
    desc: 'Single React Native codebase built for fast native speed on both Play Store and App Store.',
    spec: 'iOS · Android'
  },
  {
    num: '02',
    id: 'cap-ui',
    icon: <FaRocket aria-hidden="true" />,
    title: 'Fluid 60fps Interface',
    desc: 'Thumb-friendly screens engineered for instant loads, crisp transitions, and smooth gestures.',
    spec: '60fps UI'
  },
  {
    num: '03',
    id: 'cap-push',
    icon: <FaBell aria-hidden="true" />,
    title: 'Instant Push Alerts',
    desc: 'Real-time Firebase notifications for live lead updates, bookings, and workflow alerts.',
    spec: 'Firebase FCM'
  },
  {
    num: '04',
    id: 'cap-auth',
    icon: <FaShieldAlt aria-hidden="true" />,
    title: 'Secure Login & Sync',
    desc: 'OTP & biometric access with smart local cache that syncs seamlessly back online.',
    spec: 'Auth · Offline Sync'
  }
]

const WHATSAPP_NUMBER = '919960240648'
const WHATSAPP_MSG = encodeURIComponent("Hi VeltaZ, I'm interested in Mobile App Development. I'd like to discuss my cross-platform app requirements.")
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`

const FAQ_ITEMS = [
  {
    num: '01',
    tag: 'PLATFORMS',
    q: 'Do you build for both Android and iOS?',
    a: 'Yes. We engineer unified cross-platform apps for both Google Play Store and Apple App Store from one clean codebase, cutting build time, testing overhead, and maintenance nearly in half.'
  },
  {
    num: '02',
    tag: 'OFFLINE SYNC',
    q: 'Can the app work when the internet drops?',
    a: 'Yes. Smart local SQLite and storage caching keeps every screen fast and usable even in low-network zones, automatically queuing and syncing changes back to your server once connectivity returns.'
  },
  {
    num: '03',
    tag: 'INTEGRATIONS',
    q: 'Can it connect to our existing dashboard or DB?',
    a: 'Yes. Secure REST and GraphQL API layers bridge your mobile app directly with your existing CRM, ERP, inventory sheet, or web admin panel so updates flow across every device.'
  },
  {
    num: '04',
    tag: 'STORE LAUNCH',
    q: 'Do you handle Play & App Store publishing?',
    a: 'Yes. We manage App Store Connect and Google Play Console compliance checks, signed release bundles, listing screenshots, privacy policies, and review submissions directly under your official developer account.'
  },
  {
    num: '05',
    tag: 'PERFORMANCE',
    q: 'How fast do animations and lists run?',
    a: 'Hardware-accelerated React Native gestures, optimized list virtualization, and smart image caching deliver smooth 60fps scrolling and instant screen transitions even on everyday mid-range customer and field-staff phones.'
  },
  {
    num: '06',
    tag: 'OWNERSHIP',
    q: 'Who owns the source code after launch?',
    a: 'You retain 100% ownership of all source repositories, build keystores, developer store accounts, design assets, and cloud credentials from day one with zero agency lock-in or recurring royalties.'
  }
]

function MobileAppDevelopmentInner() {
  const [activeAppTab, setActiveAppTab] = useState('kinflow') // 'kinflow' | 'docket14'
  const [heroPhoneIdx, setHeroPhoneIdx] = useState(1) // 0: Docket14, 1: KinFlow, 2: KIN Property
  const prefersReducedMotion = useReducedMotion()
  const dotPatternId = useId()

  const heroSectionRef = useRef(null)
  const devWordRef = useRef(null)
  const phoneWrapRef = useRef(null)

  const videoRefs = useRef({})
  const [videosPlaying, setVideosPlaying] = useState({ admin: false, team: false })

  const dollyTrackRef = useRef(null)
  const dollyCardRefs = useRef([])
  const dollyShadeRefs = useRef([])
  const dollyCountRef = useRef(null)
  const dollyRailRef = useRef(null)

  // Lenis inertia scroll synced with GSAP ScrollTrigger
  const lenisRef = useLenisGsap({ duration: 1.05, wheelMultiplier: 1.0, touchMultiplier: 1.15 })

  // Pinned Hero Choreography across desktop & mobile (Phone trio rises + DEVELOPMENT stretches downward & fades)
  useServiceHeroScroll(heroSectionRef, devWordRef, phoneWrapRef, {
    desktopStageStartY: 24,
    desktopWordY: 42,
    desktopWordScaleY: 1.24,
    desktopWordOpacity: 0.22,
    mobileStageStartY: 16,
    mobileWordY: 26,
    mobileWordScaleY: 1.2,
    mobileWordOpacity: 0.24,
  })

  // Smooth 60fps Z-Depth Dolly Gallery Scroll Choreography (Core Capabilities)
  useEffect(() => {
    const trackEl = dollyTrackRef.current
    if (!trackEl) return undefined
    const n = CAPABILITIES.length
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
          const el = dollyCardRefs.current[i]
          if (!el) continue
          const pose = computeDollyPose(val, i, reduced)
          el.style.transform = pose.transform
          el.style.opacity = String(pose.opacity)
          el.style.zIndex = String(pose.zIndex)
          el.style.pointerEvents = pose.opacity > 0.14 ? 'auto' : 'none'
          el.classList.toggle(styles.dollyCardActive, pose.active)
          const sh = dollyShadeRefs.current[i]
          if (sh) sh.style.opacity = String(pose.shade)
        }
        const idx = clampNum(Math.round(val), 0, n - 1)
        if (idx !== lastIdx) {
          lastIdx = idx
          if (dollyCountRef.current) dollyCountRef.current.textContent = pad2(idx + 1)
        }
        if (dollyRailRef.current) {
          dollyRailRef.current.style.transform = `scaleX(${clampNum(railVal, 0, 1).toFixed(4)})`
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
        const dt = Math.min(deltaMs || 16.67, 50)
        const alpha = 1 - Math.exp(-0.0115 * dt)
        currentP += diff * alpha
        smoothRail += railDiff * alpha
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
        const el = dollyCardRefs.current[i]
        if (el) {
          el.style.transform = ''
          el.style.opacity = ''
          el.style.zIndex = ''
          el.style.pointerEvents = ''
        }
        const sh = dollyShadeRefs.current[i]
        if (sh) sh.style.opacity = '0'
      }
    })

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => {
      cancelAnimationFrame(rafId)
      mm.revert()
    }
  }, [])

  const scrollToDollyCapability = (idx) => {
    const trackEl = dollyTrackRef.current
    if (!trackEl) return
    const scrollable = Math.max(trackEl.offsetHeight - window.innerHeight, 0)
    const top = trackEl.getBoundingClientRect().top + window.scrollY
    const anchor = getStepAnchorProgress(idx, CAPABILITIES.length)
    const targetY = top + scrollable * anchor
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.0 })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }

  const switchBuildTab = (tabKey) => {
    Object.values(videoRefs.current).forEach((vid) => {
      if (vid && !vid.paused) vid.pause()
    })
    setActiveAppTab(tabKey)
    setVideosPlaying({ admin: false, team: false })
  }

  const toggleScreenVideo = (screenId, roleKey) => {
    const vid = videoRefs.current[screenId]
    if (!vid) return
    if (vid.paused) {
      vid.play().catch(() => {})
      setVideosPlaying((prev) => ({ ...prev, [roleKey]: true }))
    } else {
      vid.pause()
      setVideosPlaying((prev) => ({ ...prev, [roleKey]: false }))
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const appData = {
    kinflow: {
      name: "PropVia Mobile",
      category: "CUSTOM REAL-ESTATE APP",
      desc: "Private real-estate WhatsApp lead intake, AI qualification, and automated broker routing.",
      tags: [
        "Real-time property lead sync",
        "Automated locality & SLA routing",
        "Role-scoped broker & admin CRM"
      ],
      link: "/propvia",
      screens: [
        {
          id: "wf-admin",
          roleKey: "admin",
          label: "Admin Control",
          video: "https://res.cloudinary.com/dqc1awrnc/video/upload/v1795944336/admin-kinflow_o9lv3e.mp4",
          alt: "PropVia Admin Control App"
        },
        {
          id: "wf-team",
          roleKey: "team",
          label: "Team App",
          video: "https://res.cloudinary.com/dqc1awrnc/video/upload/v1795945456/employee-kinflow_x8nkfd.mp4",
          alt: "PropVia Team Employee App"
        }
      ]
    },
    docket14: {
      name: "Docket14 Legal",
      category: "LEGAL TECH",
      desc: "6-phase CNR case tracking, court logs, and offline associate updates.",
      tags: [
        "Unique CNR 6-phase pipeline",
        "Offline court hearing sync",
        "Encrypted logs & instant alerts"
      ],
      link: "/docket14",
      screens: [
        {
          id: "d14-admin",
          roleKey: "admin",
          label: "Admin Control",
          video: "https://res.cloudinary.com/dqc1awrnc/video/upload/v1786782545/Admin_Docket_14_lf6icd.mp4",
          alt: "Docket14 Admin Control App"
        },
        {
          id: "d14-team",
          roleKey: "team",
          label: "Team App",
          video: "https://res.cloudinary.com/dqc1awrnc/video/upload/v1786782535/Employee_Docket_14_mixgsb.mp4",
          alt: "Docket14 Team Associate App"
        }
      ]
    }
  }

  return (
    <div className={styles.pageContainer}>
      
      {/* ── 1. STUDIO SMARTPHONE OVER FILLED GRADIENT TYPOGRAPHY HERO ── */}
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
              {/* Giant Typography Layered Behind the Foreground Smartphone */}
              <h1 className={styles.heroBackTitle}>
                <span className={styles.heroBackTop}>MOBILE APP</span>
                <span ref={devWordRef} className={styles.heroBackBottom}>DEVELOPMENT</span>
              </h1>

              {/* Foreground Ultra-Sleek 3-Phone Trio Stage */}
              <div ref={phoneWrapRef} className={styles.heroPhoneWrap}>
                <div className={styles.heroPhoneStage}>
                  {HERO_PHONES.map((phone, idx) => {
                    const diff = (idx - heroPhoneIdx + 3) % 3
                    const isCenter = diff === 0
                    const posClass =
                      isCenter
                        ? styles.phonePosCenter
                        : diff === 2
                          ? styles.phonePosLeft
                          : styles.phonePosRight

                    return (
                      <button
                        key={phone.id}
                        type="button"
                        onClick={() => setHeroPhoneIdx(idx)}
                        className={`${styles.phoneChassis} ${posClass} ${isCenter ? styles.phoneChassisActive : ''}`}
                        aria-label={`Preview ${phone.label}`}
                        aria-pressed={isCenter}
                      >
                        <span className={styles.phoneSpeaker} aria-hidden="true" />
                        <span className={styles.phoneCameraDot} aria-hidden="true" />
                        <div className={styles.phoneScreen}>
                          <img
                            src={phone.img}
                            alt={phone.label}
                            className={styles.phoneVideo}
                            loading="eager"
                            decoding="async"
                          />
                          <div className={styles.screenGlare} aria-hidden="true" />
                        </div>
                      </button>
                    )
                  })}
                  <div className={styles.phoneFloorShadow} aria-hidden="true" />
                </div>
              </div>

              {/* Left Track: Service Kicker & Bold Heading */}
              <div className={styles.heroBottomLeft}>
                <span className={styles.heroBottomCodeRow}>
                  <FaMobileAlt className={styles.heroCodeBadgeIcon} aria-hidden="true" />
                  <span className={styles.heroBottomLabel}>Mobile Development</span>
                </span>
                <h2 className={styles.heroLeadTitle}>
                  Built for touch<br />&amp; native speed.
                </h2>
              </div>

              {/* Right Track: Compact Editorial Description */}
              <div className={styles.heroBottomRight}>
                <p className={styles.heroSub}>
                  We engineer cross-platform iOS and Android apps with offline sync, fluid gestures, and real-time backend integrations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. CORE MOBILE CAPABILITIES (DOLLY GALLERY Z-DEPTH SCROLL) ── */}
      <section className={styles.dollySection} aria-labelledby="core-capabilities-heading">
        <div ref={dollyTrackRef} className={styles.dollyTrack}>
          <div className={styles.dollyStage} aria-roledescription="carousel" aria-label="Core mobile capabilities">
            <div className="container">
              <div className={styles.dollyTopBar}>
                <div className={styles.dollyTopLeft}>
                  <EyebrowPill variant="purple" dot={false} pulse={false} text="CORE CAPABILITIES" />
                  <h2 id="core-capabilities-heading">Built for Performance, Speed &amp; Scale</h2>
                </div>

                <div className={styles.dollyTopRight}>
                  <p className={styles.dollyLead}>
                    Production-ready iOS &amp; Android apps engineered cleanly for speed, offline resilience, and security.
                  </p>

                  <div className={styles.dollyCounterRow} aria-hidden="true">
                    <span className={styles.dollyCountText}>
                      <b ref={dollyCountRef}>01</b> / {pad2(CAPABILITIES.length)}
                    </span>
                    <span className={styles.dollyRail}>
                      <i ref={dollyRailRef} />
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.dollyDeck}>
                {CAPABILITIES.map((cap, idx) => (
                  // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- card keeps article semantics; click and Enter/Space both activate it
                  <article
                    key={cap.id}
                    ref={(el) => {
                      dollyCardRefs.current[idx] = el
                    }}
                    onClick={() => scrollToDollyCapability(idx)}
                    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- card keeps article semantics and is keyboard-activatable
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); scrollToDollyCapability(idx) } }}
                    className={`${styles.dollyCard} ${idx === 0 ? styles.dollyCardActive : ''}`}
                    aria-roledescription="slide"
                    aria-label={`${cap.num} of ${pad2(CAPABILITIES.length)}: ${cap.title}`}
                  >
                    <div className={styles.dollyPortraitBody}>
                      <div className={styles.dollyInfoHead}>
                        <span className={styles.dollyIconCircle}>{cap.icon}</span>
                        <span className={styles.dollyCardNum} aria-hidden="true">{cap.num}</span>
                      </div>

                      <div className={styles.dollyPortraitCopy}>
                        <h3>{cap.title}</h3>
                        <p>{cap.desc}</p>
                      </div>

                      <div className={styles.dollyCardFoot}>
                        <span className={styles.dollyFootLabel}>CORE SPEC</span>
                        <span className={styles.dollyFootVal}>{cap.spec}</span>
                      </div>
                    </div>

                    <div
                      ref={(el) => {
                        dollyShadeRefs.current[idx] = el
                      }}
                      className={styles.dollyShade}
                      aria-hidden="true"
                    />
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. PRODUCTION BUILDS (DUAL S24 ULTRA LIVE SHOWCASE) ── */}
      <section id="apps-showcase" className={styles.showcaseSection}>
        <div className="container">
          <div className={styles.caseSplitHeader}>
            <div className={styles.caseHeaderLeft}>
              <EyebrowPill variant="purple" dot={false} pulse={false} text="PRODUCTION BUILDS" />
              <h2>Proven Mobile Implementations</h2>
            </div>
            <div className={styles.caseHeaderRight}>
              <p>
                Explore production mobile apps engineered for operational workflows, real-time communication, and compliance.
              </p>
            </div>
          </div>

          <div className={styles.showcaseDetailBox}>
            <div className={styles.showcaseTabsRow} role="tablist" aria-label="Select production app">
              <button
                type="button"
                role="tab"
                aria-selected={activeAppTab === 'kinflow'}
                onClick={() => switchBuildTab('kinflow')}
                className={`${styles.appTabBtn} ${activeAppTab === 'kinflow' ? styles.appTabBtnActive : ''}`}
              >
                {activeAppTab === 'kinflow' && (
                  <motion.span
                    layoutId="appBuildTabPill"
                    className={styles.appTabPillBg}
                    transition={prefersReducedMotion ? { duration: 0.01 } : { type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className={styles.appTabContent}>PropVia Real-Estate App</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeAppTab === 'docket14'}
                onClick={() => switchBuildTab('docket14')}
                className={`${styles.appTabBtn} ${activeAppTab === 'docket14' ? styles.appTabBtnActive : ''}`}
              >
                {activeAppTab === 'docket14' && (
                  <motion.span
                    layoutId="appBuildTabPill"
                    className={styles.appTabPillBg}
                    transition={prefersReducedMotion ? { duration: 0.01 } : { type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className={styles.appTabContent}>Docket14 Legal App</span>
              </button>
            </div>

            <div className={styles.detailGrid}>
              <div key={`copy-${activeAppTab}`} className={`${styles.detailLeft} ${styles.copyPanelEnter}`}>
                <span className={styles.showcaseTag}>{appData[activeAppTab].category}</span>
                <h3>{appData[activeAppTab].name}</h3>
                <p className={styles.detailDesc}>{appData[activeAppTab].desc}</p>

                <div className={styles.highlightsList}>
                  {appData[activeAppTab].tags.map((item) => (
                    <div key={item} className={styles.highlightItem}>
                      <span className={styles.highlightDot} aria-hidden="true" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className={styles.detailBtnRow}>
                  <Link to={appData[activeAppTab].link} className="btn btn-outline btn-sm">
                    <span>Live Case Study</span>
                    <FaArrowRight size={11} style={{ marginLeft: 6 }} aria-hidden="true" />
                  </Link>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    <span>Discuss Similar App</span>
                  </a>
                </div>
              </div>

              <div className={styles.detailRight}>
                {['kinflow', 'docket14'].map((tabKey) => {
                  const isActiveGroup = activeAppTab === tabKey
                  return (
                    <div
                      key={tabKey}
                      aria-hidden={!isActiveGroup}
                      className={`${styles.dualMockupRow} ${isActiveGroup ? styles.dualMockupRowActive : styles.dualMockupRowHidden}`}
                    >
                      {appData[tabKey].screens.map((screen) => {
                        const isPlaying = isActiveGroup && videosPlaying[screen.roleKey]
                        return (
                          <div key={screen.id} className={styles.mockupSlot}>
                            <button
                              type="button"
                              tabIndex={isActiveGroup ? 0 : -1}
                              onClick={() => toggleScreenVideo(screen.id, screen.roleKey)}
                              className={`${styles.s25ScrollHint} ${styles.s25HintBtn} ${isPlaying ? styles.s25HintBtnPlaying : ''}`}
                              aria-label={`${isPlaying ? 'Pause' : 'Play'} ${screen.label}`}
                            >
                              {isPlaying && <span className={styles.pillLiveDot} aria-hidden="true" />}
                              <span>{screen.label}</span>
                              {isPlaying ? <FaPause size={8} /> : <FaPlay size={8} style={{ marginLeft: 1 }} />}
                            </button>

                            <div className={`${styles.s25UltraMockupBox} ${isPlaying ? styles.s25UltraPlaying : ''}`}>
                              <div className={styles.s25TitaniumFrame}>
                                <div className={styles.s25Speaker} aria-hidden="true" />
                                <div className={styles.s25HardwareOverlay} aria-hidden="true">
                                  <div className={styles.s25PunchHole} />
                                </div>

                                <div
                                  className={styles.s25VideoDisplay}
                                  onClick={() => toggleScreenVideo(screen.id, screen.roleKey)}
                                  role="button"
                                  tabIndex={isActiveGroup ? 0 : -1}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault()
                                      toggleScreenVideo(screen.id, screen.roleKey)
                                    }
                                  }}
                                  aria-label={`${isPlaying ? 'Pause' : 'Play'} ${screen.alt}`}
                                  title={isPlaying ? 'Click to pause' : 'Click to play'}
                                >
                                  <video
                                    ref={(el) => {
                                      videoRefs.current[screen.id] = el
                                    }}
                                    src={screen.video}
                                    loop
                                    muted
                                    playsInline
                                    preload="metadata"
                                    onLoadedMetadata={(e) => {
                                      if (e.currentTarget.currentTime === 0) {
                                        e.currentTarget.currentTime = 0.25
                                      }
                                    }}
                                    className={styles.s25ScreenVideo}
                                  />
                                  {!isPlaying && (
                                    <span className={styles.videoPausedBadge} aria-hidden="true">
                                      <FaPlay size={11} style={{ marginLeft: 2 }} />
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. FREQUENTLY ASKED QUESTIONS (INTERACTIVE SPOTLIGHT) ── */}
      <InteractiveFaq
        items={FAQ_ITEMS}
        pillVariant="purple"
        subtitle="Quick, straight answers regarding platforms, offline resilience, and store approvals."
      />

      {/* ── 5. ARCHITECTURAL PHILOSOPHY QUOTE (DOT PATTERN) ── */}
      <section className={styles.quoteSection}>
        <div className="container">
          <motion.div
            className={styles.quoteFrame}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={prefersReducedMotion ? { duration: 0.01 } : { duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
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
                  <span className={styles.qBold}>&ldquo;A mobile app should feel</span>
                  <span className={styles.qThin}>fast</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qThin}>to open</span>
                  <span className={styles.qBold}>because</span>
                  <span className={styles.qThin}>smooth</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qThin}>experiences</span>
                  <span className={styles.qBold}>keep customers</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qBold}>engaged every day.&rdquo;</span>
                </span>
              </blockquote>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── 6. FINAL CONVERSION CTA ── */}
      <section className={styles.finalCtaSection}>
        <div className="container">
          <motion.div
            className={styles.finalCtaCard}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 22, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={prefersReducedMotion ? { duration: 0.01 } : { type: 'spring', stiffness: 260, damping: 26 }}
          >
            <div className={styles.borderBeamWrap} aria-hidden="true">
              <div className={styles.borderBeamLine} />
            </div>
            <div className={styles.finalCtaGlow} aria-hidden="true" />

            <div className={styles.finalCtaInner}>
              <EyebrowPill variant="purple" text="START A PROJECT" />
              <h2>Ready to Build Your Mobile App?</h2>
              <p>
                Share your app workflow, target platforms, or release timeline — our engineers will outline a clean architecture and fixed-scope milestone plan.
              </p>

              <div className={styles.finalBtnRow}>
                <motion.a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-lg"
                  whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                >
                  <FaWhatsapp size={19} aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </motion.a>
                <motion.div
                  whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                >
                  <Link to="/contact" className="btn btn-outline btn-lg">
                    <span>Send a Message</span>
                    <FaArrowRight size={13} aria-hidden="true" />
                  </Link>
                </motion.div>
              </div>

              <div className={styles.finalMetaLine}>
                <span>iOS &amp; Android unified build</span>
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

// Layout animations (layoutId tab pills) need the full feature set; every other page uses the lighter root bundle.
export default function MobileAppDevelopment() {
  return (
    <LazyMotion features={domMax}>
      <MobileAppDevelopmentInner />
    </LazyMotion>
  )
}
