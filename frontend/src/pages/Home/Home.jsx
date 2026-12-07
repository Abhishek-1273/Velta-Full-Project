import { m as motion } from 'framer-motion'
import { useLenisGsap } from '../../hooks/useLenisGsap.js'
import ProcessSection from './components/ProcessSection.jsx'
import CapabilitiesSection from './components/CapabilitiesSection.jsx'
import CtaSection from './components/CtaSection.jsx'
import {
  offers,
  steps,
  veltaStackProjects,
} from './HomeData.jsx'
import styles from './Home.module.css'
import PhoneMockupBasic from '../../components/ui/phone-mockups-1'
import StackingCard from '../../components/ui/stacking-card'
import AmbientSaaSIcons from '../../components/ui/AmbientSaaSIcons.jsx'
import RocketHero from '../../components/ui/RocketHero/RocketHero.jsx'
import { useTheme } from '../../context/ThemeContext'

export default function Home() {
  const { theme } = useTheme()

  // Lenis inertia scroll synced with GSAP ScrollTrigger
  useLenisGsap({ duration: 1.1, wheelMultiplier: 1.0, touchMultiplier: 1.2, scrollToTop: true })

  const scrollToWork = (e) => {
    const el = document.getElementById('work')
    if (!el) return
    e.preventDefault()
    if (window.__veltaLenis) {
      window.__veltaLenis.scrollTo(el, { duration: 1.2 })
      return
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className={styles.page}>
      <RocketHero
        theme={theme}
        kicker="SOFTWARE & AI · VELTAZ"
        titleLineOne={['We', 'build', 'systems', 'for']}
        titleLineTwo={[
          { text: 'growth', accent: true },
          { text: 'of', accent: false },
          { text: 'your', accent: false },
          { text: 'business', accent: true },
        ]}
        showArrowBadge
        subtitle="We engineer high-performance platforms, custom software, and autonomous AI workflows built to scale your business."
        primary="Discuss Your Business"
        primaryTo="/contact"
        secondary="Explore Our Work"
        secondaryHref="#work"
        onSecondaryClick={scrollToWork}
      />

      {/* DEDICATED MOCKUP SECTION DIRECTLY BELOW HERO */}
      <section className={styles.mockupSection} style={{ overflow: 'hidden', width: '100%' }}>
        <AmbientSaaSIcons count={2} seed={18} />
        <div style={{ position: 'relative', zIndex: 10, width: '100%', margin: 0, padding: 0 }}>
          <motion.div
            className={styles.heroMockupStage}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10px' }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            style={{ width: '100%' }}
          >
            <div className={styles.mockupGlow} />
            <div className={styles.mockupInner} style={{ width: '100%' }}>
              <div style={{ width: '100%' }}>
                <PhoneMockupBasic />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Capabilities */}
      <CapabilitiesSection styles={styles} offers={offers} />

      {/* Featured Builds */}
      <section id="work" className={styles.tiltStackSection}>
        <StackingCard
          projects={veltaStackProjects}
          eyebrow="FEATURED BUILDS &amp; SYSTEMS · 2026"
          heading="Built to move business forward."
          subtitle="Production-ready platforms, automation engines, and custom applications engineered by VeltaZ."
        />
      </section>

      {/* Process Timeline */}
      <ProcessSection styles={styles} steps={steps} theme={theme} />

      {/* FINAL ENQUIRY CTA WITH SIGNATURE SEAMLESS PENDULUM REVEAL */}
      <CtaSection styles={styles} />

    </div>
  )
}
