import React from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, m as motion, useReducedMotion, LazyMotion, domMax } from 'framer-motion'
import {
  BsArrowRight,
  BsClipboardData,
  BsCalendarCheck,
  BsPhone,
  BsPersonFill,
  BsGeoAltFill,
  BsCheckCircleFill,
  BsShieldCheck,
  BsSearch,
  BsPaletteFill,
  BsCodeSlash,
  BsGoogle,
  BsCameraReelsFill,
  BsChatDotsFill,
  BsBuildings,
  BsLightningChargeFill,
  BsXCircleFill,
  BsExclamationCircleFill,
  BsShieldLockFill,
  BsStarFill,
  BsBoxArrowUpRight,
  BsWhatsapp,
  BsSpeedometer2,
  BsPinMapFill,
  BsQrCode,
  BsTelephoneFill,
  BsInstagram,
} from 'react-icons/bs'
import styles from './KinProperty.module.css'
import PhoneMockup from './components/PhoneMockup'
import { useLenis } from '../../hooks/useLenis.js'
import MomentumRing from '../../components/ui/MomentumRing/MomentumRing.jsx'
import BrandCompareSlider from '../../components/ui/BrandCompareSlider/BrandCompareSlider.jsx'
import BrandPaletteCard from '../../components/ui/BrandPaletteCard/BrandPaletteCard.jsx'
import ProjectDeck from '../../components/ui/ProjectDeck/ProjectDeck.jsx'
import TiltedPhoneFrame from '../../components/ui/TiltedPhoneFrame/TiltedPhoneFrame.jsx'
import NumberTicker from '../../components/ui/NumberTicker/NumberTicker.jsx'
import ProjectSummaryBento from '../../components/ui/ProjectSummaryBento/ProjectSummaryBento.jsx'
import {
  ScreenAgentCrm,
  ScreenEmployeeApp
} from './components/KinPhoneMockups'

