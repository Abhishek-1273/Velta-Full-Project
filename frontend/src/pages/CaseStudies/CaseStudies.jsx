import { Link } from 'react-router-dom'
import { BsLockFill } from 'react-icons/bs'
import CaseStudyInteractor from '../../components/ui/CaseStudyInteractor.tsx'
import AmbientSaaSIcons from '../../components/ui/AmbientSaaSIcons.jsx'
import EyebrowPill from '../../components/ui/EyebrowPill/EyebrowPill.jsx'
import { useLenis } from '../../hooks/useLenis.js'
import styles from './CaseStudies.module.css'

export default function CaseStudies() {
  useLenis({ duration: 1.1 })
  return (
    <div className={styles.page}>
      <div className={styles.ambientGlow} />
      <AmbientSaaSIcons count={2} seed={85} />

      <div className="container">
        {/* ── INTERACTIVE GSAP SVG CLIP-PATH SHOWCASE ── */}
        <section className={styles.heroBannerSection} aria-label="Case Studies Showcase">
          <div className={styles.heroIntroHeader}>
            <EyebrowPill variant="blue" text="OUR WORK · VELTAZ" />
            <h1 className={styles.title}>
              Case <span className={styles.goldText}>Studies.</span>
            </h1>
            <p className={styles.subText}>
              Click any platform below or tap the preview frame to cycle through KIN Property and VeltaZ&apos;s production systems.
            </p>
          </div>

          <CaseStudyInteractor />

          <div className={styles.ndaFooterStrip}>
            <div className={styles.ndaStripLeft}>
              <span className={styles.ndaIconBadge} aria-hidden="true">
                <BsLockFill size={12} />
              </span>
              <span className={styles.ndaStripText}>
                Additional enterprise builds operate privately under partner NDAs.
              </span>
            </div>
            <Link to="/contact" className={styles.ndaStripLink}>
              <span>Request Private Walkthrough</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
