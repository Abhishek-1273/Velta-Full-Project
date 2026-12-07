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
  FaCheck,
  FaArrowRight,
  FaSearch,
  FaPenNib,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaStar,
  FaPhoneAlt,
  FaGlobe,
  FaDirections,
} from 'react-icons/fa'
import EyebrowPill from '../../components/ui/EyebrowPill/EyebrowPill.jsx'
import InteractiveFaq from '../../components/ui/InteractiveFaq/InteractiveFaq.jsx'
import styles from './SeoBloggingGbp.module.css'

gsap.registerPlugin(ScrollTrigger)

const HERO_VIEWS = [
  {
    id: 'console',
    label: 'Search Growth',
    url: 'search.google.com/performance',
    metrics: [
      { val: '145K+', lbl: 'Impressions' },
      { val: '2.4K', lbl: 'Organic Clicks' },
      { val: '6.8%', lbl: 'Avg CTR' },
      { val: '99', lbl: 'Core Vitals' }
    ]
  },
  {
    id: 'local',
    label: 'Local #1',
    url: 'business.google.com/maps-pack',
    metrics: [
      { val: '#1', lbl: 'Map Pack' },
      { val: '4.9 ★', lbl: 'GBP Rating' },
      { val: '320+', lbl: 'Reviews' },
      { val: '+312%', lbl: 'Calls / Mo' }
    ]
  }
]

const AUDIT_PILLARS = [
  {
    id: 'crawl',
    num: '01',
    tag: 'CRAWL HEALTH',
    signalTitle: 'Technical SEO',
    statusTag: 'INDEXING',
    title: 'Weak Crawl Structure',
    desc: 'Flat headings and missing tags keep your core pages buried.',
    fix: 'Clean schema & crawl hierarchy',
    radarPos: { top: '26%', left: '66%' },
    icon: FaSearch,
  },
  {
    id: 'content',
    num: '02',
    tag: 'SEARCH INTENT',
    signalTitle: 'Buyer Content',
    statusTag: 'CONTENT',
    title: 'Zero Buyer Content',
    desc: 'Customers search pricing and service answers—and find competitors instead.',
    fix: 'Monthly intent-mapped guides',
    radarPos: { top: '63%', left: '72%' },
    icon: FaPenNib,
  },
  {
    id: 'gbp',
    num: '03',
    tag: 'MAPS RANK',
    signalTitle: 'Local Maps',
    statusTag: 'LOCAL PACK',
    title: 'Stale Maps Profile',
    desc: 'Outdated hours, blank categories, and zero photos cost local calls.',
    fix: 'Verified categories & weekly posts',
    radarPos: { top: '68%', left: '30%' },
    icon: FaMapMarkerAlt,
  },
]

const CAPABILITY_ROWS = [
  {
    id: 'seo',
    num: '01',
    tag: 'TECHNICAL SEO',
    title: 'Google Search SEO',
    desc: 'Clean site architecture, semantic headings, meta structure, and Search Console indexing health.',
    items: ['Technical Audit', 'Meta & Schema', 'Indexing Health'],
    icon: FaSearch,
  },
  {
    id: 'blog',
    num: '02',
    tag: 'CONTENT ENGINE',
    title: 'Blogging & Content',
    desc: 'Researched 600–800 word articles written around real buyer questions—never generic AI fluff.',
    items: ['Intent Research', 'Editorial QA', 'CMS Publishing'],
    icon: FaPenNib,
  },
  {
    id: 'gbp',
    num: '03',
    tag: 'LOCAL MAPS',
    title: 'Google Business Profile',
    desc: 'Verified categories, weekly office photos, and 2 monthly updates for eligible local storefronts.',
    items: ['Category Setup', '2 Posts / Month', 'Call Insights'],
    icon: FaMapMarkerAlt,
  },
]

