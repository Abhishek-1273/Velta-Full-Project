import { Link } from 'react-router-dom'
import styles from './ServicesBento.module.css'

export default function BentoAutomation() {
  return (
    <article className={styles.bentoSuite}>
      {/* Top Header */}
      <header className={styles.suiteTopBar}>
        <div className={styles.suiteMetaLeft}>
          <span className={styles.suiteIndex}>03 / 06</span>
          <span className={styles.suiteCategoryBadge}>Workflow &amp; API</span>
          <h3 className={styles.suiteName} aria-level={2}>Automation Systems</h3>
        </div>
        <div className={styles.suiteStatusDot}>
          <span className={styles.statusIndicator} />
          <span>API INTEGRATIONS</span>
        </div>
      </header>

      {/* Layout 3: Pipeline Uneven (Top Split [Wide Hero + Chota Square] + 3 Uneven Pods) */}
      <div className={styles.gridBentoPipeline}>
        {/* Top Row: Wide Hero + Chota Square Image Box */}
        <div className={styles.pipelineTopSpan}>
          <div className={`${styles.cardBase} ${styles.cardHeroWide} ${styles.wobblyHeroC}`}>
            <h4 aria-level={3} className={styles.heroDisplayTitle}>
              Lead Capture &amp; WhatsApp Automations
            </h4>
            <p className={styles.heroDescText}>
              Connect your website forms, CRM, Google Sheets, and WhatsApp Cloud API so every lead gets an instant reply and your team stops doing repetitive data entry.
            </p>
          </div>

          <div className={`${styles.cardBase} ${styles.cardIconSquare} ${styles.wobblySquareAlt}`}>
            <img
              src="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1794676558/automation_wi9icv.png"
              alt="Automation Systems 3D"
              className={styles.squareIconImg}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        {/* Pod 1 (Stat) */}
        <div className={`${styles.cardBase} ${styles.cardStat} ${styles.cardPod} ${styles.wobblyPodA}`}>
          <span className={styles.statEyebrow}>Reply Speed</span>
          <div className={styles.statNumber}>&lt; 15 Sec</div>
          <div className={styles.statSubNote}>Auto WhatsApp reply to enquiries</div>
        </div>

        {/* Pod 2 (Integrations) */}
        <div className={`${styles.cardBase} ${styles.cardTech} ${styles.cardPod} ${styles.wobblyPodC}`}>
          <span className={styles.techMonoTag}>TOOLS WE LINK</span>
          <h4 aria-level={3} className={styles.techTitle} style={{ fontSize: '15px' }}>CRM &amp; Sheets</h4>
          <span className={styles.techMonoTag}>Zapier • n8n • Webhooks</span>
        </div>

        {/* Pod 3 (Operations) */}
        <div className={`${styles.cardBase} ${styles.cardTech} ${styles.cardPod} ${styles.wobblyPodB}`}>
          <span className={styles.techMonoTag}>DAILY WORK</span>
          <h4 aria-level={3} className={styles.techTitle} style={{ fontSize: '15px' }}>Zero Manual Entry</h4>
          <span className={styles.techMonoTag}>Auto alerts &amp; follow-ups</span>
        </div>

        {/* Bottom Wide Action Bar */}
        <Link to="/automation-systems" className={`${styles.cardBase} ${styles.cardAction} ${styles.cardActionSpan3} ${styles.wobblyAction}`}>
          <div className={styles.actionTextCol}>
            <h4 aria-level={3} className={styles.actionHeadline}>Explore Automation Solutions</h4>
            <span className={styles.actionSub}>Connect your tools and respond to leads automatically.</span>
          </div>
          <div className={styles.actionCircleBtn}>→</div>
        </Link>
      </div>
    </article>
  )
}
