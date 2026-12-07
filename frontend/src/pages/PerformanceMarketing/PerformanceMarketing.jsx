import { useState, useEffect, useRef, useId } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLenisGsap } from '../../hooks/useLenisGsap.js'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import { useServiceHeroScroll } from '../../hooks/useServiceHeroScroll.js'
import {
  FaWhatsapp,
  FaArrowRight,
  FaBolt,
} from 'react-icons/fa'
import EyebrowPill from '../../components/ui/EyebrowPill/EyebrowPill.jsx'
import InteractiveFaq from '../../components/ui/InteractiveFaq/InteractiveFaq.jsx'
import styles from './PerformanceMarketing.module.css'

gsap.registerPlugin(ScrollTrigger)

const WHATSAPP_NUMBER = '919960240648'
const WHATSAPP_MSG = encodeURIComponent(
  "Hi VeltaZ, I'm interested in Performance Marketing services. I'd like to discuss ad campaigns across Meta, Google, LinkedIn & AI channels."
)
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`

const MetaBrandIcon = ({ size = 40 }) => {
  const gradId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="4" y1="30" x2="44" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0064E0" />
          <stop offset="50%" stopColor="#0081FB" />
          <stop offset="100%" stopColor="#00A6FF" />
        </linearGradient>
      </defs>
      <path
        d="M35.2 13.5c-4.2 0-7.5 3.1-11.2 8.2-3.7-5.1-7-8.2-11.2-8.2C7.4 13.5 3.5 18.2 3.5 24.4c0 6.1 3.7 10.1 8.8 10.1 3.9 0 6.9-2.2 10.1-7.1l1.6-2.5 1.6 2.5c3.2 4.9 6.2 7.1 10.1 7.1 5.1 0 8.8-4 8.8-10.1 0-6.2-3.9-10.9-9.3-10.9zm-23 16.5c-2.5 0-4.2-2.2-4.2-5.6 0-3.5 1.9-6 4.7-6 2.6 0 4.9 2.3 8.1 6.9-3.1 4-5.6 4.7-8.6 4.7zm23.6 0c-3 0-5.5-.7-8.6-4.7 3.2-4.6 5.5-6.9 8.1-6.9 2.8 0 4.7 2.5 4.7 6 0 3.4-1.7 5.6-4.2 5.6z"
        fill={`url(#${gradId})`}
      />
    </svg>
  )
}

const InstagramBrandIcon = ({ size = 40 }) => {
  const gradId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#FDF497" />
          <stop offset="10%" stopColor="#FDF497" />
          <stop offset="45%" stopColor="#FD5949" />
          <stop offset="68%" stopColor="#D6249F" />
          <stop offset="100%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect x="4" y="4" width="40" height="40" rx="11" fill={`url(#${gradId})`} />
      <rect x="12" y="12" width="24" height="24" rx="7" stroke="#FFFFFF" strokeWidth="2.8" />
      <circle cx="24" cy="24" r="5.5" stroke="#FFFFFF" strokeWidth="2.8" />
      <circle cx="31.5" cy="16.5" r="1.7" fill="#FFFFFF" />
    </svg>
  )
}

const GoogleBrandIcon = ({ size = 38 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
)

const ChatGptBrandIcon = ({ size = 40 }) => {
  const gradId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#19C37D" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="40" height="40" rx="11" fill={`url(#${gradId})`} />
      <svg x="11" y="11" width="26" height="26" viewBox="0 0 24 24" fill="#FFFFFF">
        <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 9.462a4.484 4.484 0 0 1 2.366-1.973v5.685a.763.763 0 0 0 .388.676l5.86 3.38-2.02 1.168a.088.088 0 0 1-.073.008l-4.846-2.8a4.496 4.496 0 0 1-1.675-6.144zm16.597 3.855l-5.833-3.387L15.119 8.76a.088.088 0 0 1 .073-.008l4.846 2.8a4.496 4.496 0 0 1 1.675 6.145 4.484 4.484 0 0 1-2.366 1.973v-5.685a.763.763 0 0 0-.388-.676zm2.01-4.552l-.142-.085-4.773-2.78a.776.776 0 0 0-.785 0L9.409 9.27V6.937a.08.08 0 0 1 .033-.062L14.28 4.05a4.5 4.5 0 0 1 6.667 4.715zM8.306 15.72l-2.02-1.168a.08.08 0 0 1-.038-.052V8.917a4.504 4.504 0 0 1 7.37-3.453l-.142.08-4.778 2.758a.795.795 0 0 0-.392.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.612-1.5z" />
      </svg>
    </svg>
  )
}

const LinkedInBrandIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <rect x="4" y="4" width="40" height="40" rx="11" fill="#0A66C2" />
    <circle cx="15.5" cy="15.5" r="2.6" fill="#FFFFFF" />
    <rect x="13" y="20.5" width="5" height="15" rx="1" fill="#FFFFFF" />
    <path
      d="M22.5 20.5h4.7v2.1h.1c.7-1.3 2.4-2.5 4.9-2.5 5.2 0 6.2 3.3 6.2 7.7v7.7h-5.1v-6.8c0-1.7 0-3.8-2.4-3.8s-2.8 1.8-2.8 3.7v6.9H22.5v-15z"
      fill="#FFFFFF"
    />
  </svg>
)

const AD_CHANNELS = [
  {
    id: 'meta',
    num: '01',
    shortLabel: 'Meta Ads',
    shortVerb: 'Lead Funnels',
    metric: '3.4x ROAS',
    cardSummary: 'FB & IG ads sending local buyers straight to your WhatsApp.',
    bestTag: 'Direct WhatsApp Leads',
    icon: MetaBrandIcon,
    brandColor: '#0081FB',
  },
  {
    id: 'insta',
    num: '02',
    shortLabel: 'Insta Boost',
    shortVerb: 'Reels & DM',
    metric: '-45% CPL',
    cardSummary: 'Boost Reels in nearby areas to turn viewers into daily DM enquiries.',
    bestTag: 'Local DMs & Profile Visits',
    icon: InstagramBrandIcon,
    brandColor: '#E1306C',
  },
  {
    id: 'google',
    num: '03',
    shortLabel: 'Google Ads',
    shortVerb: 'Search Intent',
    metric: '+68% Sales',
    cardSummary: 'Show up first on Google & Maps when buyers search your service.',
    bestTag: 'High-Intent Search Calls',
    icon: GoogleBrandIcon,
    brandColor: '#EA4335',
  },
  {
    id: 'chatgpt',
    num: '04',
    shortLabel: 'ChatGPT AI',
    shortVerb: 'AI Search',
    metric: 'Early Edge',
    cardSummary: 'Get recommended directly inside ChatGPT buyer searches.',
    bestTag: 'AI Answer Visibility',
    icon: ChatGptBrandIcon,
    brandColor: '#10A37F',
  },
  {
    id: 'linkedin',
    num: '05',
    shortLabel: 'LinkedIn Ads',
    shortVerb: 'B2B Reach',
    metric: '82% CXOs',
    cardSummary: 'Reach Founders, VPs, and Directors filtered by role & company.',
    bestTag: 'B2B Decision-Makers',
    icon: LinkedInBrandIcon,
    brandColor: '#0A66C2',
  },
]

const EXECUTION_STAGES = [
  {
    num: '01',
    funnelWidth: '100%',
    funnelLabel: 'Tracked Ad Spend',
    funnelValue: '100% Attribution',
    funnelBadge: 'Zero Blind Spend',
    title: 'Tracked Ad Spend',
    desc: 'Every ad rupee is measured with server-side tracking and zero bot click waste.',
  },
  {
    num: '02',
    funnelWidth: '85%',
    funnelLabel: 'Qualified Ad Clicks',
    funnelValue: '4.2% Avg CTR',
    funnelBadge: '5+ Hooks Weekly',
    title: 'Qualified Ad Clicks',
    desc: 'High-CTR ad hooks and visuals tested weekly to pull only high-intent buyers.',
  },
  {
    num: '03',
    funnelWidth: '71%',
    funnelLabel: 'WhatsApp Inquiries',
    funnelValue: '< 60s Ping',
    funnelBadge: 'Instant CRM Sync',
    title: 'WhatsApp Inquiries',
    desc: 'Every ad lead pings directly to your WhatsApp and sheet within 60 seconds.',
  },
  {
    num: '04',
    funnelWidth: '58%',
    funnelLabel: 'Booked Customers',
    funnelValue: '3.4x Avg ROAS',
    funnelBadge: '-42% Lower CPA',
    title: 'Booked Customers',
    desc: 'Losing ad sets pause fast while winning campaigns scale your closed sales.',
  },
]

