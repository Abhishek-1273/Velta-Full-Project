import { useEffect, useState } from 'react'
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion'
import {
  BsBoxArrowUpRight,
  BsCheckCircleFill,
  BsPencilSquare,
  BsTrash,
  BsX,
} from 'react-icons/bs'
import styles from './Admin.module.css'

export default function JobDetailModal({
  job,
  deptImg,
  onClose,
  onEdit,
  onToggleActive,
  onDelete,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    setConfirmDelete(false)
  }, [job])

  useEffect(() => {
    if (!job) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [job, onClose])

  return (
    <AnimatePresence>
      {job && (
        <motion.div
          className={styles.modalBackdrop}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="job-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <motion.div
            className={styles.detailModalPanel}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          >
            <div className={`${styles.profileBanner} ${styles.profileBannerJob} ${styles.jobDetailBanner}`}>
              <img
                src={job.previewImg || deptImg}
                alt={job.category}
                className={styles.profileBannerImg} loading="lazy" decoding="async" />
              <div className={styles.profileBannerScrim} aria-hidden="true" />
              <button
                type="button"
                onClick={onClose}
                className={`${styles.iconBtn} ${styles.modalCloseFloat}`}
                aria-label="Close modal"
              >
                <BsX size={18} />
              </button>
            </div>

            <div className={`${styles.drawerHead} ${styles.jobDetailHead}`}>
              <div style={{ minWidth: 0 }}>
                <span className={styles.brandSub}>{job.category}</span>
                <h2 id="job-detail-title" className={styles.pageTitle} style={{ marginTop: '2px' }}>
                  {job.title}
                </h2>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={job.isActive}
                onClick={() => onToggleActive(job)}
                className={`${styles.switchBtn} ${job.isActive ? styles.switchBtnActive : ''}`}
              >
                <span className={styles.switchTrack} aria-hidden="true">
                  <span className={styles.switchThumb} />
                </span>
                <span>{job.isActive ? 'Live on /careers' : 'Paused'}</span>
              </button>
            </div>

            <div className={`${styles.drawerBody} ${styles.jobDetailBody}`}>
              {/* Specs Strip */}
              <div className={styles.jobMetaRow}>
                <span className={`${styles.metaPill} ${styles.metaPillGold}`}>{job.compensation}</span>
                <span className={styles.metaPill}>{job.workMode}</span>
                <span className={styles.metaPill}>{job.employmentType}</span>
                <span className={styles.metaPill}>{job.applicantCount || 0} applicants</span>
              </div>

              {/* Role Summary */}
              <div className={styles.fieldGroup}>
                <span className={styles.fieldLabel}>Role Overview</span>
                <div className={styles.detailBox}>{job.summary}</div>
              </div>

              {/* Responsibilities */}
              {job.responsibilities?.length > 0 && (
                <div className={styles.fieldGroup}>
                  <span className={styles.fieldLabel}>What They&apos;ll Own</span>
                  <ul className={styles.detailBullets}>
                    {job.responsibilities.map((item) => (
                      <li key={item}>
                        <BsCheckCircleFill className={styles.detailBulletIcon} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Suggested Skills */}
              {job.suggestedSkills?.length > 0 && (
                <div className={styles.fieldGroup}>
                  <span className={styles.fieldLabel}>Suggested Skills</span>
                  <div className={styles.deptQuickGrid}>
                    {job.suggestedSkills.map((sk) => (
                      <span key={sk} className={styles.metaPill}>{sk}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className={styles.drawerFoot} style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              {confirmDelete ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => onDelete(job)}
                    className={styles.dangerBtn}
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className={styles.secondaryBtn}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className={styles.dangerBtn}
                >
                  <BsTrash size={13} />
                  <span>Delete</span>
                </button>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <a
                  href={`/careers?track=${encodeURIComponent(job.deptId || '')}&role=${encodeURIComponent(job.slug || '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.secondaryBtn}
                >
                  <span>Preview</span>
                  <BsBoxArrowUpRight size={11} />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onEdit(job)
                  }}
                  className={styles.goldBtn}
                >
                  <BsPencilSquare size={13} />
                  <span>Edit Role</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
