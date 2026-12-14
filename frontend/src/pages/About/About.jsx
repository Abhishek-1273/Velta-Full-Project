import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { m as motion } from 'framer-motion'
import {
  FaArrowRight,
  FaWhatsapp,
  FaBuilding,
  FaBriefcase
} from 'react-icons/fa'
import styles from './About.module.css'
import EyebrowPill from '../../components/ui/EyebrowPill/EyebrowPill.jsx'
import { GlassIconReveal } from '../../components/ui/GlassIconReveal'
import ProcessSpine from '../../components/ui/ProcessSpine'
import ClientReachSection from '../../components/ui/ClientReachSection'
import { useTheme } from '../../context/ThemeContext.jsx'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLenis } from '../../hooks/useLenis.js'

const WHATSAPP_NUMBER = '919960240648'
const WHATSAPP_MSG = encodeURIComponent("Hi VeltaZ, I'd like to discuss my business and explore practical digital solutions.")
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`

// ── TASTE-SKILL: Interactive 3D Perspective Tilt Card with Cursor Spotlight ──
function TiltCard({ children, className = '', maxRotate = 7, ...props }) {
  const cardRef = useRef(null)
  const rafRef = useRef(0)
  const [tilt, setTilt] = useState({ x: 0, y: 0, glareX: 50, glareY: 50, active: false })

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
  }, [])

  const handleMouseMove = (e) => {
    const clientX = e.clientX
    const clientY = e.clientY
    if (rafRef.current) return
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0
      if (!cardRef.current) return
      const rect = cardRef.current.getBoundingClientRect()
      const x = clientX - rect.left
      const y = clientY - rect.top
      const centerX = rect.width / 2
      const centerY = rect.height / 2
      const rotateX = ((y - centerY) / centerY) * -maxRotate
      const rotateY = ((x - centerX) / centerX) * maxRotate
      setTilt({
        x: rotateX,
        y: rotateY,
        glareX: (x / rect.width) * 100,
        glareY: (y / rect.height) * 100,
        active: true,
      })
    })
  }

  const handleMouseLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
    setTilt({ x: 0, y: 0, glareX: 50, glareY: 50, active: false })
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{
        transform: `perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(${tilt.active ? 1.02 : 1}, ${tilt.active ? 1.02 : 1}, 1)`,
        transition: tilt.active ? 'transform 0.08s ease-out' : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        position: 'relative',
        transformStyle: 'preserve-3d',
      }}
      {...props}
    >
      {tilt.active && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            borderRadius: 'inherit',
            background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, var(--about-border) 0%, transparent 65%)`,
            zIndex: 10,
          }}
        />
      )}
      {children}
    </div>
  )
}

const PROOF_BRIDGE_ITEMS = [
  {
    id: 'kin-property',
    title: 'KIN Property',
    tag: 'Real Estate · Pune',
    desc: 'Custom property discovery portal, verified listings, and instant WhatsApp lead routing.',
    icon: FaBuilding,
    to: '/kin-property',
  },
  {
    id: 'kinflow',
    title: 'PropVia',
    tag: 'Custom Real-Estate App',
    desc: 'Private real-estate WhatsApp broker inbox, AI lead qualification, and site-visit tracking.',
    icon: FaWhatsapp,
    to: '/propvia',
  },
  {
    id: 'docket14',
    title: 'Docket14',
    tag: 'Legal Practice',
    desc: 'Automated court hearing reminders, organized digital files, and client docket tracking.',
    icon: FaBriefcase,
    to: '/docket14',
  },
]

// ── TASTE-SKILL: Magnetic Button with Cursor Attraction Physics ──
function MagneticButton({ children }) {
  const ref = useRef(null)
  const rafRef = useRef(0)
  const [pos, setPos] = useState({ x: 0, y: 0 })

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
  }, [])

  const handleMouseMove = (e) => {
    const clientX = e.clientX
    const clientY = e.clientY
    if (rafRef.current) return
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0
      if (!ref.current) return
      const rect = ref.current.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const distanceX = (clientX - centerX) * 0.28
      const distanceY = (clientY - centerY) * 0.28
      setPos({ x: distanceX, y: distanceY })
    })
  }

  const handleMouseLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
    setPos({ x: 0, y: 0 })
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: 'spring', stiffness: 350, damping: 22, mass: 0.5 }}
      style={{ display: 'inline-block' }}
    >
      {children}
    </motion.div>
  )
}

