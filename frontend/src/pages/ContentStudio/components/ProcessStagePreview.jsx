import { m as motion } from 'framer-motion'
import { FaPlay, FaCheck } from 'react-icons/fa'
import styles from '../ContentStudio.module.css'

export function ProcessStagePreview({ stepIdx, reduceMotion }) {
  if (stepIdx === 0) {
    return (
      <div className={styles.stageScene}>
        <div className={styles.stageFileRow}>
          <span className={styles.stageFileBadge}>MOV</span>
          <div className={styles.stageFileMeta}>
            <strong>RAW_CLIP_01.MOV</strong>
            <span>4K 60fps &middot; Smartphone Footage</span>
          </div>
          <span className={styles.stageStatusChip}>Synced</span>
        </div>
        <div className={styles.stageUploadTrack}>
          <motion.span
            className={styles.stageUploadFill}
            initial={reduceMotion ? false : { width: '18%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <div className={styles.stageMetaFoot}>
          <span>Brief &amp; Offer Notes Attached</span>
          <span>Step 01 Complete</span>
        </div>
      </div>
    )
  }

  if (stepIdx === 1) {
    return (
      <div className={styles.stageScene}>
        <div className={styles.stageChipsBar}>
          <span className={styles.stageChipGold}>3s Opener Hook</span>
          <span className={styles.stageChipMuted}>Kinetic Subs</span>
          <span className={styles.stageChipMuted}>9:16 Grade</span>
        </div>
        <div className={styles.stageNleTrack}>
          <motion.span
            className={styles.stageNlePlayhead}
            animate={reduceMotion ? undefined : { left: ['8%', '92%', '8%'] }}
            transition={{ duration: 3.2, ease: 'easeInOut', repeat: Infinity }}
          />
          <span className={styles.nleBarAmber} style={{ width: '34%' }}>HOOK</span>
          <span className={styles.nleBarBase} style={{ width: '62%' }}>A-ROLL + SFX</span>
        </div>
        <div className={styles.stageMetaFoot}>
          <span>Beat-Synced Subtitle Pacing</span>
          <span>30–45s Master</span>
        </div>
      </div>
    )
  }

  if (stepIdx === 2) {
    return (
      <div className={styles.stageScene}>
        <div className={styles.stageFileRow}>
          <span className={styles.stageFileBadge}>
            <FaPlay size={9} />
          </span>
          <div className={styles.stageFileMeta}>
            <strong>Draft_Reel_V1.mp4</strong>
            <span>00:36 Preview Ready for Review</span>
          </div>
          <span className={styles.stageStatusChip}>Review</span>
        </div>
        <div className={styles.stageRevisionNote}>
          <span className={styles.revTimestamp}>00:03</span>
          <span>Tighten opening cut + boost voice clarity</span>
          <FaCheck size={10} />
        </div>
        <div className={styles.stageMetaFoot}>
          <span>1 Dedicated Revision Round</span>
          <span>Rapid Turnaround</span>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.stageScene}>
      <div className={styles.stageExportBox}>
        <div className={styles.stageExportTop}>
          <strong>Final_9x16_Master.mp4</strong>
          <span className={styles.stageStatusChip}>Ready</span>
        </div>
        <div className={styles.stageChipsBar}>
          <span className={styles.stageChipGold}>Pre-Written Caption</span>
          <span className={styles.stageChipMuted}>DM CTA</span>
          <span className={styles.stageChipMuted}>Explore Tags</span>
        </div>
      </div>
      <div className={styles.stageMetaFoot}>
        <span>3–5 Business Day Delivery</span>
        <span>Upload &amp; Track</span>
      </div>
    </div>
  )
}
