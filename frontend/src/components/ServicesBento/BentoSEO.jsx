import { Link } from 'react-router-dom'
import styles from './ServicesBento.module.css'

export default function BentoSEO() {
  return (
    <article className={styles.bentoSuite}>
      {/* Top Header */}
      <header className={styles.suiteTopBar}>
        <div className={styles.suiteMetaLeft}>
          <span className={styles.suiteIndex}>06 / 06</span>
          <span className={styles.suiteCategoryBadge}>Local SEO &amp; Maps</span>
          <h3 className={styles.suiteName} aria-level={2}>SEO &amp; Google Ranking</h3>
        </div>
        <div className={styles.suiteStatusDot}>
          <span className={styles.statusIndicator} />
          <span>SEARCH VISIBILITY</span>
        </div>
      </header>

      {/* Layout 3: Pipeline Uneven (Top Split [Wide Hero + Chota Square] + 3 Uneven Pods) */}
      <div className={styles.gridBentoPipeline}>
        {/* Top Row: Wide Hero + Chota Square Image Box */}
        <div className={styles.pipelineTopSpan}>
          <div className={`${styles.cardBase} ${styles.cardHeroWide} ${styles.wobblyHeroC}`}>
            <h4 aria-level={3} className={styles.heroDisplayTitle}>
              Google Search &amp; Map Ranking
            </h4>
            <p className={styles.heroDescText}>
              Show up when local customers search for your service on Google. We fix on-page SEO, optimize your Google Business Profile, and build clean local citations.
            </p>
          </div>

          <div className={`${styles.cardBase} ${styles.cardIconSquare} ${styles.wobblySquareAlt}`}>
            <img
              src="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1794676557/seo_lqhq3j.png"
              alt="SEO & Google Ranking 3D"
              className={styles.squareIconImg}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        {/* Pod 1 (Google Maps Target) */}
        <div className={`${styles.cardBase} ${styles.cardStat} ${styles.cardPod} ${styles.wobblyPodA}`}>
          <span className={styles.statEyebrow}>Local Target</span>
          <div className={styles.statNumber}>Top 3 Pack</div>
          <div className={styles.statSubNote}>Google Maps visibility</div>
        </div>

        {/* Pod 2 (Technical Health) */}
        <div className={`${styles.cardBase} ${styles.cardTech} ${styles.cardPod} ${styles.wobblyPodC}`}>
          <span className={styles.techMonoTag}>SITE HEALTH</span>
          <h4 aria-level={3} className={styles.techTitle} style={{ fontSize: '15px' }}>Clean Setup</h4>
          <span className={styles.techMonoTag}>Zero crawl errors &amp; schema</span>
        </div>

        {/* Pod 3 (High-Intent Traffic) */}
        <div className={`${styles.cardBase} ${styles.cardTech} ${styles.cardPod} ${styles.wobblyPodB}`}>
          <span className={styles.techMonoTag}>LEAD INTENT</span>
          <h4 aria-level={3} className={styles.techTitle} style={{ fontSize: '15px' }}>Local Buyers</h4>
          <span className={styles.techMonoTag}>People actively searching</span>
        </div>

        {/* Bottom Wide Action Bar */}
        <Link to="/seo-blogging-google-business-profile" className={`${styles.cardBase} ${styles.cardAction} ${styles.cardActionSpan3} ${styles.wobblyAction}`}>
          <div className={styles.actionTextCol}>
            <h4 aria-level={3} className={styles.actionHeadline}>Explore SEO Services</h4>
            <span className={styles.actionSub}>Rank higher on Google Search &amp; Maps for your city.</span>
          </div>
          <div className={styles.actionCircleBtn}>→</div>
        </Link>
      </div>
    </article>
  )
}