const WHATSAPP_NUMBER = '919960240648'
const WHATSAPP_MSG = encodeURIComponent("Hi VeltaZ, I'm interested in SEO and blogging services. I'd like to discuss my website and Google visibility goals.")
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`

const FAQ_ITEMS = [
  {
    num: '01',
    tag: 'RANKINGS',
    q: 'Do you guarantee #1 rankings?',
    a: 'No one can honestly guarantee #1 rankings since Google controls its algorithms; what we guarantee is clean technical structure, buyer-focused blogging, indexing health, and transparent Search Console reporting.',
  },
  {
    num: '02',
    tag: 'TIMELINE',
    q: 'How long does SEO take?',
    a: 'Organic SEO compounds steadily over time rather than spiking overnight. Plan a realistic 3-month window to observe reliable Google Search Console impression growth, keyword movement, and local call trends.',
  },
  {
    num: '03',
    tag: 'BLOGGING',
    q: 'Is monthly blogging included?',
    a: 'Yes. Monthly plans include researched, human-edited 600–800 word buyer-intent articles structured around real customer search questions with proper H2 headings, internal links, and indexing verification.',
  },
  {
    num: '04',
    tag: 'GBP COST',
    q: 'Is Google Business Profile free?',
    a: 'Google provides the Google Business Profile listing free of charge. VeltaZ charges only for verified category setup, optimization, weekly office photo updates, 2 monthly posts, and routine health checks.',
  },
  {
    num: '05',
    tag: 'ELIGIBILITY',
    q: 'Can online-only stores use GBP?',
    a: 'Under Google Maps rules, online-only stores without a verifiable storefront or local service area are ineligible for GBP, so we redirect 100% of monthly effort into technical SEO and blogging.',
  },
  {
    num: '06',
    tag: 'TECH SCOPE',
    q: 'Do you rebuild the whole site?',
    a: 'We optimize title tags, headings, schema markup, image alt texts, and internal linking directly inside your current website. Full redesigns or migrations are scoped separately under Web Dev.',
  },
  {
    num: '07',
    tag: 'REPORTING',
    q: 'What gets reported each month?',
    a: 'Every month you receive verified Google Search Console clicks, impressions, top buyer search queries, blog indexing status, Google Business Profile call/direction insights, and our completed work log.',
  },
  {
    num: '08',
    tag: 'LEADS',
    q: 'Can you guarantee extra leads?',
    a: 'We consistently grow qualified search visibility, Maps calls, and organic traffic; final conversion volume also depends on your pricing competitiveness, local demand, and sales team response speed.',
  },
]

export default function SeoBloggingGbp() {
  const [heroViewIdx, setHeroViewIdx] = useState(0)
  const [activeAuditIdx, setActiveAuditIdx] = useState(0)
  const isMobileSplit = useMediaQuery('(max-width: 960px)')
  const chartGradId = useId()
  const dotPatternId = useId()

  const heroSectionRef = useRef(null)
  const visWordRef = useRef(null)
  const consoleWrapRef = useRef(null)
  const auditTimelineRef = useRef(null)
  const auditSpineFillRef = useRef(null)
  const auditCardRefs = useRef([])
  const capRowRefs = useRef([])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // Lenis inertia scroll synced with GSAP ScrollTrigger
  const lenisRef = useLenisGsap({ duration: 1.05, wheelMultiplier: 1.0, touchMultiplier: 1.15 })

  // Pinned Hero Choreography across desktop & mobile (Search Console Deck rises + OPTIMIZATION stretches & fades)
  useServiceHeroScroll(heroSectionRef, visWordRef, consoleWrapRef, {
    desktopStageStartY: 24,
    desktopWordY: 38,
    desktopWordScaleY: 1.22,
    desktopWordOpacity: 0.38,
  })

  // Scroll-scrubbed progress fill for 01 -> 02 -> 03 timeline spine across desktop & mobile
  useEffect(() => {
    const timelineEl = auditTimelineRef.current
    const fillEl = auditSpineFillRef.current
    if (!timelineEl || !fillEl) return undefined

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      fillEl.style.transform = 'scaleY(0)'
      ScrollTrigger.create({
        trigger: timelineEl,
        start: 'top 64%',
        end: 'bottom 60%',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = Math.max(0, Math.min(1, self.progress))
          fillEl.style.transform = `scaleY(${p.toFixed(4)})`
          const nextIdx = p >= 0.72 ? 2 : p >= 0.3 ? 1 : 0
          setActiveAuditIdx((prev) => (prev === nextIdx ? prev : nextIdx))
        },
      })
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      fillEl.style.transform = 'scaleY(1)'
      setActiveAuditIdx(AUDIT_PILLARS.length - 1)
    })

    return () => mm.revert()
  }, [])

  const scrollToAuditCard = (idx) => {
    setActiveAuditIdx(idx)
    const targetEl = auditCardRefs.current[idx]
    if (!targetEl) return
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetEl, { offset: -120, duration: 0.7 })
    } else {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  // Animate each separate capability rectangle cleanly one by one on scroll
  useEffect(() => {
    const rows = capRowRefs.current.filter(Boolean)
    if (!rows.length) return undefined

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      rows.forEach((row) => {
        gsap.fromTo(
          row,
          { opacity: 0, y: 36, scale: 0.982, force3D: true },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.68,
            ease: 'power3.out',
            force3D: true,
            scrollTrigger: {
              trigger: row,
              start: 'top 85%',
              once: true,
            },
          }
        )
      })
    })

    return () => mm.revert()
  }, [])

  const activeHeroView = HERO_VIEWS[heroViewIdx]

  return (
    <div className={styles.pageContainer}>

      {/* ── 1. LAYERED SEARCH CONSOLE OVER FILLED EMERALD TYPOGRAPHY HERO ── */}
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
              {/* Giant Typography Layered Behind the Foreground Search Console Deck */}
              <h1 className={styles.heroBackTitle}>
                <span className={styles.heroBackTop}>SEARCH ENGINE</span>
                <span ref={visWordRef} className={styles.heroBackBottom}>OPTIMIZATION</span>
              </h1>

              {/* Center Foreground Interactive Search Console Deck */}
              <div ref={consoleWrapRef} className={styles.heroDisplayWrap}>
                <div className={styles.heroCardDeck}>
                  <div className={styles.windowChrome}>
                    <div className={styles.chromeDots} aria-hidden="true">
                      <span className={styles.dotR} />
                      <span className={styles.dotY} />
                      <span className={styles.dotG} />
                    </div>

                    <div className={styles.chromeAddress}>
                      <span>{activeHeroView.url}</span>
                    </div>

                    <div className={styles.chromeToggleGroup} role="tablist" aria-label="Select SEO proof view">
                      {HERO_VIEWS.map((view, idx) => (
                        <button
                          key={view.id}
                          type="button"
                          role="tab"
                          aria-selected={heroViewIdx === idx}
                          onClick={() => setHeroViewIdx(idx)}
                          className={`${styles.chromeToggleBtn} ${heroViewIdx === idx ? styles.chromeToggleActive : ''}`}
                        >
                          {view.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={styles.heroMetricBanner}>
                    {activeHeroView.metrics.map((m) => (
                      <div key={m.lbl} className={styles.metricItem}>
                        <span className={styles.metricVal}>{m.val}</span>
                        <span className={styles.metricLbl}>{m.lbl}</span>
                      </div>
                    ))}
                  </div>

                  <div className={styles.heroVisualPreview}>
                    {activeHeroView.id === 'console' ? (
                      <div className={styles.widgetStage} key="view-console">
                        <div className={styles.serpQueryBar}>
                          <span className={styles.serpQueryLeft}>
                            <FaSearch size={10} className={styles.serpQueryIcon} aria-hidden="true" />
                            <span>property management near me</span>
                          </span>
                          <span className={styles.serpRankBadge}>+184% Growth</span>
                        </div>

                        <div className={styles.chartCanvasWrap}>
                          <svg viewBox="0 0 360 118" className={styles.growthSvg} aria-hidden="true">
                            <defs>
                              <linearGradient id={chartGradId} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
                                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                              </linearGradient>
                            </defs>

                            <line x1="0" y1="28" x2="360" y2="28" className={styles.chartGridLine} />
                            <line x1="0" y1="62" x2="360" y2="62" className={styles.chartGridLine} />
                            <line x1="0" y1="96" x2="360" y2="96" className={styles.chartGridLine} />

                            <path
                              d="M 8 98 C 56 96, 94 84, 142 74 C 192 64, 234 42, 286 28 C 316 20, 338 14, 352 10 L 352 114 L 8 114 Z"
                              fill={`url(#${chartGradId})`}
                              className={styles.chartAreaFade}
                            />
                            <path
                              d="M 8 98 C 56 96, 94 84, 142 74 C 192 64, 234 42, 286 28 C 316 20, 338 14, 352 10"
                              fill="none"
                              stroke="#10b981"
                              strokeWidth="2.6"
                              strokeLinecap="round"
                              className={styles.chartStrokeAnim}
                            />
                            <circle cx="352" cy="10" r="6" className={styles.chartEndHalo} />
                            <circle cx="352" cy="10" r="3.5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
                          </svg>

                          <div className={styles.chartMonthAxis} aria-hidden="true">
                            <span>Month 1</span>
                            <span>Month 2</span>
                            <span>Month 3</span>
                            <span>Indexed #1</span>
                          </div>
                        </div>

                        <div className={styles.organicResultChip}>
                          <span className={styles.organicDomain}>kinpropertymanagement.com</span>
                          <span className={styles.organicPos}>Pos 1.2 · Schema Active</span>
                        </div>
                      </div>
                    ) : (
                      <div className={styles.widgetStage} key="view-local">
                        <div className={styles.serpQueryBar}>
                          <span className={styles.serpQueryLeft}>
                            <FaMapMarkerAlt size={10} className={styles.serpQueryIcon} aria-hidden="true" />
                            <span>Google Business Profile · Pune</span>
                          </span>
                          <span className={styles.serpRankBadge}>Verified #1</span>
                        </div>

                        <div className={styles.gbpCardRow}>
                          <div className={styles.gbpCardMain}>
                            <div className={styles.gbpTitleLine}>
                              <strong>KIN Property Management</strong>
                              <span className={styles.gbpPackPill}>#1 Pack</span>
                            </div>
                            <div className={styles.gbpRatingRow}>
                              <span className={styles.gbpRatingNum}>4.9</span>
                              <span className={styles.gbpStars} aria-hidden="true">
                                <FaStar size={9} /><FaStar size={9} /><FaStar size={9} /><FaStar size={9} /><FaStar size={9} />
                              </span>
                              <span className={styles.gbpReviewCount}>(320) · Open</span>
                            </div>
                            <div className={styles.gbpActionRow}>
                              <span><FaPhoneAlt size={8} aria-hidden="true" /> Call</span>
                              <span><FaDirections size={9} aria-hidden="true" /> Directions</span>
                              <span><FaGlobe size={8} aria-hidden="true" /> Website</span>
                            </div>
                          </div>

                          <div className={styles.gbpMiniMap} aria-hidden="true">
                            <svg viewBox="0 0 180 150" preserveAspectRatio="xMidYMid slice" className={styles.gmapSvg}>
                              {/* City blocks & base */}
                              <rect width="180" height="150" className={styles.gmapLand} />
                              {/* Park green blocks */}
                              <rect x="10" y="14" width="44" height="32" rx="4" className={styles.gmapPark} />
                              <rect x="118" y="96" width="52" height="38" rx="4" className={styles.gmapPark} />
                              {/* Mula River bend */}
                              <path
                                d="M 122 -6 C 130 22, 146 38, 186 44 L 186 -6 Z"
                                className={styles.gmapWater}
                              />
                              {/* Minor residential streets */}
                              <path
                                d="M -8 56 L 188 32 M -8 98 L 188 76 M 48 -8 L 34 158 M 102 -8 L 116 158 M 148 44 L 140 158"
                                fill="none"
                                strokeWidth="4.5"
                                className={styles.gmapStreet}
                              />
                              {/* Main Arterial Road (Baner Hwy) */}
                              <path
                                d="M -10 132 C 42 110, 96 68, 188 18"
                                fill="none"
                                strokeWidth="9"
                                strokeLinecap="round"
                                className={styles.gmapHighwayEdge}
                              />
                              <path
                                d="M -10 132 C 42 110, 96 68, 188 18"
                                fill="none"
                                strokeWidth="6.5"
                                strokeLinecap="round"
                                className={styles.gmapHighway}
                              />
                              {/* Street Labels */}
                              <text x="20" y="90" transform="rotate(-8 20 90)" className={styles.gmapLabel}>
                                Baner Rd
                              </text>
                              <text x="114" y="64" className={styles.gmapLabel}>
                                Balewadi
                              </text>
                              {/* Authentic Google Maps Teardrop Marker */}
                              <ellipse cx="92" cy="84" rx="11" ry="4" className={styles.gmapPinShadow} />
                              <path
                                d="M 92 42 C 81.5 42 73 50.5 73 61 C 73 74.5 92 84 92 84 C 92 84 111 74.5 111 61 C 111 50.5 102.5 42 92 42 Z"
                                fill="#ea4335"
                                stroke="#ffffff"
                                strokeWidth="1.6"
                              />
                              <circle cx="92" cy="60.5" r="5.5" fill="#991b1b" />
                            </svg>

                            <span className={styles.gmapPinTag}>KIN Property</span>

                            <div className={styles.gmapZoomControls}>
                              <span>+</span>
                              <i />
                              <span>−</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div className={styles.screenGlare} aria-hidden="true" />
                  </div>
                </div>
                <div className={styles.deckFloorShadow} aria-hidden="true" />
              </div>

              {/* Left Track: Service Kicker & Bold Heading */}
              <div className={styles.heroBottomLeft}>
                <span className={styles.heroBottomCodeRow}>
                  <FaSearch className={styles.heroCodeBadgeIcon} aria-hidden="true" />
                  <span className={styles.heroBottomLabel}>SEO · Blogging · GBP</span>
                </span>
                <h2 className={styles.heroLeadTitle}>
                  Found first when<br />buyers search.
                </h2>
              </div>

              {/* Right Track: Compact Editorial Description */}
              <div className={styles.heroBottomRight}>
                <p className={styles.heroSub}>
                  On-page technical SEO, targeted articles, and verified Google Business Profile visibility built to rank.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. ARCHITECTURAL VERTICAL TIMELINE & RADAR AUDIT ── */}
      <section className={styles.problemsSection} aria-labelledby="seo-audit-heading">
        <div className="container">
          <div className={styles.auditSplitGrid}>
            {/* Left Sticky Radar Diagnostic Summary */}
            <div className={styles.auditStickyCol}>
              <EyebrowPill
                variant="emerald"
                dot={false}
                pulse={false}
                text="STRATEGIC ASSESSMENT"
              />
              <h2 id="seo-audit-heading" className={styles.auditHeading}>
                Being Online ≠ Being Found.
              </h2>
              <p className={styles.auditIntro}>
                Three core gaps quietly cost you high-intent Google buyers.
              </p>

              {!isMobileSplit && (
                <div className={styles.radarCard}>
                  <div className={styles.radarHeader}>
                    <span className={styles.radarTitle}>AUDIT RADAR</span>
                    <span className={styles.radarCounter}>
                      0{activeAuditIdx + 1} / 0{AUDIT_PILLARS.length}
                    </span>
                  </div>

                  {/* Pure Vector Radar Dial + GPU Sweep */}
                  <div className={styles.radarDialRow}>
                    <div className={styles.radarDial}>
                      <div className={styles.radarSweep} />
                      <svg className={styles.radarSvg} viewBox="0 0 140 140">
                        <circle cx="70" cy="70" r="62" className={styles.radarRingOuter} />
                        <circle cx="70" cy="70" r="42" className={styles.radarRingMid} />
                        <circle cx="70" cy="70" r="22" className={styles.radarRingInner} />
                        <line x1="70" y1="6" x2="70" y2="134" className={styles.radarAxis} />
                        <line x1="6" y1="70" x2="134" y2="70" className={styles.radarAxis} />
                        <circle cx="70" cy="70" r="4.5" className={styles.radarCenterDot} />
                      </svg>
                      {AUDIT_PILLARS.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => scrollToAuditCard(idx)}
                          style={{ top: item.radarPos.top, left: item.radarPos.left }}
                          className={`${styles.radarBlip} ${activeAuditIdx === idx ? styles.radarBlipActive : ''}`}
                          aria-label={`Jump to ${item.title}`}
                          title={item.signalTitle}
                        >
                          <span className={styles.radarBlipCore} />
                        </button>
                      ))}
                    </div>

                    {/* Interactive Signal Matrix */}
                    <div className={styles.radarSignalList} role="tablist" aria-label="Audit bottleneck signals">
                      {AUDIT_PILLARS.map((item, idx) => {
                        const isActive = activeAuditIdx === idx
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => scrollToAuditCard(idx)}
                            className={`${styles.radarSignalBtn} ${isActive ? styles.radarSignalBtnActive : ''}`}
                          >
                            <span className={styles.radarSignalIndex}>{item.num}</span>
                            <span className={styles.radarSignalName}>{item.signalTitle}</span>
                            <span
                              className={`${styles.radarSignalDot} ${isActive ? styles.radarSignalDotActive : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Architectural Vertical Timeline */}
            <div ref={auditTimelineRef} className={styles.auditTimelineCol}>
              <div className={styles.auditSpineTrack} aria-hidden="true">
                <div ref={auditSpineFillRef} className={styles.auditSpineFill} />
              </div>

              {AUDIT_PILLARS.map((item, idx) => {
                const Icon = item.icon
                const isActive = activeAuditIdx === idx
                const isPassed = idx <= activeAuditIdx
                return (
                  // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- card keeps article semantics; click and Enter/Space both activate it
                  <article
                    key={item.id}
                    ref={(el) => {
                      auditCardRefs.current[idx] = el
                    }}
                    data-audit-idx={idx}
                    onClick={() => setActiveAuditIdx(idx)}
                    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- card keeps article semantics and is keyboard-activatable
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveAuditIdx(idx) } }}
                    className={`${styles.auditItem} ${isActive ? styles.auditItemActive : ''} ${isPassed ? styles.auditItemPassed : ''}`}
                  >
                    <div className={styles.auditNode} aria-hidden="true">
                      <span>{item.num}</span>
                    </div>

                    <div className={styles.auditCard}>
                      <div className={styles.auditCardTop}>
                        <div className={styles.auditCardIdentity}>
                          <div className={styles.auditIconWrap}>
                            <Icon size={16} />
                          </div>
                          <span className={styles.auditTag}>{item.tag}</span>
                        </div>
                        <span className={styles.auditStatusPill}>{item.statusTag}</span>
                      </div>

                      <h3 className={styles.auditCardTitle}>{item.title}</h3>
                      <p className={styles.auditCardDesc}>{item.desc}</p>

                      <div className={styles.auditFixRow}>
                        <FaCheckCircle size={13} className={styles.auditFixIcon} aria-hidden="true" />
                        <span>{item.fix}</span>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. THREE CONNECTED CAPABILITIES — MINIMAL SEQUENTIAL RECTANGLE ── */}
      <section className={styles.capabilitiesSection} aria-labelledby="seo-capabilities-heading">
        <div className="container">
          <div className={styles.sectionHeader}>
            <EyebrowPill variant="emerald" dot={false} pulse={false} text="FULL-STACK EXECUTION" />
            <h2 id="seo-capabilities-heading">Three Connected Capabilities</h2>
            <p>
              Technical structure, helpful content, and local Maps unified in one workflow.
            </p>
          </div>

          <div className={styles.capStackList}>
            {CAPABILITY_ROWS.map((row, idx) => {
              const Icon = row.icon
              return (
                <article
                  key={row.id}
                  ref={(el) => {
                    capRowRefs.current[idx] = el
                  }}
                  className={styles.capRectCard}
                >
                  <div className={styles.capRectLeft}>
                    <div className={styles.capRectBadgeGroup}>
                      <span className={styles.capRectNum}>{row.num}</span>
                      <span className={styles.capRectIconPod}>
                        <Icon size={15} />
                      </span>
                    </div>
                    <div className={styles.capRectTitleWrap}>
                      <span className={styles.capRectKicker}>{row.tag}</span>
                      <h3>{row.title}</h3>
                    </div>
                  </div>

                  <p className={styles.capRectDesc}>{row.desc}</p>

                  <ul className={styles.capRectPills}>
                    {row.items.map((item) => (
                      <li key={item}>
                        <FaCheck size={10} className={styles.capRectCheckIcon} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── 4. FREQUENTLY ASKED QUESTIONS (INTERACTIVE SPOTLIGHT) ── */}
      <InteractiveFaq
        items={FAQ_ITEMS}
        pillVariant="emerald"
        subtitle="Quick, straight answers regarding deliverables, eligibility, timelines, and reporting."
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
                  <span className={styles.qBold}>&ldquo;Great search growth is</span>
                  <span className={styles.qThin}>built on</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qThin}>clarity</span>
                  <span className={styles.qBold}>because</span>
                  <span className={styles.qThin}>useful answers</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qThin}>earn real</span>
                  <span className={styles.qBold}>high-intent traffic</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qBold}>every single month.&rdquo;</span>
                </span>
              </blockquote>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── 7. FINAL CONVERSION CTA (EMERALD BORDERBEAM) ── */}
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
              <EyebrowPill variant="emerald" dot={false} pulse={false} text="GET STARTED" />
              <h2>Let&rsquo;s Make Your Business Easier to Find.</h2>
              <p>
                Tell us about your website and search goals — we&rsquo;ll outline a practical technical &amp; content scope with zero vanity promises.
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
                  <span>Discuss SEO Requirements</span>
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
                <span>Transparent reporting</span>
                <i aria-hidden="true" />
                <span>Human-written content</span>
                <i aria-hidden="true" />
                <span>Clear monthly deliverables</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  )
}
