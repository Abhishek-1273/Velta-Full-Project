import { Link } from 'react-router-dom'
import styles from './ServicesBento.module.css'

export default function BentoContent() {
  return (
    <article className={styles.bentoSuite}>
      {/* Top Header */}
      <header className={styles.suiteTopBar}>
        <div className={styles.suiteMetaLeft}>
          <span className={styles.suiteIndex}>05 / 06</span>
          <span className={styles.suiteCategoryBadge}>Video &amp; Social Media</span>
          <h3 className={styles.suiteName} aria-level={2}>Content Marketing</h3>
        </div>
        <div className={styles.suiteStatusDot}>
          <span className={styles.statusIndicator} />
          <span>1080P &amp; 4K VERTICAL</span>
        </div>
      </header>

      {/* Layout 2: Inverted Asymmetric (Left Stat + Mid-Left Split w/ Chota Square + Hero Right) */}
      <div className={styles.gridBentoInverted}>
        {/* Box 1: Stat Pod (Top Left) */}
        <div className={`${styles.cardBase} ${styles.cardStat} ${styles.wobblyPodA}`}>
          <span className={styles.statEyebrow}>Monthly Output</span>
          <div>
            <div className={styles.statNumber}>12–20 Reels</div>
            <div className={styles.statProgressBarTrack}>
              <div className={styles.statProgressBarFill} style={{ width: '90%' }} />
            </div>
            <div className={styles.statSubNote}>Edited, captioned &amp; ready to post</div>
          </div>
        </div>

        {/* Box 2: Mid-Left Split (Chota Square Image Box + Tech Card) */}
        <div className={styles.splitPairCell}>
          <div className={`${styles.cardBase} ${styles.cardIconSquare} ${styles.wobblySquareAlt}`}>
            <img
              src="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1794676563/social-media_nozexc.png"
              alt="Content Marketing 3D"
              className={styles.squareIconImg}
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className={`${styles.cardBase} ${styles.cardTech} ${styles.splitFlexPod} ${styles.wobblyPodB}`}>
            <div className={styles.techIconPod}>
              <div className={styles.techInnerDot} />
            </div>
            <h4 aria-level={3} className={styles.techTitle}>Editing Format</h4>
            <span className={styles.techMonoTag}>4K Vertical • Captions • Sound</span>
          </div>
        </div>

        {/* Box 3: Hero Display (Right) */}
        <div className={`${styles.cardBase} ${styles.cardHeroRight} ${styles.wobblyHeroB}`}>
          <div>
            <h4 aria-level={3} className={styles.heroDisplayTitle}>
              Reels &amp; Short-Form Video
            </h4>
            <p className={styles.heroDescText}>
              Clean, punchy video editing for founders, clinics, gyms, and local brands. We take care of the hooks, pacing, captions, and monthly upload calendars.
            </p>
          </div>

          <ul className={styles.heroChecklist}>
            <li className={styles.heroCheckItem}>
              <span className={styles.heroCheckDot} />
              <span>Instagram Reels &amp; YouTube Shorts editing</span>
            </li>
            <li className={styles.heroCheckItem}>
              <span className={styles.heroCheckDot} />
              <span>Clean readable captions &amp; sound design</span>
            </li>
            <li className={styles.heroCheckItem}>
              <span className={styles.heroCheckDot} />
              <span>Consistent monthly content queue ready to publish</span>
            </li>
          </ul>
        </div>

        {/* Box 4: Wide Action Bar (Bottom Span 2) */}
        <Link to="/content" className={`${styles.cardBase} ${styles.cardAction} ${styles.cardActionSpan2} ${styles.wobblyAction}`}>
          <div className={styles.actionTextCol}>
            <h4 aria-level={3} className={styles.actionHeadline}>Explore Content Marketing</h4>
            <span className={styles.actionSub}>Consistent brand videos without editing yourself.</span>
          </div>
          <div className={styles.actionCircleBtn}>→</div>
        </Link>
      </div>
    </article>
  )
}
