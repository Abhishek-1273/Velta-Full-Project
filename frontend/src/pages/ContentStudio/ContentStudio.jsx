import { useState, useEffect, useRef, useId } from 'react'
import { Link } from 'react-router-dom'
import { m as motion, AnimatePresence, useInView, useReducedMotion, LazyMotion, domMax } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLenisGsap } from '../../hooks/useLenisGsap.js'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import { useServiceHeroScroll } from '../../hooks/useServiceHeroScroll.js'
import { FaWhatsapp, FaArrowRight, FaPlay, FaFilm, FaCheck } from 'react-icons/fa'
import EyebrowPill from '../../components/ui/EyebrowPill/EyebrowPill.jsx'
import InteractiveFaq from '../../components/ui/InteractiveFaq/InteractiveFaq.jsx'
import Folder from '../../components/ui/Folder/Folder.jsx'
import { StatVisual, AnimatedStatNumber } from './components/StatVisuals.jsx'
import { ScrollBentoCard } from './components/ServiceBento.jsx'
import { ProcessStagePreview } from './components/ProcessStagePreview.jsx'
import { WHATSAPP_STARTER_URL, WHATSAPP_MULTI_URL, HERO_REELS, PROOF_METRICS, PLATFORMS_LIST, SERVICES_LIST, STARTER_CHECKLIST, PROCESS_STEPS, FAQ_ITEMS } from './contentStudioData.js'
import styles from './ContentStudio.module.css'

gsap.registerPlugin(ScrollTrigger)

