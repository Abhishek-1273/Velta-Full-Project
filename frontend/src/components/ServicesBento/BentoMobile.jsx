import { Link } from 'react-router-dom'
import styles from './ServicesBento.module.css'

export default function BentoMobile() {
  return (
    <article className={styles.bentoSuite}>
      {/* Top Header */}
      <header className={styles.suiteTopBar}>
        <div className={styles.suiteMetaLeft}>
          <span className={styles.suiteIndex}>02 / 06</span>
          <span className={styles.suiteCategoryBadge}>iOS &amp; Android Apps</span>
          <h3 className={styles.suiteName} aria-level={2}>Mobile App Development</h3>
        </div>
        <div className={styles.suiteStatusDot}>
          <span className={styles.statusIndicator} />
          <span>CROSS-PLATFORM</span>
        </div>
      </header>

      {/* Layout 2: Inverted Asymmetric (Left Stat + Mid-Left Split w/ Chota Square + Hero Right) */}
      <div className={styles.gridBentoInverted}>
        {/* Box 1: Stat Pod (Top Left) */}
        <div className={`${styles.cardBase} ${styles.cardStat} ${styles.wobblyPodA}`}>
          <span className={styles.statEyebrow}>Platforms</span>
          <div>
            <div className={styles.statNumber}>iOS + Android</div>
            <div className={styles.statProgressBarTrack}>
              <div className={styles.statProgressBarFill} style={{ width: '100%' }} />
            </div>
            <div className={styles.statSubNote}>One codebase, smooth native feel</div>
          </div>
        </div>

        {/* Box 2: Mid-Left Split (Chota Square Image Box + Tech Card) */}
        <div className={styles.splitPairCell}>
          <div className={`${styles.cardBase} ${styles.cardIconSquare} ${styles.wobblySquareAlt}`}>
            <img
              src="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1794676558/mobile_x1tbwo.png"
              alt="Mobile App Development 3D"
              className={styles.squareIconImg}
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className={`${styles.cardBase} ${styles.cardTech} ${styles.splitFlexPod} ${styles.wobblyPodB}`}>
            <div className={styles.techIconPod}>
              <div className={styles.techInnerDot} />
            </div>
            <h4 aria-level={3} className={styles.techTitle}>Mobile Stack</h4>
            <span className={styles.techMonoTag}>React Native • Expo • REST APIs</span>
          </div>
        </div>

        {/* Box 3: Hero Display (Right) */}
        <div className={`${styles.cardBase} ${styles.cardHeroRight} ${styles.wobblyHeroB}`}>
          <div>
            <h4 aria-level={3} className={styles.heroDisplayTitle}>
              iOS &amp; Android Mobile Apps
            </h4>
            <p className={styles.heroDescText}>
              Dedicated apps built for your customers or field staff. Easy logins, live notifications, offline support, and clean screens that work well on everyday phones.
            </p>
          </div>

          <ul className={styles.heroChecklist}>
            <li className={styles.heroCheckItem}>
              <span className={styles.heroCheckDot} />
              <span>Customer booking, portals &amp; tracking</span>
            </li>
            <li className={styles.heroCheckItem}>
              <span className={styles.heroCheckDot} />
              <span>Field staff apps with offline saving</span>
            </li>
            <li className={styles.heroCheckItem}>
              <span className={styles.heroCheckDot} />
              <span>Push notifications &amp; payment gateways</span>
            </li>
          </ul>
        </div>

        {/* Box 4: Wide Action Bar (Bottom Span 2) */}
        <Link to="/mobile-app-development" className={`${styles.cardBase} ${styles.cardAction} ${styles.cardActionSpan2} ${styles.wobblyAction}`}>
          <div className={styles.actionTextCol}>
            <h4 aria-level={3} className={styles.actionHeadline}>Explore Mobile App Services</h4>
            <span className={styles.actionSub}>Launch a dedicated app for your customers or team.</span>
          </div>
          <div className={styles.actionCircleBtn}>→</div>
        </Link>
      </div>
    </article>
  )
}