const FAQ_ITEMS = [
  {
    num: '01',
    tag: 'AD BILLING',
    q: 'Do we pay ad platforms directly?',
    a: 'Yes. Ad spend is billed directly by Meta, Google, or LinkedIn on your own card or billing profile. You retain 100% ad account ownership, creative assets, and historical pixel conversion data.',
  },
  {
    num: '02',
    tag: 'MINIMUM SPEND',
    q: 'What ad budget should we start with?',
    a: 'We calibrate initial test budgets around single-channel validation—starting on Meta or Google Search—so ad algorithms exit the learning phase cleanly within 7–10 days without unnecessary burn.',
  },
  {
    num: '03',
    tag: 'LEAD SPEED',
    q: 'How fast do qualified inquiries arrive?',
    a: 'Once conversion tracking, Meta Pixel, and lead forms pass verification (48–72 hours), live campaigns usually start generating initial inquiries within 2–4 days while weeks 2–4 refine CPA.',
  },
  {
    num: '04',
    tag: 'CRM SYNC',
    q: 'Can leads route straight to WhatsApp?',
    a: 'Every Meta Instant Form, Google Search lead extension, and LinkedIn lead ad connects via instant webhooks directly to your WhatsApp alerts and live sales tracker within 60 seconds.',
  },
  {
    num: '05',
    tag: 'AI SEARCH',
    q: 'How do ChatGPT & AI ads work?',
    a: 'We align conversational prompt-intent messaging, structured brand citations, and high-converting landing flows so your business surfaces cleanly across Google AI Overviews, ChatGPT, and emerging AI discovery.',
  },
  {
    num: '06',
    tag: 'TRANSPARENCY',
    q: 'How is performance reported?',
    a: 'Zero vanity impression fluff—weekly scorecards break down exact ad spend, cost per qualified lead, sales team feedback on inquiry quality, paused losers, and net ROI across every campaign.',
  },
]