function KinPropertyInner() {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const lenisRef = useLenis({ duration: 1.1 })

  const handleSpotlightMove = (e) => {
    if (reduceMotion) return
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--sx', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--sy', `${e.clientY - rect.top}px`)
  }

  // Smooth scroll handler for Snapshot Cards & Chapter anchors
  const scrollToChapter = (e, targetId) => {
    if (e && e.preventDefault) e.preventDefault();
    const el = document.getElementById(targetId);
    if (el) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { duration: 1.05, offset: -72 });
      } else {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      window.history.pushState(null, '', `#${targetId}`);
    }
  };

  // Scroll to chapter on initial mount if hash is in URL
  React.useEffect(() => {
    if (window.location.hash) {
      let id = window.location.hash.replace('#', '');
      if (id === 'chapter-4-seo') id = 'chapter-4-gbp';
      if (id === 'chapter-5-content') id = 'chapter-5-social';
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(el, { duration: 1.05, offset: -72 });
          } else {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 200);
      }
    }
  }, [lenisRef]);

  const heroTitleChars = "KIN Property's".split('')
  const heroDescWords = [
    'Brand', 'identity,', 'custom', 'web', 'portal,',
    'local', 'SEO', '&', 'PropVia', 'App', '—',
    'engineered', 'for', 'Pune', 'real', 'estate.',
  ]

  const scopeRingItems = [
    {
      num: '01',
      icon: <BsSearch aria-hidden="true" />,
      title: 'Market Research',
      metric: '5 Pune Micro-Markets',
      desc: 'Audited Baner, Wakad, Kharadi & Hinjawadi to eliminate portal spam and slow broker replies.',
      targetId: 'chapter-1-research',
    },
    {
      num: '02',
      icon: <BsPaletteFill aria-hidden="true" />,
      title: 'Brand Identity',
      metric: 'Navy & Gold System',
      desc: 'Crafted KIN’s bespoke monogram, color language, and editorial guidelines for digital & print.',
      targetId: 'chapter-2-brand',
    },
    {
      num: '03',
      icon: <BsCodeSlash aria-hidden="true" />,
      title: 'Website Development',
      metric: 'kinpropertymanagement.com',
      desc: 'Built a verified property portal with 1-tap locality filters and direct WhatsApp inquiry.',
      targetId: 'chapter-3-website',
    },
    {
      num: '04',
      icon: <BsGoogle aria-hidden="true" />,
      title: 'Google Business & Maps',
      metric: '4.9★ · Local Top Rank',
      desc: 'Verified Google Maps presence, QR review stands, and organic Pune corridor ranking.',
      targetId: 'chapter-4-gbp',
    },
    {
      num: '05',
      icon: <BsCameraReelsFill aria-hidden="true" />,
      title: 'Walkthrough Reels',
      metric: '1M+ Organic Views',
      desc: 'Scripted and shot vertical property tour reels generating organic buyer inquiries.',
      targetId: 'chapter-5-social',
    },
    {
      num: '06',
      icon: <BsChatDotsFill aria-hidden="true" />,
      title: 'PropVia App',
      metric: 'Custom Real-Estate Private App',
      desc: 'Engineered private real-estate lead routing, AI-assisted alerts, and admin oversight so no buyer slips.',
      targetId: 'chapter-6-kinflow',
    },
  ]

  // KinFlow Interactive App Mode ('employee' | 'admin')
  const [wfAppTab, setWfAppTab] = React.useState('employee')
  const [wfImgErrors, setWfImgErrors] = React.useState({ employee: false, admin: false })
  const employeeAppImg = 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1795945454/kinflow-emp_gnvyu7.jpg'
  const adminAppImg = 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1795944340/kinflow_r6vaux.jpg'

  const kinDeckProjects = [
    {
      num: '01',
      screenTag: 'Homepage',
      metric: '1-Tap Pune Localities',
      name: 'Homepage & Locality Search',
      summary: 'Clean, fast homepage with 1-tap filters for prime Pune micro-markets like Baner, Wakad, and Kharadi.',
      bullets: [
        '1-tap chips for top Pune localities (Baner, Wakad, Kharadi)',
        'Featured verified listings with transparent pricing',
        'Mobile-first layout built for quick browsing',
      ],
      image: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1792865394/kin-pc-home_xfaki5.png',
    },
    {
      num: '02',
      screenTag: 'Search & Filters',
      metric: 'Zero-Reload Filtering',
      name: 'Property Search & Live Filters',
      summary: 'Instant filters for Buy or Rent, BHK configuration, and budget with live grid updates and zero page reload.',
      bullets: [
        'Live filters for Buy, Rent, BHK type & budget range',
        'Clear pricing breakdown with zero hidden fees',
        'Real-time availability status on every unit',
      ],
      image: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1792865833/kin_property_listing_dashboard_4k_sra3ry.png',
    },
    {
      num: '03',
      screenTag: 'Verified Detail',
      metric: '1-Click WhatsApp Connect',
      name: 'Verified Property Details',
      summary: 'Complete property view with photo gallery, verified RERA ID, exact carpet area, and 1-click WhatsApp routing.',
      bullets: [
        'High-res gallery and clean floor plan breakdown',
        'Verified RERA registration & exact carpet area specs',
        '1-click WhatsApp button with pre-filled inquiry',
      ],
      image: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1792867570/kin_property_listing_final_4k_uxxys5.png',
    },
  ]

  return (
    <div className={styles.page}>
      {/* ==================================================================
          FULL-BLEED ARCHITECTURAL HERO BACKGROUND (UNFILTERED FULL FRAME)
          ================================================================== */}
      <section className={styles.heroSection}>
        <motion.div
          className={styles.heroBgMedia}
          initial={reduceMotion ? false : { scale: 1.03 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden="true"
        >
          <img
            src="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497780/kin-case_gnb7ed.webp"
            alt=""
            width={2560}
            height={1440}
            className={styles.heroBgImg}
            fetchPriority="high"
            decoding="async"
          />
        </motion.div>

        <div className={styles.heroContainer}>
          <div className={styles.heroLeft}>
            <h1
              className={styles.heroMainTitle}
              aria-label="KIN Property's Digital Presence."
            >
              <motion.span
                className={styles.titleLineMask}
                aria-hidden="true"
                initial={
                  reduceMotion ? false : { opacity: 0, x: -56, filter: 'blur(6px)' }
                }
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
              >
                {heroTitleChars.map((ch, idx) => (
                  <motion.span
                    key={`${ch}-${idx}`}
                    className={styles.heroSplitChar}
                    initial={reduceMotion ? false : { opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      type: 'spring',
                      stiffness: 320,
                      damping: 26,
                      delay: 0.08 + idx * 0.022,
                    }}
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </motion.span>
                ))}
              </motion.span>

              <span className={styles.titleLineChip}>
                <motion.span
                  className={styles.titleLineGradient}
                  aria-hidden="true"
                  initial={
                    reduceMotion
                      ? false
                      : { opacity: 0, x: 56, filter: 'blur(6px)' }
                  }
                  animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1], delay: 0.22 }}
                >
                  Digital Presence.
                </motion.span>
              </span>
            </h1>

            <motion.div
              className={styles.heroEditorialRule}
              aria-hidden="true"
              initial={reduceMotion ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
            />

            <motion.p
              className={styles.heroNarrative}
              initial={reduceMotion ? false : { opacity: 0, x: -34 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.45 }}
            >
              <span className={styles.heroNarrativeHighlight}>
                {heroDescWords.map((word, idx) => (
                  <React.Fragment key={`${word}-${idx}`}>
                    <motion.span
                      className={styles.heroWordSpan}
                      initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.38,
                        ease: [0.16, 1, 0.3, 1],
                        delay: 0.48 + idx * 0.02,
                      }}
                    >
                      {word}
                    </motion.span>
                    {idx < heroDescWords.length - 1 ? ' ' : ''}
                  </React.Fragment>
                ))}
              </span>
            </motion.p>
          </div>
        </div>
      </section>

      {/* ==================================================================
          SECTION 2: INTERACTIVE 3D MOMENTUM RING (FULL-BLEED SCOPE OF WORK)
          ================================================================== */}
      <MomentumRing
        heading="Scope of Work"
        items={scopeRingItems}
        onNavigateChapter={scrollToChapter}
      />

      <div className={styles.caseStudyContainer}>

        {/* ==================================================================
            CHAPTER 1: THE FOUNDATION — MARKET AUDIT & COMPETITOR BENCHMARK
            ================================================================== */}
        <section id="chapter-1-research" className={styles.ch1Section}>
          <div className={styles.ch1Header}>
            <span className={styles.ch1Eyebrow}>Chapter 01 &bull; Market Audit</span>
            <h2 className={styles.ch1Heading}>
              Market Research &amp; Competitor Audit
            </h2>
            <p className={styles.ch1Subtitle}>
              Audited 5 Pune micro-markets &mdash; Hinjawadi, Baner, Wakad, Kharadi &amp; Koregaon Park &mdash; to identify why buyers drop off on property portals.
            </p>
          </div>

          <div className={styles.ch1Grid}>
            <article className={styles.ch1Card}>
              <div className={styles.ch1CardTop}>
                <div className={styles.ch1IconBox}>
                  <BsXCircleFill aria-hidden="true" />
                </div>
                <span className={styles.ch1Num}>01</span>
              </div>
              <h3 className={styles.ch1Title}>Portal Spam Calls</h3>
              <p className={styles.ch1Desc}>
                National portals sell one buyer inquiry to multiple brokers, causing 15&ndash;20 unwanted spam calls.
              </p>
              <div className={styles.ch1MetaRow}>
                <span>15&ndash;20x spam calls per inquiry</span>
              </div>
            </article>

            <article className={styles.ch1Card}>
              <div className={styles.ch1CardTop}>
                <div className={styles.ch1IconBox}>
                  <BsExclamationCircleFill aria-hidden="true" />
                </div>
                <span className={styles.ch1Num}>02</span>
              </div>
              <h3 className={styles.ch1Title}>Slow Response Times</h3>
              <p className={styles.ch1Desc}>
                Traditional agencies take hours or days on WhatsApp, losing serious buyers to faster brokers.
              </p>
              <div className={styles.ch1MetaRow}>
                <span>Hours-long lead reply delay</span>
              </div>
            </article>

            <article className={styles.ch1Card}>
              <div className={styles.ch1CardTop}>
                <div className={styles.ch1IconBox}>
                  <BsShieldLockFill aria-hidden="true" />
                </div>
                <span className={styles.ch1Num}>03</span>
              </div>
              <h3 className={styles.ch1Title}>Inaccurate Details</h3>
              <p className={styles.ch1Desc}>
                Weekend site visits wasted on outdated pricing, unapproved stock, or inflated carpet areas.
              </p>
              <div className={styles.ch1MetaRow}>
                <span>Unverified listing specifics</span>
              </div>
            </article>
          </div>

          <div className={styles.ch1Takeaway}>
            <div className={styles.ch1TakeawayHead}>
              <span className={styles.ch1Eyebrow}>Key Takeaway</span>
              <h3 className={styles.ch1TakeawayTitle}>
                Direct Connect &amp; Verified Listings
              </h3>
              <p className={styles.ch1TakeawayDesc}>
                KIN needed a credible brand and fast web platform featuring verified homes, zero spam calls, and instant WhatsApp routing.
              </p>
            </div>
            <div className={styles.ch1Pillars}>
              <span className={styles.ch1Pillar}>
                <BsShieldCheck aria-hidden="true" /> Verified Listings
              </span>
              <span className={styles.ch1Pillar}>
                <BsLightningChargeFill aria-hidden="true" /> Direct WhatsApp
              </span>
              <span className={styles.ch1Pillar}>
                <BsCheckCircleFill aria-hidden="true" /> Credible Brand
              </span>
            </div>
          </div>
        </section>



        {/* ==================================================================
            CHAPTER 2: BRAND IDENTITY & DESIGN SYSTEM
            ================================================================== */}
        <section id="chapter-2-brand" className={styles.ch2Section}>
          <div className={styles.ch1Header}>
            <span className={styles.ch1Eyebrow}>Chapter 02 &bull; Brand Identity</span>
            <h2 className={styles.ch1Heading}>
              Brand Identity &amp; Design System
            </h2>
            <p className={styles.ch1Subtitle}>
              Replaced KIN&apos;s generic broker look with a high-trust monogram, Navy &amp; Gold palette, and crisp typography system.
            </p>
          </div>

          <BrandCompareSlider />

          {/* Clean Design System Grid: Typography + Color Palette */}
          <div className={styles.ch2SystemGrid}>
            <div className={styles.ch2Panel}>
              <div className={styles.ch2PanelHead}>
                <span className={styles.ch1Eyebrow}>Typography</span>
                <span className={styles.ch2FontMeta}>Manrope &bull; Plus Jakarta Sans</span>
              </div>

              <div className={styles.ch2AaPreview}>
                <span className={styles.ch2AaGlyph}>Aa</span>
                <div className={styles.ch2TypeRows}>
                  <div className={styles.ch2TypeRow}>
                    <span className={styles.ch2Role}>Headlines</span>
                    <span className={styles.ch2Spec}>Manrope &middot; 32 / 20px</span>
                  </div>
                  <div className={styles.ch2TypeRow}>
                    <span className={styles.ch2Role}>Body</span>
                    <span className={styles.ch2Spec}>Plus Jakarta Sans &middot; 15px</span>
                  </div>
                  <div className={styles.ch2TypeRow}>
                    <span className={styles.ch2Role}>Specs &amp; Pricing</span>
                    <span className={styles.ch2Spec}>Space Grotesk &middot; 12px</span>
                  </div>
                </div>
              </div>
            </div>

            <BrandPaletteCard />
          </div>
        </section>

        {/* ============================================================== */}
        {/* CHAPTER 3: WEBSITE DESIGN & DEVELOPMENT                         */}
        {/* ============================================================== */}
        <section id="chapter-3-website" className={styles.ch3Section}>
          <ProjectDeck
            eyebrow="Chapter 03 • Web Platform"
            heading="kinpropertymanagement.com"
            subtitle="Mobile-first Pune property portal with verified listings & instant WhatsApp routing."
            projects={kinDeckProjects}
            ground="var(--bg)"
          />

          {/* Minimal Production Bar */}
          <div className={styles.ch3LiveBar}>
            <div className={styles.ch3LiveLeft}>
              <div className={styles.ch3LiveStatus}>
                <span className={styles.ch3PipeDot} aria-hidden="true" />
                <span>Live in Production</span>
              </div>
              <div className={styles.ch3LiveSpecs}>
                <span><BsPhone aria-hidden="true" /> 100% Mobile Responsive</span>
                <span><BsSpeedometer2 aria-hidden="true" /> Instant Page Load</span>
                <span><BsShieldCheck aria-hidden="true" /> Direct WhatsApp Routing</span>
              </div>
            </div>

            <a
              href="https://kinpropertymanagement.com"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.ch3VisitBtn}
            >
              <span>Visit Website</span>
              <BsBoxArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* ============================================================== */}
        {/* CHAPTER 4: GOOGLE BUSINESS PROFILE & LOCAL SEARCH              */}
        {/* ============================================================== */}
        <section id="chapter-4-gbp" className={styles.ch4Section}>
          <span id="chapter-4-seo" style={{ position: 'absolute', top: 0 }} />
          <div className={styles.ch1Header}>
            <span className={styles.ch1Eyebrow}>Chapter 04 &bull; Local SEO &amp; Maps</span>
            <h2 className={styles.ch1Heading}>
              Google Business &amp; Local Search
            </h2>
            <p className={styles.ch1Subtitle}>
              Verified Google Maps authority, client review velocity, and direct WhatsApp discovery across Pune corridors.
            </p>
          </div>

          <div className={styles.ch4Grid}>
            {/* Left: Minimal Verified Google Business Card */}
            <div className={styles.ch4ProfileCard}>
              <div className={styles.ch4ProfileTop}>
                <span className={styles.ch4GoogleTag}>
                  <BsGoogle aria-hidden="true" />
                  <span>Google Business Profile</span>
                </span>
                <span className={styles.ch4RankTag}>
                  <span className={styles.ch3PipeDot} aria-hidden="true" />
                  <span>Rank #1 &middot; Local Pack</span>
                </span>
              </div>

              <div className={styles.ch4BizBlock}>
                <h3 className={styles.ch4BizName}>KIN Property Management</h3>
                <div className={styles.ch4RatingRow}>
                  <span className={styles.ch4RatingVal}>4.9</span>
                  <div className={styles.ch4Stars} role="img" aria-label="4.9 out of 5 stars">
                    <BsStarFill aria-hidden="true" />
                    <BsStarFill aria-hidden="true" />
                    <BsStarFill aria-hidden="true" />
                    <BsStarFill aria-hidden="true" />
                    <BsStarFill aria-hidden="true" />
                  </div>
                  <span className={styles.ch4Reviews}>(48 Reviews)</span>
                </div>
                <p className={styles.ch4Address}>
                  Property Management &bull; Megacenter, Magarpatta Road, Hadapsar, Pune 411013
                </p>
              </div>

              <div className={styles.ch4ActionsRow}>
                <a href="tel:+917498366577" className={styles.ch4ActionBtn}>
                  <BsTelephoneFill aria-hidden="true" />
                  <span>Call</span>
                </a>
                <a
                  href="https://maps.google.com/?q=Megacenter+Magarpatta+Hadapsar+Pune"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.ch4ActionBtn}
                >
                  <BsGeoAltFill aria-hidden="true" />
                  <span>Directions</span>
                </a>
                <a
                  href="https://kinpropertymanagement.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.ch4ActionBtn}
                >
                  <BsBoxArrowUpRight aria-hidden="true" />
                  <span>Website</span>
                </a>
                <a
                  href="https://wa.me/917498366577?text=Hi%20KIN%20Property,%20I%20found%20you%20on%20Google"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.ch4ActionBtn}
                >
                  <BsWhatsapp aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>

              <div className={styles.ch4CorridorsRow}>
                <span className={styles.ch4CorridorsLabel}>Coverage Corridors</span>
                <p className={styles.ch4CorridorsList}>
                  Magarpatta &middot; Hadapsar &middot; Kharadi &middot; Viman Nagar &middot; Koregaon Park &middot; Baner
                </p>
              </div>
            </div>

            {/* Right: 3 Clean Minimal Execution Pillars */}
            <div className={styles.ch4HighlightsCol}>
              <article className={styles.ch4HighlightCard}>
                <div className={styles.ch1IconBox}>
                  <BsPinMapFill aria-hidden="true" />
                </div>
                <div>
                  <h3 className={styles.ch4HighlightTitle}>Verified Profile Setup</h3>
                  <p className={styles.ch4HighlightDesc}>
                    Verified Pune office address, direct numbers, and category signals structured for local Map rankings.
                  </p>
                </div>
              </article>

              <article className={styles.ch4HighlightCard}>
                <div className={styles.ch1IconBox}>
                  <BsQrCode aria-hidden="true" />
                </div>
                <div>
                  <h3 className={styles.ch4HighlightTitle}>QR Review Velocity</h3>
                  <p className={styles.ch4HighlightDesc}>
                    On-site QR cards and WhatsApp review prompts capturing genuine 5-star feedback after viewings.
                  </p>
                </div>
              </article>

              <article className={styles.ch4HighlightCard}>
                <div className={styles.ch1IconBox}>
                  <BsLightningChargeFill aria-hidden="true" />
                </div>
                <div>
                  <h3 className={styles.ch4HighlightTitle}>Direct Maps-to-WhatsApp</h3>
                  <p className={styles.ch4HighlightDesc}>
                    High-intent local searchers connect directly with KIN brokers on WhatsApp without aggregator fees.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* CHAPTER 5: SOCIAL MEDIA & CONTENT PRODUCTION                    */}
        {/* ============================================================== */}
        <section id="chapter-5-social" className={styles.ch5Section}>
          <span id="chapter-5-content" style={{ position: 'absolute', top: 0 }} />
          <div className={styles.ch1Header}>
            <span className={styles.ch1Eyebrow}>Chapter 05 &bull; Property Reels &amp; Instagram</span>
            <h2 className={styles.ch1Heading}>
              Property Walkthrough Reels &amp; Content
            </h2>
            <p className={styles.ch1Subtitle}>
              Short-form Hindi &amp; English walkthrough reels generating 1M+ organic views with zero paid ads.
            </p>
          </div>

          <div className={styles.ch5Grid}>
            {/* Left Column: Tilted 3D Phone Reel Mockup */}
            <div className={styles.socialPhoneCol}>
              <TiltedPhoneFrame className={styles.ch5PhoneFrame}>
                <PhoneMockup className={styles.ch5PhoneDevice}>
                  <img
                    src="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1792868990/kin-insta_goevsd.jpg"
                    alt="KIN Property Instagram Profile & Reels"
                    className={styles.phoneScreenImg}
                    loading="lazy"
                    decoding="async"
                  />
                </PhoneMockup>
              </TiltedPhoneFrame>
            </div>

            {/* Right Column: Clean Account Header + 3 Spotlight Highlights + Ticker Metrics */}
            <div className={styles.ch5RightCol}>
              <div className={styles.ch5AccountCard}>
                <div className={styles.ch5AccountLeft}>
                  <div className={styles.ch1IconBox}>
                    <BsInstagram aria-hidden="true" />
                  </div>
                  <div className={styles.ch5AccountText}>
                    <div className={styles.ch5HandleRow}>
                      <span className={styles.ch5Handle}>@kinpropertymanagement</span>
                      <BsCheckCircleFill className={styles.ch5Verified} aria-hidden="true" />
                    </div>
                    <span className={styles.ch5AccountSub}>Real Estate Agency &middot; Pune, Maharashtra</span>
                  </div>
                </div>
                <span className={styles.ch5EditorialPill}>Organic Reels</span>
              </div>

              <div className={styles.ch5HighlightsCol}>
                <article className={`${styles.ch4HighlightCard} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                  <div className={styles.ch1IconBox}>
                    <BsCameraReelsFill aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className={styles.ch4HighlightTitle}>Hindi &amp; English Hook Scripts</h3>
                    <p className={styles.ch4HighlightDesc}>
                      Short opening hooks stating price, BHK, and locality in the first 3 seconds to maximize retention.
                    </p>
                  </div>
                </article>

                <article className={`${styles.ch4HighlightCard} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                  <div className={styles.ch1IconBox}>
                    <BsLightningChargeFill aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className={styles.ch4HighlightTitle}>On-Site Walkthrough Shoots</h3>
                    <p className={styles.ch4HighlightDesc}>
                      Clear footage capturing real room layouts, natural lighting, and actual views to build buyer trust.
                    </p>
                  </div>
                </article>

                <article className={`${styles.ch4HighlightCard} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                  <div className={styles.ch1IconBox}>
                    <BsChatDotsFill aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className={styles.ch4HighlightTitle}>WhatsApp CTA in Bio &amp; DMs</h3>
                    <p className={styles.ch4HighlightDesc}>
                      Direct call-to-actions routing interested homebuyers straight to WhatsApp for instant brochures.
                    </p>
                  </div>
                </article>
              </div>

              <div className={styles.ch5MetricsRow}>
                <div className={`${styles.ch5MetricBox} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                  <NumberTicker value={1} suffix="M+" className={styles.ch5MetricNum} />
                  <span className={styles.ch5MetricLabel}>Organic Views</span>
                </div>
                <div className={`${styles.ch5MetricBox} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                  <NumberTicker value={1} suffix="K+" className={styles.ch5MetricNum} />
                  <span className={styles.ch5MetricLabel}>IG Followers</span>
                </div>
                <div className={`${styles.ch5MetricBox} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                  <span className={styles.ch5MetricNum}>Zero</span>
                  <span className={styles.ch5MetricLabel}>Paid Ad Spend</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* CHAPTER 6: KINFLOW — CUSTOM REAL-ESTATE PRIVATE APP            */}
        {/* ============================================================== */}
        <section id="chapter-6-kinflow" className={styles.ch6Section}>
          <div className={styles.ch1Header}>
            <span className={styles.ch1Eyebrow}>Chapter 06 &bull; PropVia App</span>
            <h2 className={styles.ch1Heading}>
              PropVia: Custom Real-Estate Private App
            </h2>
            <p className={styles.ch1Subtitle}>
              Dedicated real-estate internal app with AI-assisted WhatsApp lead routing and follow-up tracking for KIN&apos;s team.
            </p>
          </div>

          <div className={styles.ch6Grid}>
            {/* Left Column: Spring LayoutId Mode Toggle + 3 Spotlight Cards + Ticker Metrics */}
            <div className={styles.ch5RightCol}>
              <div className={styles.ch6ModeRow}>
                <div className={styles.ch6ToggleGroup} role="tablist" aria-label="PropVia view mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={wfAppTab === 'employee'}
                    onClick={() => setWfAppTab('employee')}
                    className={`${styles.ch6ToggleBtn} ${wfAppTab === 'employee' ? styles.ch6ToggleBtnActive : ''}`}
                  >
                    {wfAppTab === 'employee' && (
                      <motion.span
                        layoutId="wfTabPill"
                        className={styles.ch6TogglePillBg}
                        transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                      />
                    )}
                    <BsPersonFill aria-hidden="true" />
                    <span>Employee App</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={wfAppTab === 'admin'}
                    onClick={() => setWfAppTab('admin')}
                    className={`${styles.ch6ToggleBtn} ${wfAppTab === 'admin' ? styles.ch6ToggleBtnActive : ''}`}
                  >
                    {wfAppTab === 'admin' && (
                      <motion.span
                        layoutId="wfTabPill"
                        className={styles.ch6TogglePillBg}
                        transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                      />
                    )}
                    <BsShieldCheck aria-hidden="true" />
                    <span>Admin Overview</span>
                  </button>
                </div>

                <span className={styles.ch5EditorialPill}>
                  {wfAppTab === 'employee' ? 'Custom Real-Estate App' : 'Admin Hub'}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={wfAppTab}
                  className={styles.ch5HighlightsCol}
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                >
                  {wfAppTab === 'employee' ? (
                    <>
                      <article className={`${styles.ch4HighlightCard} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                        <div className={styles.ch1IconBox}>
                          <BsLightningChargeFill aria-hidden="true" />
                        </div>
                        <div>
                          <h3 className={styles.ch4HighlightTitle}>Instant Lead Alerts</h3>
                          <p className={styles.ch4HighlightDesc}>
                            Website inquiries land on the broker&apos;s phone within seconds with full property details.
                          </p>
                        </div>
                      </article>

                      <article className={`${styles.ch4HighlightCard} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                        <div className={styles.ch1IconBox}>
                          <BsWhatsapp aria-hidden="true" />
                        </div>
                        <div>
                          <h3 className={styles.ch4HighlightTitle}>1-Tap WhatsApp Replies</h3>
                          <p className={styles.ch4HighlightDesc}>
                            Quick reply templates to share brochures and schedule property site visits directly.
                          </p>
                        </div>
                      </article>

                      <article className={`${styles.ch4HighlightCard} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                        <div className={styles.ch1IconBox}>
                          <BsCalendarCheck aria-hidden="true" />
                        </div>
                        <div>
                          <h3 className={styles.ch4HighlightTitle}>Lead Status Pipeline</h3>
                          <p className={styles.ch4HighlightDesc}>
                            Clean status tracking across every stage: New &rarr; Contacted &rarr; Site Visit &rarr; Closed.
                          </p>
                        </div>
                      </article>
                    </>
                  ) : (
                    <>
                      <article className={`${styles.ch4HighlightCard} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                        <div className={styles.ch1IconBox}>
                          <BsBuildings aria-hidden="true" />
                        </div>
                        <div>
                          <h3 className={styles.ch4HighlightTitle}>Locality-Based Routing</h3>
                          <p className={styles.ch4HighlightDesc}>
                            Assign incoming leads directly to brokers handling Baner, Wakad, or Kharadi zones.
                          </p>
                        </div>
                      </article>

                      <article className={`${styles.ch4HighlightCard} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                        <div className={styles.ch1IconBox}>
                          <BsChatDotsFill aria-hidden="true" />
                        </div>
                        <div>
                          <h3 className={styles.ch4HighlightTitle}>Team Broadcasts</h3>
                          <p className={styles.ch4HighlightDesc}>
                            Send internal inventory updates and availability notes to every team member at once.
                          </p>
                        </div>
                      </article>

                      <article className={`${styles.ch4HighlightCard} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                        <div className={styles.ch1IconBox}>
                          <BsClipboardData aria-hidden="true" />
                        </div>
                        <div>
                          <h3 className={styles.ch4HighlightTitle}>Follow-up Tracking</h3>
                          <p className={styles.ch4HighlightDesc}>
                            Monitor broker response times and follow-up logs to ensure zero inquiries slip through.
                          </p>
                        </div>
                      </article>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className={styles.ch5MetricsRow}>
                <div className={`${styles.ch5MetricBox} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                  <NumberTicker prefix="< " value={1} suffix=" min" className={styles.ch5MetricNum} />
                  <span className={styles.ch5MetricLabel}>Lead Alert Time</span>
                </div>
                <div className={`${styles.ch5MetricBox} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                  <NumberTicker value={100} suffix="%" className={styles.ch5MetricNum} />
                  <span className={styles.ch5MetricLabel}>Inquiries Logged</span>
                </div>
                <div className={`${styles.ch5MetricBox} ${styles.spotlightSurface}`} onPointerMove={handleSpotlightMove}>
                  <span className={styles.ch5MetricNum}>Zero</span>
                  <span className={styles.ch5MetricLabel}>Lost Leads</span>
                </div>
              </div>
            </div>

            {/* Right Column: Tilted 3D Phone Mockup with AnimatePresence Screen Transition */}
            <div className={styles.ch6PhoneCol}>
              <TiltedPhoneFrame className={styles.ch5PhoneFrame} maxTilt={5}>
                <PhoneMockup className={styles.ch5PhoneDevice}>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={wfAppTab}
                      className={styles.ch6ScreenStage}
                      initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduceMotion ? undefined : { opacity: 0, y: -10, scale: 0.985 }}
                      transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                    >
                      {!wfImgErrors[wfAppTab] ? (
                        <img
                          src={wfAppTab === 'employee' ? employeeAppImg : adminAppImg}
                          alt={wfAppTab === 'employee' ? 'PropVia Employee App Screenshot' : 'PropVia Admin App Screenshot'}
                          className={styles.phoneScreenImg}
                          loading="lazy"
                          decoding="async"
                          onError={() => setWfImgErrors(prev => ({ ...prev, [wfAppTab]: true }))}
                        />
                      ) : (
                        wfAppTab === 'employee' ? <ScreenEmployeeApp /> : <ScreenAgentCrm />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </PhoneMockup>
              </TiltedPhoneFrame>
            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* THE CONNECTED SYSTEM & STRATEGIC RESULTS                       */}
        {/* ============================================================== */}
        <section id="chapter-7-connected" className={styles.ch7Section}>
          <div className={styles.ch1Header}>
            <span className={styles.ch1Eyebrow}>Project Summary &bull; End-to-End Architecture</span>
            <h2 className={styles.ch1Heading}>
              How Every Piece Works Together
            </h2>
            <p className={styles.ch1Subtitle}>
              From Google search and walkthrough reels to verified portal listings and instant WhatsApp routing.
            </p>
          </div>

          <ProjectSummaryBento />
        </section>

        {/* ============================================================== */}
        {/* CLOSING CONSULTANCY SECTION: WORK WITH VELTAZ                  */}
        {/* ============================================================== */}
        <section className={styles.ch8CtaSection}>
          <div
            className={`${styles.ch8CtaCard} ${styles.ch8Spotlight}`}
            onPointerMove={handleSpotlightMove}
          >
            <span className={styles.ch8Eyebrow}>Work With VeltaZ</span>

            <h2 className={styles.ch8Heading}>
              Looking to Build or Upgrade Your Digital Presence?
            </h2>

            <p className={styles.ch8Subtitle}>
              Whether you need a custom website, brand identity, walkthrough reels, or internal automation tools — we engineer complete systems tailored to your business.
            </p>

            <div className={styles.ch8BtnRow}>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className={styles.ch8PrimaryBtn}
              >
                <span>Discuss Your Project</span>
                <BsArrowRight aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/services')}
                className={styles.ch8SecondaryBtn}
              >
                <span>Explore Our Services</span>
              </button>
            </div>

            <div className={styles.ch8TrustRow}>
              <span>Clear Timelines</span>
              <span aria-hidden="true">&middot;</span>
              <span>Clean Engineering</span>
              <span aria-hidden="true">&middot;</span>
              <span>100% Ownership</span>
            </div>
          </div>
        </section>

      </div>
    </div>
  )
}

// Layout animations (layoutId tab pills) need the full feature set; every other page uses the lighter root bundle.
export default function KinProperty() {
  return (
    <LazyMotion features={domMax}>
      <KinPropertyInner />
    </LazyMotion>
  )
}