export default function About() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  useLenis({ duration: 1.1, onScroll: () => ScrollTrigger.update() })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className={styles.page} data-about-page="true">
      {/* 2026 Luxury Noise Grain Overlay */}
      <div className={styles.noiseOverlay} aria-hidden="true" />

      {/* ── 1. HERO SECTION ── */}
      <section className={styles.hero}>
        <div className={styles.heroBg}>
          <div className={styles.ambientBlobLeft} />
          <div className={styles.ambientBlobRight} />
          <div className={styles.gridOverlay} />
        </div>

        <div className="container">
          <div className={styles.heroGrid}>
            {/* Left Content */}
            <div className={styles.heroContent}>
              <EyebrowPill variant="blue" text="ABOUT US · VELTAZ" />

              <h1 className={styles.heroTitle}>
                Software Built Around<br />
                <span className={styles.goldText}>Real Operations.</span>
              </h1>

              <p className={styles.heroDesc}>
                Engineering studio in Pune building custom websites, client portals, and WhatsApp CRM workflows directly with your team.
              </p>

              {/* Action Buttons with Taste-Skill Magnetic Attraction */}
              <div className={styles.heroActions}>
                <MagneticButton>
                  <Link
                    to="/case-studies"
                    className="btn btn-primary"
                  >
                    <span>Explore Our Work</span>
                    <FaArrowRight size={12} />
                  </Link>
                </MagneticButton>

                <MagneticButton>
                  <Link
                    to="/contact"
                    className="btn btn-outline"
                  >
                    <span>Start a Project</span>
                    <FaArrowRight size={12} />
                  </Link>
                </MagneticButton>
              </div>
            </div>

            {/* Right Visual: Liquid Glass Logo Reveal */}
            <div className={styles.heroVisualWrap}>
              <div className={styles.heroVisualInner}>
                <GlassIconReveal
                  logo="/logo/logo-only.webp?v=3"
                  label="VeltaZ Logo"
                  look={isDark ? 'dark' : 'light'}
                  background={isDark ? '#050505' : '#ffffff'}
                  plateColor={isDark ? '#0b0d14' : '#ffffff'}
                  logoColor={isDark ? '#3b82f6' : '#1d4ed8'}
                  originalColors={true}
                  transparent={true}
                  tileSize={240}
                  logoScale={0.68}
                  finalScale={0.88}
                  hold={1.5}
                  loop={true}
                  tuning={{ startZoom: 2.0 }}
                  className={styles.heroGlassStage}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. HOW WE WORK (HORIZONTAL SCRUBBED PROCESS) ── */}
      <ProcessSpine id="philosophy" />

      {/* ── 3. PROOF BRIDGE: LIVE WORK SHOWCASE STRIP ── */}
      <section id="case-study" className={styles.proofBridgeSection}>
        <div className="container">
          <div className={styles.sectionHeaderCentered}>
            <EyebrowPill variant="neutral" dot={false} pulse={false} text="BUILT &amp; RUNNING" />
            <h2 className={styles.sectionTitle}>
              Real Systems We Built.
            </h2>
            <p className={styles.sectionSub}>
              See the live platforms we engineered across real estate, WhatsApp automation, and legal workflows.
            </p>
          </div>

          <div className={styles.proofStripGrid}>
            {PROOF_BRIDGE_ITEMS.map((item, idx) => {
              const Icon = item.icon
              const num = `0${idx + 1}`
              return (
                <TiltCard key={item.id} maxRotate={8} className={styles.proofTiltWrap}>
                  <Link to={item.to} className={styles.proofStripCard}>
                    <span className={styles.proofWatermark} aria-hidden="true">{num}</span>
                    <div className={styles.proofCardTop}>
                      <div className={styles.proofIconWrap}>
                        <Icon size={17} />
                      </div>
                      <span className={styles.proofTagPill}>{item.tag}</span>
                      <span className={styles.proofArrow}>
                        <FaArrowRight size={11} />
                      </span>
                    </div>
                    <h3 className={styles.proofCardTitle}>{item.title}</h3>
                    <p className={styles.proofCardDesc}>{item.desc}</p>
                  </Link>
                </TiltCard>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── 6. WHO WE WORK WITH & GLOBAL REACH (PUNE HQ -> WORLDWIDE) ── */}
      <ClientReachSection />

      {/* ── 7. FINAL CTA (THEME-MATCHED COMPACT BAND) ── */}
      <section className={styles.ctaBandSection}>
        <div className="container">
          <div className={styles.ctaCompactCard}>
            <div className={styles.borderBeamWrap} aria-hidden="true">
              <div className={styles.borderBeamLine} />
            </div>
            <EyebrowPill variant="neutral" dot={false} pulse={false} text="START A CONVERSATION" />
            <h2 className={styles.ctaCompactTitle}>
              Have Something in Mind? Let&apos;s Talk.
            </h2>
            <p className={styles.ctaCompactSub}>
              Tell us what you want to build or fix — no sales pitch, just a direct chat with the team.
            </p>

            <div className={styles.ctaCompactActions}>
              <MagneticButton>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  <FaWhatsapp size={15} />
                  <span>Chat on WhatsApp</span>
                  <FaArrowRight size={11} />
                </a>
              </MagneticButton>

              <MagneticButton>
                <Link to="/contact" className="btn btn-outline">
                  <span>Send a Message</span>
                  <FaArrowRight size={11} />
                </Link>
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