export default function PerformanceMarketing() {
  const [activeCardIdx, setActiveCardIdx] = useState(null)
  const [activeStageIdx, setActiveStageIdx] = useState(0)
  const isMobileSplit = useMediaQuery('(max-width: 960px)')
  const heroSectionRef = useRef(null)
  const funnelSectionRef = useRef(null)
  const funnelStickyRef = useRef(null)
  const manualScrollYRef = useRef(null)
  const marketingWordRef = useRef(null)
  const ctaWrapRef = useRef(null)
  const fanRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const dotPatternId = useId()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // Lenis inertia scroll synced with GSAP ScrollTrigger
  useLenisGsap({ duration: 1.05, wheelMultiplier: 1.0, touchMultiplier: 1.15 })

  // Pinned Hero Scroll Choreography across desktop & mobile
  useServiceHeroScroll(heroSectionRef, marketingWordRef, ctaWrapRef)

  // Sticky Scroll-Driven Conversion Funnel (pauses cleanly via CSS sticky while scrolling 01 -> 04)
  useEffect(() => {
    const funnelEl = funnelSectionRef.current
    if (!funnelEl) return undefined

    const mm = gsap.matchMedia()

    const syncStageFromProgress = (progress) => {
      if (manualScrollYRef.current !== null) {
        if (Math.abs(window.scrollY - manualScrollYRef.current) < 22) return
        manualScrollYRef.current = null
      }
      const nextIdx = Math.min(
        EXECUTION_STAGES.length - 1,
        Math.max(0, Math.floor(progress * EXECUTION_STAGES.length))
      )
      setActiveStageIdx(nextIdx)
    }

    mm.add('(min-width: 961px) and (prefers-reduced-motion: no-preference)', () => {
      ScrollTrigger.create({
        trigger: funnelEl,
        start: 'top 96px',
        end: () => {
          const stickyHeight = funnelStickyRef.current?.offsetHeight || 460
          return `bottom ${stickyHeight + 96}px`
        },
        invalidateOnRefresh: true,
        onUpdate: (self) => syncStageFromProgress(self.progress),
        onLeaveBack: () => {
          if (manualScrollYRef.current === null) setActiveStageIdx(0)
        },
        onLeave: () => {
          if (manualScrollYRef.current === null) setActiveStageIdx(EXECUTION_STAGES.length - 1)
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

  // Collapse clicked network card back into the fan on outside click
  useEffect(() => {
    if (activeCardIdx === null) return undefined

    const handleOutside = (event) => {
      if (
        event.target instanceof Element &&
        fanRef.current?.contains(event.target.closest('[data-slot="integration-card"]'))
      ) {
        return
      }
      setActiveCardIdx(null)
    }

    document.addEventListener('pointerdown', handleOutside)
    return () => document.removeEventListener('pointerdown', handleOutside)
  }, [activeCardIdx])

  return (
    <div className={styles.pageContainer}>

      {/* ── 1. LAYERED HERO ARTWORK OVER CRIMSON ROSE TYPOGRAPHY HERO ── */}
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
                <span className={styles.heroBackTop}>PERFORMANCE</span>
                <span ref={marketingWordRef} className={styles.heroBackBottom}>MARKETING</span>
              </h1>

              {/* Center Hero Artwork in Razor-Thin Control Surface Slate Frame */}
              <div ref={ctaWrapRef} className={styles.heroDisplayWrap}>
                <div className={styles.controlSurface}>
                  <div className={styles.displayScreen}>
                    <img
                      src="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497781/Glowing_Growth_Chart_Laptop_Workspace_qzygci.png"
                      alt="Omnichannel performance marketing growth across Meta, Google Ads, LinkedIn, YouTube, and Instagram"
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
                  <FaBolt className={styles.heroCodeBadgeIcon} aria-hidden="true" />
                  <span className={styles.heroBottomLabel}>META · GOOGLE · LINKEDIN</span>
                </div>
                <p className={styles.heroLeadTitle}>
                  Every rupee tracked. Built for ROAS.
                </p>
              </div>

              <div className={styles.heroBottomRight}>
                <p className={styles.heroSub}>
                  Intent-driven ad campaigns across Meta, Google Search, Instagram, LinkedIn, and ChatGPT wired straight to your CRM.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. THE 5 CORE AD NETWORKS (INTERACTIVE FANNED DECK) ── */}
      <section id="ad-channels" className={styles.channelsSection} aria-label="Advertising networks">
        <div className="container">
          <div className={styles.fanSectionLayout}>
            <motion.div
              className={styles.fanHeader}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <EyebrowPill variant="rose" dot={false} pulse={false} text="MULTI-CHANNEL ARSENAL" />
              <h2>Five Networks Engineered to Convert.</h2>
              <p>
                Click any ad network in the deck to inspect conversion tracking, audience filters, and benchmark ROI.
              </p>
            </motion.div>

            {/* Full-Scale 5-Card Tilted Fan — Info Reveals Directly Inside the Clicked Card */}
            {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape-to-close on the list container; each card is its own control */}
            <ul
              ref={fanRef}
              aria-label="Pick an ad network"
              onKeyDown={(event) => {
                if (event.key === 'Escape') setActiveCardIdx(null)
              }}
              className={styles.fanList}
            >
              {AD_CHANNELS.map((ch, index) => {
                const Icon = ch.icon
                const isSelected = activeCardIdx === index
                return (
                  <li
                    key={ch.id}
                    className={styles.fanSlot}
                    style={{
                      left: `${6 + index * 16}%`,
                      zIndex: isSelected ? 20 : 5 - Math.abs(index - 2),
                    }}
                  >
                    <motion.button
                      type="button"
                      data-slot="integration-card"
                      aria-pressed={isSelected}
                      onClick={() =>
                        setActiveCardIdx((prev) => (prev === index ? null : index))
                      }
                      initial={false}
                      animate={{
                        y: isSelected ? '-10%' : `${Math.abs(index - 2) * 26}%`,
                        rotate: isSelected ? 0 : (index - 2) * 9,
                        scale: isSelected ? 1.14 : 1,
                      }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.26,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`${styles.fanCard} ${isSelected ? styles.fanCardActive : ''}`}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {isSelected ? (
                          <motion.div
                            key="expanded"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: reduceMotion ? 0 : 0.18 }}
                            className={styles.fanCardBack}
                          >
                            <div className={styles.fanBackHead}>
                              <span className={styles.fanBackIcon}>
                                <Icon size={20} />
                              </span>
                              <span className={styles.fanBackMetric}>
                                <FaBolt size={8} />
                                {ch.metric}
                              </span>
                            </div>

                            <div className={styles.fanBackBody}>
                              <strong className={styles.fanBackTitle}>{ch.shortLabel}</strong>
                              <p className={styles.fanBackSummary}>{ch.cardSummary}</p>
                            </div>

                            <div className={styles.fanBackFooter}>{ch.bestTag}</div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="front"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: reduceMotion ? 0 : 0.15 }}
                            className={styles.fanCardFront}
                          >
                            <span className={styles.fanCardIcon}>
                              <Icon size={44} />
                            </span>
                            <span className={styles.fanCardMeta}>
                              <span className={styles.fanCardLabel}>{ch.shortLabel}</span>
                              <span className={styles.fanCardDesc}>{ch.shortVerb}</span>
                            </span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* ── 3. INTERACTIVE 4-LAYER AD CONVERSION FUNNEL + STEPS ── */}
      <section className={styles.methodologySection}>
        <div className="container">
          <motion.div
            className={styles.sectionHeader}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <EyebrowPill variant="rose" dot={false} pulse={false} text="CONVERSION FLOW" />
            <h2>From Clicks to Daily Leads</h2>
            <p>
              Trace how every rupee moves from ad impression to qualified WhatsApp calls.
            </p>
          </motion.div>
        </div>

        {/* Sticky Scroll Track starts strictly below the heading so only cards lock during scroll */}
        <div ref={funnelSectionRef} className={styles.funnelScrollTrack}>
          <div ref={funnelStickyRef} className={styles.funnelStickyViewport}>
            <div className="container">
              <motion.div
                className={styles.funnelSplit}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Left Visual (Desktop): Minimal 4-Layer Conversion Funnel (Border-Only Active Highlight) */}
                {!isMobileSplit && (
                  <div className={styles.funnelVisualCard}>
                    <div className={styles.funnelCardGlow} aria-hidden="true" />

                    <div className={styles.funnelVisualHead}>
                      <span className={styles.funnelHeadLabel}>CONVERSION FUNNEL</span>
                      <span className={styles.funnelHeadMetric}>
                        <i aria-hidden="true" />
                        {EXECUTION_STAGES[activeStageIdx].funnelBadge}
                      </span>
                    </div>

                    <div className={styles.funnelTiers} role="tablist" aria-label="Conversion funnel stages">
                      <div className={styles.funnelCenterLine} aria-hidden="true">
                        <span className={styles.funnelPulseDrop} />
                      </div>
                      {EXECUTION_STAGES.map((stage, idx) => {
                        const isActive = activeStageIdx === idx
                        return (
                          <button
                            key={stage.num}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => {
                              manualScrollYRef.current = window.scrollY
                              setActiveStageIdx(idx)
                            }}
                            style={{ width: stage.funnelWidth }}
                            className={`${styles.funnelTier} ${isActive ? styles.funnelTierActive : ''}`}
                          >
                            <span className={styles.funnelTierText}>{stage.funnelLabel}</span>
                            <span className={styles.funnelTierVal}>{stage.funnelValue}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Right Stack: 4 Simple Interactive Steps (Funnel stays desktop-only) */}
                <div className={styles.funnelStepsCol}>
                  {EXECUTION_STAGES.map((step, idx) => {
                    const isActive = !isMobileSplit && activeStageIdx === idx
                    return (
                      <div
                        key={step.num}
                        className={`${styles.funnelStepItem} ${isActive ? styles.funnelStepItemActive : ''}`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            manualScrollYRef.current = window.scrollY
                            setActiveStageIdx(idx)
                          }}
                          className={styles.funnelStepTrigger}
                        >
                          <span className={styles.funnelStepNum}>{step.num}</span>
                          <span className={styles.funnelStepCopy}>
                            <strong>{step.title}</strong>
                            <span>{step.desc}</span>
                          </span>
                        </button>
                      </div>
                    )
                  })}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. FREQUENTLY ASKED QUESTIONS (INTERACTIVE SPOTLIGHT) ── */}
      <InteractiveFaq
        items={FAQ_ITEMS}
        pillVariant="rose"
        subtitle="Direct answers on ad billing ownership, tracking setup, WhatsApp routing, and ROI reporting."
      />

      {/* ── 5. ARCHITECTURAL PHILOSOPHY QUOTE (DOT PATTERN) ── */}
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
                  <span className={styles.qBold}>&ldquo;Great ad spend should</span>
                  <span className={styles.qThin}>scale</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qThin}>your leads</span>
                  <span className={styles.qBold}>because</span>
                  <span className={styles.qThin}>clicks</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qThin}>only count when</span>
                  <span className={styles.qBold}>pipeline</span>
                </span>
                <span className={styles.quoteLine}>
                  <span className={styles.qBold}>turns into revenue.&rdquo;</span>
                </span>
              </blockquote>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── 6. FINAL CONVERSION CTA (ROSE BORDERBEAM) ── */}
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
              <EyebrowPill variant="rose" dot={false} pulse={false} text="SCALE YOUR PIPELINE" />
              <h2>Ready to Scale High-ROI Ad Campaigns?</h2>
              <p>
                Book a 15-minute ad audit with our performance engineers — we&rsquo;ll spot tracking leaks, sharpen creative angles, and map realistic acquisition ROI.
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
                  <span>Book Free Campaign Audit</span>
                </motion.a>
                <motion.div
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                >
                  <Link to="/contact" className="btn btn-outline btn-lg">
                    <span>Send Ad Brief</span>
                    <FaArrowRight size={13} aria-hidden="true" />
                  </Link>
                </motion.div>
              </div>

              <div className={styles.finalMetaLine}>
                <span>100% account ownership</span>
                <i aria-hidden="true" />
                <span>Direct platform billing</span>
                <i aria-hidden="true" />
                <span>Live WhatsApp CRM hooks</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  )
}