function ContentStudioInner() {
  const [activeStepIdx, setActiveStepIdx] = useState(0)
  const [hoveredService, setHoveredService] = useState(null)
  const isMobileSplit = useMediaQuery('(max-width: 960px)')
  const reduceMotion = useReducedMotion()

  const heroSectionRef = useRef(null)
  const studioWordRef = useRef(null)
  const deckWrapRef = useRef(null)
  const statsGridRef = useRef(null)
  const processTrackRef = useRef(null)
  const processStickyRef = useRef(null)
  const manualScrollYRef = useRef(null)
  const statsInView = useInView(statsGridRef, { once: true, amount: 0.35 })
  const dotPatternId = useId()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // Lenis inertia scroll synced with GSAP ScrollTrigger
  useLenisGsap({ duration: 1.05, wheelMultiplier: 1.0, touchMultiplier: 1.15 })

  // Pinned Hero Choreography across desktop & mobile
  useServiceHeroScroll(heroSectionRef, studioWordRef, deckWrapRef)

  // Sticky Scroll-Driven 4-Step Process Sync (pauses cleanly on cards below heading)
  useEffect(() => {
    const trackEl = processTrackRef.current
    if (!trackEl) return undefined

    const mm = gsap.matchMedia()

    const syncFromProgress = (progress) => {
      if (manualScrollYRef.current !== null) {
        if (Math.abs(window.scrollY - manualScrollYRef.current) < 22) return
        manualScrollYRef.current = null
      }
      const nextIdx = Math.min(
        PROCESS_STEPS.length - 1,
        Math.max(0, Math.floor(progress * PROCESS_STEPS.length))
      )
      setActiveStepIdx(nextIdx)
    }

    mm.add('(min-width: 961px) and (prefers-reduced-motion: no-preference)', () => {
      ScrollTrigger.create({
        trigger: trackEl,
        start: 'top 96px',
        end: () => {
          const stickyHeight = processStickyRef.current?.offsetHeight || 460
          return `bottom ${stickyHeight + 96}px`
        },
        invalidateOnRefresh: true,
        onUpdate: (self) => syncFromProgress(self.progress),
        onLeaveBack: () => {
          if (manualScrollYRef.current === null) setActiveStepIdx(0)
        },
        onLeave: () => {
          if (manualScrollYRef.current === null) setActiveStepIdx(PROCESS_STEPS.length - 1)
        },
      })
    })

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh()
    }, 120)

    return () => {
      window.clearTimeout(refreshId)
      mm.revert()
    }
  }, [])

  return (
    <div className={styles.pageContainer}>

      {/* ── 1. AMBER GOLD TYPOGRAPHY HERO + CLEAN STUDIO SHOWCASE FRAME ── */}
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
              <h1 className={styles.heroBackTitle}>
                <span className={styles.heroBackTop}>CONTENT</span>
                <span ref={studioWordRef} className={styles.heroBackBottom}>MARKETING</span>
              </h1>

              {/* Center Hero Artwork in Razor-Thin Control Surface Slate Frame */}
              <div ref={deckWrapRef} className={styles.heroDisplayWrap}>
                <div className={styles.controlSurface}>
                  <div className={styles.displayScreen}>
                    <img
                      src="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497780/content-desk-setup_blsibp.webp"
                      alt="VeltaZ Content Marketing studio workspace for Reels editing and social media branding"
                      width={1672}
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

              <div className={styles.heroBottomLeft}>
                <div className={styles.heroBottomCodeRow}>
                  <FaFilm className={styles.heroCodeBadgeIcon} aria-hidden="true" />
                  <span className={styles.heroBottomLabel}>REELS · SHORTS · BRAND</span>
                </div>
                <p className={styles.heroLeadTitle}>
                  Built for reach. Edited to convert.
                </p>
              </div>

              <div className={styles.heroBottomRight}>
                <p className={styles.heroSub}>
                  High-retention Reels editing, viral hooks, and consistent social branding across Instagram, Facebook &amp; LinkedIn.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. PROVEN TRACK RECORD (KIN PROPERTY CASE STUDY + IG S25 ULTRA & FB PC SUITE) ── */}
      <section className={styles.proofSection} id="work">
        <div className="container">
          <div className={styles.sectionHeader}>
            <EyebrowPill variant="amber" dot={false} pulse={false} text="PROVEN TRACK RECORD" />
            <h2>Verified Organic Growth</h2>
            <p>
              Verified Meta Business Suite insights from our KIN Property campaign — driving non-follower Reels reach and daily WhatsApp enquiries.
            </p>
          </div>

          {/* Minimal Spotlight Telemetry Stats + Inline Micro-Graphs */}
          <motion.div
            ref={statsGridRef}
            data-in-view={statsInView ? 'true' : undefined}
            className={styles.proofStatsBar}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            {PROOF_METRICS.map((m, idx) => (
              <div
                key={m.lbl}
                className={styles.proofStatItem}
                style={{ '--i': idx }}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
                  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
                }}
              >
                <span className={styles.proofStatLbl}>{m.lbl}</span>

                <AnimatedStatNumber
                  target={m.target}
                  format={m.format}
                  finalLabel={m.finalLabel}
                  run={statsInView}
                  delayMs={idx * 90}
                />

                <div className={styles.statCaptionSwap}>
                  <span className={styles.statDetail}>{m.detail}</span>
                  <span className={styles.statContext}>{m.context}</span>
                </div>

                <div className={styles.statVisualSlot} aria-hidden="true">
                  <StatVisual visual={m.visual} />
                </div>
              </div>
            ))}
          </motion.div>

          {/* Sub-section 2A: Interactive Viral Reels Folder */}
          <div className={styles.platformSubHead}>
            <span className={styles.platformIconBadge}>
              <FaPlay size={11} />
            </span>
            <h3>Featured Viral Reels · Watch on Instagram</h3>
          </div>

          <div className={styles.viralFolderStage}>
            <Folder
              label="Viral Reels"
              subLabel="3 Hit Edits · 390K+ Views"
              tabPosition="right"
              openOn="scroll"
              peek
              items={HERO_REELS.map((r) => ({
                title: r.label,
                views: r.views,
                image: r.img,
                reelUrl: r.reelUrl,
              }))}
              onItemClick={(item) => {
                if (item.reelUrl) {
                  window.open(item.reelUrl, '_blank', 'noopener,noreferrer')
                }
              }}
            />
          </div>
        </div>
      </section>

      {/* ── 3. WHAT WE DO (PURE 4 CONTENT CREATION SERVICES) ── */}
      <section className={styles.servicesSection} id="services">
        <div className="container">
          <div className={styles.sectionHeader}>
            <EyebrowPill variant="amber" dot={false} pulse={false} text="WHAT WE DO" />
            <h2>Full-Stack Content Creation</h2>
            <p>Short-form edits, viral hooks, and conversion branding.</p>
          </div>

          {/* 4 Scroll-Driven Left/Right Asymmetric Bento Services */}
          <div className={styles.servicesGrid}>
            {SERVICES_LIST.map((srv, idx) => (
              <ScrollBentoCard
                key={srv.num}
                srv={srv}
                idx={idx}
                isCardHovered={hoveredService === srv.num}
                setHoveredService={setHoveredService}
                reduceMotion={reduceMotion}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. SIMPLE, TRANSPARENT PROCESS (STICKY SCROLL-DRIVEN 4-STEP FLOW) ── */}
      <section className={styles.processSection} id="how-it-works">
        <div className="container">
          <div className={styles.sectionHeader}>
            <EyebrowPill variant="amber" dot={false} pulse={false} text="HOW IT WORKS" />
            <h2>Simple, Transparent Process</h2>
            <p>Raw phone clips to viral-ready Reels in 4 clear steps.</p>
          </div>
        </div>

        <div ref={processTrackRef} className={styles.processScrollTrack}>
          <div ref={processStickyRef} className={styles.processStickyViewport}>
            <div className="container">
              <div className={styles.studioSplit}>
                {/* Left Visual (Desktop): Animated Dynamic Step Stage + Sliding Pill Stepper */}
                {!isMobileSplit && (
                  <div
                    className={styles.studioVisualCard}
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect()
                      e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
                      e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
                    }}
                  >
                    <div className={styles.studioCardGlow} aria-hidden="true" />

                    <div className={styles.studioVisualHead}>
                      <span className={styles.studioHeadLabel}>
                        STEP {PROCESS_STEPS[activeStepIdx].num} / 04
                      </span>
                      <span className={styles.studioHeadMetric}>
                        <i aria-hidden="true" />
                        <span>{PROCESS_STEPS[activeStepIdx].stageBadge}</span>
                      </span>
                    </div>

                    {/* Animated Progress Track */}
                    <div className={styles.studioProgressTrack} aria-hidden="true">
                      <motion.div
                        className={styles.studioProgressFill}
                        animate={{ width: `${((activeStepIdx + 1) / PROCESS_STEPS.length) * 100}%` }}
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 260, damping: 26 }
                        }
                      />
                    </div>

                    {/* Dynamic Animated Step Showcase */}
                    <div className={styles.studioStageFrame}>
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeStepIdx}
                          initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.985 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={reduceMotion ? undefined : { opacity: 0, y: -10, scale: 0.985 }}
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 320, damping: 26 }
                          }
                        >
                          <ProcessStagePreview
                            stepIdx={activeStepIdx}
                            reduceMotion={reduceMotion}
                          />
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* Sliding Pill Switcher */}
                    <div className={styles.studioPillTabs} role="tablist" aria-label="Production workflow steps">
                      {PROCESS_STEPS.map((stage, idx) => {
                        const isActive = activeStepIdx === idx
                        return (
                          <button
                            key={stage.num}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => {
                              manualScrollYRef.current = window.scrollY
                              setActiveStepIdx(idx)
                            }}
                            className={`${styles.studioPillTab} ${isActive ? styles.studioPillTabActive : ''}`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="processPillHighlight"
                                className={styles.studioPillBg}
                                transition={
                                  reduceMotion
                                    ? { duration: 0 }
                                    : { type: 'spring', stiffness: 360, damping: 28 }
                                }
                              />
                            )}
                            <span className={styles.studioPillInner}>
                              <strong>{stage.num}</strong>
                              <span>{stage.stageValue}</span>
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Right Stack: 4 Interactive Workflow Steps (Mobile opens inline preview per active step) */}
                <div className={styles.studioStepsCol}>
                  {PROCESS_STEPS.map((step, idx) => {
                    const isActive = activeStepIdx === idx
                    return (
                      <div
                        key={step.num}
                        className={`${styles.studioStepItem} ${isActive ? styles.studioStepItemActive : ''}`}
                      >
                        <button
                          type="button"
                          aria-expanded={isMobileSplit ? isActive : undefined}
                          onClick={() => {
                            manualScrollYRef.current = window.scrollY
                            setActiveStepIdx(idx)
                          }}
                          className={styles.studioStepTrigger}
                        >
                          <span className={styles.studioStepNum}>{step.num}</span>
                          <span className={styles.studioStepCopy}>
                            <strong>{step.title}</strong>
                            <span>{step.desc}</span>
                          </span>
                        </button>

                        {isMobileSplit && isActive && (
                          <div className={styles.mobileInlineStage}>
                            <div className={styles.studioVisualHead}>
                              <span className={styles.studioHeadLabel}>
                                STEP {step.num} / 04
                              </span>
                              <span className={styles.studioHeadMetric}>
                                <i aria-hidden="true" />
                                <span>{step.stageBadge}</span>
                              </span>
                            </div>
                            <div className={styles.studioProgressTrack} aria-hidden="true">
                              <div
                                className={styles.studioProgressFill}
                                style={{ width: `${((idx + 1) / PROCESS_STEPS.length) * 100}%` }}
                              />
                            </div>
                            <ProcessStagePreview stepIdx={idx} reduceMotion={reduceMotion} />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. STARTER TRIAL OFFER + MULTI-PLATFORM PACKAGE ── */}
      <section className={styles.offerSection} id="starter-offer">
        <div className="container">
          <motion.div
            className={styles.offerCard}
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 260, damping: 24 }
            }
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
              e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
            }}
          >
            <div className={styles.offerCardGlow} aria-hidden="true" />
            <div className={styles.offerTopRow}>
              <div>
                <EyebrowPill variant="amber" dot={false} pulse={false} text="STARTER TRIAL" />
                <h2>Reel Starter Pack</h2>
              </div>
              <span className={styles.offerAvailabilityPill}>
                <i aria-hidden="true" />
                <span>3–5 Day Delivery · No Lock-In</span>
              </span>
            </div>

            <div className={styles.offerMainGrid}>
              <div className={styles.offerLeftCol}>
                <div className={styles.offerBadgeRow}>
                  <span className={styles.offerBigLabel}>3 Custom Reels</span>
                  <span className={styles.offerPeriodTag}>One-Time Pack · Fixed Trial Scope</span>
                </div>
                <p>
                  Test our hooks, subtitle pacing, and visual craft on your raw clips before any monthly plan.
                </p>
                <a
                  href={WHATSAPP_STARTER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-lg"
                >
                  <FaWhatsapp size={18} />
                  <span>Start Trial on WhatsApp</span>
                  <FaArrowRight size={12} />
                </a>
              </div>

              <div className={styles.offerRightCol}>
                <ul className={styles.offerChecklist}>
                  {STARTER_CHECKLIST.map((item) => (
                    <li key={item.strong}>
                      <span className={styles.checkIcon}>
                        <FaCheck size={9} />
                      </span>
                      <span>
                        <strong>{item.strong}</strong>
                        <span className={styles.checkRest}>{item.rest}</span>
                      </span>
                    </li>
                  ))}
                </ul>

                <p className={styles.offerScopeFoot}>
                  Raw clips provided by you &middot; On-site shooting &amp; paid ads scoped separately.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Multi-Platform Monthly Strip */}
          <div className={styles.platformStrip}>
            <div className={styles.platformStripHead}>
              <div className={styles.platformStripText}>
                <span className={styles.platformMiniKicker}>MONTHLY EXECUTION</span>
                <h3>One Package. All Your Business Profiles.</h3>
                <p>Unified brand voice &amp; tailored edits across your core social channels.</p>
              </div>

              <a
                href={WHATSAPP_MULTI_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                <span>Discuss Monthly Plan</span>
                <FaArrowRight size={11} />
              </a>
            </div>

            <div className={styles.platformChips}>
              {PLATFORMS_LIST.map((pf) => {
                const Icon = pf.icon
                return (
                  <div key={pf.name} className={styles.platformChip}>
                    <span className={styles.platformChipIcon}>
                      <Icon size={14} />
                    </span>
                    <div className={styles.platformChipMeta}>
                      <span className={styles.platformChipName}>{pf.name}</span>
                      <span className={styles.platformChipNote}>{pf.note}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. FREQUENTLY ASKED QUESTIONS (AMBER GOLD INTERACTIVE SPOTLIGHT) ── */}
      <InteractiveFaq
        items={FAQ_ITEMS}
        pillVariant="amber"
        subtitle="Direct answers on Starter Trial delivery, phone clip workflows, revisions, and profile packages."
      />

      {/* ── 7. ARCHITECTURAL PHILOSOPHY QUOTE (4 TIGHT LINES) ── */}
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
                  <span className={styles.qBold}>&ldquo;Every Reel should</span>
                  <span className={styles.qThin}>spark</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qThin}>trust fast</span>
                  <span className={styles.qBold}>because</span>
                  <span className={styles.qThin}>sharp</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qThin}>stories</span>
                  <span className={styles.qBold}>turn viewers into</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qBold}>daily enquiries.&rdquo;</span>
                </span>
              </blockquote>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── 8. FINAL CONVERSION CTA (AMBER GOLD BORDERBEAM) ── */}
      <section className={styles.finalCtaSection}>
        <div className="container">
          <motion.div
            className={styles.finalCtaCard}
            initial={reduceMotion ? false : { opacity: 0, y: 22, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 26 }}
          >
            <div className={styles.borderBeamWrap} aria-hidden="true">
              <div className={styles.borderBeamLine} />
            </div>
            <div className={styles.finalCtaGlow} aria-hidden="true" />

            <div className={styles.finalCtaInner}>
              <EyebrowPill variant="amber" dot={false} pulse={false} text="READY TO GROW?" />
              <h2>Ready to Turn Viewers into Paying Enquiries?</h2>
              <p>
                Start with our 3-Reel Starter Pack — sharp hooks, kinetic captions, and zero long-term contracts before scaling monthly.
              </p>

              <div className={styles.finalBtnRow}>
                <motion.a
                  href={WHATSAPP_STARTER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-lg"
                  whileHover={reduceMotion ? undefined : { y: -2, scale: 1.02 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                >
                  <FaWhatsapp size={19} aria-hidden="true" />
                  <span>Start Trial on WhatsApp</span>
                </motion.a>
                <motion.div
                  whileHover={reduceMotion ? undefined : { y: -2, scale: 1.02 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                >
                  <Link to="/contact" className="btn btn-outline btn-lg">
                    <span>Discuss Monthly Plan</span>
                    <FaArrowRight size={13} aria-hidden="true" />
                  </Link>
                </motion.div>
              </div>

              <div className={styles.finalMetaLine}>
                <span>3–5 day turnaround</span>
                <i aria-hidden="true" />
                <span>1 revision per reel</span>
                <i aria-hidden="true" />
                <span>Zero lock-in contracts</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  )
}

// Layout animations (layoutId tab pills) need the full feature set; every other page uses the lighter root bundle.
export default function ContentStudio() {
  return (
    <LazyMotion features={domMax}>
      <ContentStudioInner />
    </LazyMotion>
  )
}
