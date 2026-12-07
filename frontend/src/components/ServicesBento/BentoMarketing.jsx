import { Link } from 'react-router-dom'
import styles from './ServicesBento.module.css'

export default function BentoMarketing() {
  return (
    <article className={styles.bentoSuite}>
      {/* Top Header */}
      <header className={styles.suiteTopBar}>
        <div className={styles.suiteMetaLeft}>
          <span className={styles.suiteIndex}>04 / 06</span>
          <span className={styles.suiteCategoryBadge}>Google &amp; Meta Ads</span>
          <h3 className={styles.suiteName} aria-level={2}>Performance Marketing</h3>
        </div>
        <div className={styles.suiteStatusDot}>
          <span className={styles.statusIndicator} />
          <span>TRANSPARENT ROI</span>
        </div>
      </header>

      {/* Layout 1: Asymmetric Hero Left + Split Top-Right (Stat + Chota Square) */}
      <div className={styles.gridBentoStandard}>
        {/* Box 1: Hero Display (Left) */}
        <div className={`${styles.cardBase} ${styles.cardHeroLeft} ${styles.wobblyHeroA}`}>
          <div>
            <h4 aria-level={3} className={styles.heroDisplayTitle}>
              Google &amp; Instagram Paid Ads
            </h4>
            <p className={styles.heroDescText}>
              We set up and manage search and social ad campaigns with clear tracking, so you know what each lead costs and which ads bring real enquiries.
            </p>
          </div>

          <ul className={styles.heroChecklist}>
            <li className={styles.heroCheckItem}>
              <span className={styles.heroCheckDot} />
              <span>Google Search &amp; Local Maps campaigns</span>
            </li>
            <li className={styles.heroCheckItem}>
              <span className={styles.heroCheckDot} />
              <span>Instagram &amp; Facebook lead generation ads</span>
            </li>
            <li className={styles.heroCheckItem}>
              <span className={styles.heroCheckDot} />
              <span>Weekly reporting with clear conversion tracking</span>
            </li>
          </ul>
        </div>

        {/* Box 2: Top-Right Split (Stat Pod + Chota Square Image Box) */}
        <div className={styles.splitPairCell}>
          <div className={`${styles.cardBase} ${styles.cardStat} ${styles.splitFlexPod} ${styles.wobblyPodA}`}>
            <span className={styles.statEyebrow}>Tracking</span>
            <div>
              <div className={styles.statNumber}>100%</div>
              <div className={styles.statProgressBarTrack}>
                <div className={styles.statProgressBarFill} style={{ width: '100%' }} />
              </div>
              <div className={styles.statSubNote}>Meta Pixel &amp; GA4 verified</div>
            </div>
          </div>

          <div className={`${styles.cardBase} ${styles.cardIconSquare} ${styles.wobblySquare}`}>
            <img
              src="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1794676557/digital-marketting_dkil0g.png"
              alt="Performance Marketing 3D"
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
          <h4 aria-level={3} className={styles.techTitle}>Channels Managed</h4>
          <span className={styles.techMonoTag}>Google Search • Meta Lead Ads • Retargeting</span>
        </div>

        {/* Box 4: Wide Action Bar (Bottom Span 2) */}
        <Link to="/performance-marketing" className={`${styles.cardBase} ${styles.cardAction} ${styles.cardActionSpan2} ${styles.wobblyAction}`}>
          <div className={styles.actionTextCol}>
            <h4 aria-level={3} className={styles.actionHeadline}>Explore Paid Ads Management</h4>
            <span className={styles.actionSub}>Get qualified enquiries from Google &amp; Instagram.</span>
          </div>
          <div className={styles.actionCircleBtn}>→</div>
        </Link>
      </div>
    </article>
  )
}
