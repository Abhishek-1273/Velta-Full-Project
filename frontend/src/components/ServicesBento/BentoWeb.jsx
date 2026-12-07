import { Link } from 'react-router-dom'
import styles from './ServicesBento.module.css'

export default function BentoWeb() {
  return (
    <article className={styles.bentoSuite}>
      {/* Top Header */}
      <header className={styles.suiteTopBar}>
        <div className={styles.suiteMetaLeft}>
          <span className={styles.suiteIndex}>01 / 06</span>
          <span className={styles.suiteCategoryBadge}>Websites &amp; Portals</span>
          <h3 className={styles.suiteName} aria-level={2}>Web Engineering</h3>
        </div>
        <div className={styles.suiteStatusDot}>
          <span className={styles.statusIndicator} />
          <span>REACT &amp; NEXT.JS</span>
        </div>
      </header>

      {/* Layout 1: Asymmetric Hero Left + Split Top-Right (Stat + Chota Square) */}
      <div className={styles.gridBentoStandard}>
        {/* Box 1: Hero Display (Left) */}
        <div className={`${styles.cardBase} ${styles.cardHeroLeft} ${styles.wobblyHeroA}`}>
          <div>
            <h4 aria-level={3} className={styles.heroDisplayTitle}>
              Websites, Stores &amp; Client Portals
            </h4>
            <p className={styles.heroDescText}>
              We build fast, clean websites and custom web apps that make your business look trustworthy and bring in direct enquiries.
            </p>
          </div>

          <ul className={styles.heroChecklist}>
            <li className={styles.heroCheckItem}>
              <span className={styles.heroCheckDot} />
              <span>Custom business sites &amp; online stores</span>
            </li>
            <li className={styles.heroCheckItem}>
              <span className={styles.heroCheckDot} />
              <span>Responsive on every phone, tablet &amp; laptop</span>
            </li>
            <li className={styles.heroCheckItem}>
              <span className={styles.heroCheckDot} />
              <span>Built-in contact forms &amp; WhatsApp hooks</span>
            </li>
          </ul>
        </div>

        {/* Box 2: Top-Right Split (Stat Pod + Chota Square Image Box) */}
        <div className={styles.splitPairCell}>
          <div className={`${styles.cardBase} ${styles.cardStat} ${styles.splitFlexPod} ${styles.wobblyPodA}`}>
            <span className={styles.statEyebrow}>Page Speed</span>
            <div>
              <div className={styles.statNumber}>98+</div>
              <div className={styles.statProgressBarTrack}>
                <div className={styles.statProgressBarFill} style={{ width: '98%' }} />
              </div>
              <div className={styles.statSubNote}>Fast mobile &amp; desktop load</div>
            </div>
          </div>

          <div className={`${styles.cardBase} ${styles.cardIconSquare} ${styles.wobblySquare}`}>
            <img
              src="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1794676557/web-dev_x7ctoi.png"
              alt="Web Engineering 3D"
              className={styles.squareIconImg}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        {/* Box 3: Tech Card (Mid-Right) */}
        <div className={`${styles.cardBase} ${styles.cardTech} ${styles.wobblyPodB}`}>
          <div className={styles.techIconPod}>
            <div className={styles.techInnerDot} />
          </div>
          <h4 aria-level={3} className={styles.techTitle}>Tech Stack</h4>
          <span className={styles.techMonoTag}>React • Next.js • Tailwind • Node / Supabase</span>
        </div>

        {/* Box 4: Wide Action Bar (Bottom Span 2) */}
        <Link to="/website-development" className={`${styles.cardBase} ${styles.cardAction} ${styles.cardActionSpan2} ${styles.wobblyAction}`}>
          <div className={styles.actionTextCol}>
            <h4 aria-level={3} className={styles.actionHeadline}>Explore Web Development</h4>
            <span className={styles.actionSub}>See live demos, deliverables &amp; timelines.</span>
          </div>
          <div className={styles.actionCircleBtn}>→</div>
        </Link>
      </div>
    </article>
  )
}
