import { Link } from 'react-router-dom'
import { useLenisGsap } from '../../hooks/useLenisGsap.js'
import ServicesBentoStack from '../../components/ServicesBento/ServicesBentoStack.jsx'
import AmbientSaaSIcons from '../../components/ui/AmbientSaaSIcons.jsx'
import EyebrowPill from '../../components/ui/EyebrowPill/EyebrowPill.jsx'
import styles from './Services.module.css'

export default function Services() {
  // Lenis inertia scroll synced with GSAP ScrollTrigger
  useLenisGsap({ duration: 1.2, wheelMultiplier: 0.95, touchMultiplier: 1.15 })

  return (
    <div className={styles.page}>

      {/* MINIMAL & INFORMATIVE SERVICE CATALOG HERO */}
      <section className={styles.hero}>
        <AmbientSaaSIcons count={2} seed={88} />
        <div className={styles.bg}>
          <div className={styles.ambientBlobLeft} />
          <div className={styles.ambientBlobRight} />
          <div className={styles.grid} />
        </div>
        <div className="container">
          <div className={styles.heroContent}>
            <EyebrowPill variant="blue" text="SERVICES · VELTAZ" />
            <h1 className={styles.title}>
              Engineering &amp; <span className={styles.goldText}>Digital Services.</span>
            </h1>
            <p className={styles.sub}>
              Explore what we build at VeltaZ across web development, mobile apps, business automations, paid ads, content production, and local SEO.
            </p>
          </div>
        </div>
      </section>

      {/* STACKED 4-BOX BENTO SUITES */}
      <ServicesBentoStack />

      {/* CTA SECTION */}
      <section className={styles.ctaSection}>
        <div className="container">
          <div className={styles.ctaBox}>
            <h2>Connect with an Architect</h2>
            <p>We work with custom design proposals and operational maps. Schedule a consultation call to align your project goals.</p>
            <Link to="/contact" className="btn btn-primary btn-lg">
              Schedule Call
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}
