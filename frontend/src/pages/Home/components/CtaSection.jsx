import PendulumHero from '../../../components/PendulumHero/PendulumHero.jsx'
import AmbientSaaSIcons from '../../../components/ui/AmbientSaaSIcons.jsx'

export default function CtaSection({ styles }) {
  return (
    <section className={styles.ctaSection}>
      <AmbientSaaSIcons count={2} seed={39} />
      <div className="container" style={{ textAlign: 'center' }}>
        {/* Boxless, Open Pendulum with cord originating right from the GET IN TOUCH pill */}
        <PendulumHero />
      </div>
    </section>
  )
}
