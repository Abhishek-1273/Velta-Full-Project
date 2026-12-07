import { useEffect, useState } from 'react'
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion'
import {
  BsBoxArrowUpRight,
  BsCheck2,
  BsClipboard,
  BsEnvelope,
  BsFileEarmarkPdf,
  BsTrash,
  BsWhatsapp,
  BsX,
} from 'react-icons/bs'
import { toast } from 'sonner'
import styles from './Admin.module.css'

const APP_STATUSES = [
  { key: 'new', label: 'New' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'interview', label: 'Interview' },
  { key: 'rejected', label: 'Rejected' },
]

const CONTACT_STATUSES = [
  { key: 'new', label: 'New' },
  { key: 'contacted', label: 'Contacted' },
  { key: 'qualified', label: 'Qualified' },
  { key: 'archived', label: 'Archived' },
]

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '')

function formatDate(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return '—'
  }
}

function buildWhatsAppUrl(phone = '', message = '') {
  const digits = String(phone).replace(/\D/g, '')
  if (!digits) return ''
  const clean = digits.length === 10 ? `91${digits}` : digits
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`
}

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export default function TriageDrawer({
  mode, // 'application' | 'contact'
  item,
  onClose,
  onUpdate,
  onDelete,
}) {
  const [notes, setNotes] = useState('')
  const [savingNotes, setSavingNotes] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [copiedField, setCopiedField] = useState('')
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    setNotes(item?.adminNotes || '')
    setConfirmDelete(false)
    setCopiedField('')
  }, [item])

  useEffect(() => {
    if (!item) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [item, onClose])

  const isApp = mode === 'application'
  const statusOptions = isApp ? APP_STATUSES : CONTACT_STATUSES
  const phoneVal = isApp ? item?.phone : item?.phoneNumber
  const waText = item
    ? isApp
      ? `Hi ${item.fullName}, we reviewed your VeltaZ application for ${item.roleTitle} and would love to connect.`
      : `Hi ${item.fullName}, reaching out from VeltaZ regarding your ${item.projectType} inquiry.`
    : ''
  const waUrl = buildWhatsAppUrl(phoneVal, waText)

  const handleCopy = async (label, value) => {
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(label)
      toast.success(`${label} copied`)
      setTimeout(() => setCopiedField(''), 1500)
    } catch {
      toast.error('Unable to copy automatically')
    }
  }

  const handleSaveNotes = async () => {
    setSavingNotes(true)
    try {
      await onUpdate(item._id, { adminNotes: notes })
    } finally {
      setSavingNotes(false)
    }
  }

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className={styles.modalBackdrop}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          role="dialog"
          aria-modal="true"
          aria-label={isApp ? 'Applicant Details' : 'Lead Details'}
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
            <div className={styles.modalProfileBanner}>
              <button
                type="button"
                onClick={onClose}
                className={`${styles.iconBtn} ${styles.modalCloseFloat}`}
                aria-label="Close modal"
              >
                <BsX size={18} />
              </button>
            </div>

            <div className={styles.modalProfileHeaderRow}>
              <div className={styles.modalProfileIdentity}>
                <span className={styles.profileAvatarOrb}>{getInitials(item.fullName)}</span>
                <div style={{ minWidth: 0, paddingBottom: '2px' }}>
                  <span className={styles.brandSub}>
                    {isApp ? item.category : item.projectType}
                  </span>
                  <h2 className={styles.pageTitle} style={{ marginTop: '2px' }}>
                    {item.fullName}
                  </h2>
                  <p className={styles.pageSubtitle} style={{ marginTop: '2px' }}>
                    {isApp ? `${item.roleTitle} · ${item.experienceLevel}` : `${item.businessName || 'Independent'} · ${item.country}`}
                  </p>
                </div>
              </div>
              <span className={`${styles.statusBadge} ${styles[`status_${item.status || 'new'}`]}`}>
                {item.status || 'new'}
              </span>
            </div>

        <div className={styles.drawerBody}>
          {/* 1-Click Pipeline Stage */}
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>Pipeline Status</span>
            <div className={styles.deptQuickGrid}>
              {statusOptions.map((st) => {
                const active = (item.status || 'new') === st.key
                return (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => onUpdate(item._id, { status: st.key })}
                    className={`${styles.chipBtn} ${active ? styles.chipBtnActive : ''}`}
                  >
                    {st.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Direct Communication & Resume */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {waUrl && (
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className={styles.goldBtn}>
                <BsWhatsapp aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            )}
            <a href={`mailto:${item.email}`} className={styles.secondaryBtn}>
              <BsEnvelope aria-hidden="true" />
              <span>Email</span>
            </a>
            {isApp && item.hasResume && API_BASE && (
              <a
                href={`${API_BASE}/admin/applications/${item._id}/resume`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryBtn}
              >
                <BsFileEarmarkPdf aria-hidden="true" />
                <span>Resume ({Math.max(1, Math.round((item.resumeSizeBytes || 0) / 1024))} KB)</span>
              </a>
            )}
          </div>

          {/* Contact Metadata Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '10px',
              padding: '14px',
              borderRadius: '12px',
              background: 'var(--bg2)',
              border: '1px solid var(--border)',
            }}
          >
            <div>
              <div className={styles.fieldLabel}>Email</div>
              <button
                type="button"
                onClick={() => handleCopy('Email', item.email)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text)',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: 0,
                  marginTop: '3px',
                  wordBreak: 'break-all',
                  textAlign: 'left',
                }}
              >
                <span>{item.email}</span>
                {copiedField === 'Email' ? <BsCheck2 color="#10b981" /> : <BsClipboard size={11} />}
              </button>
            </div>

            <div>
              <div className={styles.fieldLabel}>Phone / WhatsApp</div>
              <button
                type="button"
                onClick={() => handleCopy('Phone', phoneVal)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text)',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: 0,
                  marginTop: '3px',
                }}
              >
                <span>{phoneVal || 'Not provided'}</span>
                {phoneVal && (copiedField === 'Phone' ? <BsCheck2 color="#10b981" /> : <BsClipboard size={11} />)}
              </button>
            </div>

            {isApp ? (
              <>
                <div>
                  <div className={styles.fieldLabel}>City</div>
                  <div style={{ fontSize: '13px', marginTop: '3px', fontWeight: 500 }}>{item.city}</div>
                </div>
                <div>
                  <div className={styles.fieldLabel}>Submitted</div>
                  <div style={{ fontSize: '12.5px', marginTop: '3px', color: 'var(--text2)' }}>
                    {formatDate(item.createdAt)}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <div className={styles.fieldLabel}>Budget &amp; Timeline</div>
                  <div style={{ fontSize: '13px', marginTop: '3px', fontWeight: 500 }}>
                    {[item.budgetRange, item.timeline].filter(Boolean).join(' · ') || '—'}
                  </div>
                </div>
                <div>
                  <div className={styles.fieldLabel}>Submitted</div>
                  <div style={{ fontSize: '12.5px', marginTop: '3px', color: 'var(--text2)' }}>
                    {formatDate(item.createdAt)}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Links & Skills for Applications */}
          {isApp && (item.portfolioUrl || item.workSampleUrl) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {item.portfolioUrl && (
                <a href={item.portfolioUrl} target="_blank" rel="noopener noreferrer" className={styles.secondaryBtn}>
                  <span>Portfolio / LinkedIn</span>
                  <BsBoxArrowUpRight size={12} />
                </a>
              )}
              {item.workSampleUrl && (
                <a href={item.workSampleUrl} target="_blank" rel="noopener noreferrer" className={styles.secondaryBtn}>
                  <span>Best Work Link</span>
                  <BsBoxArrowUpRight size={12} />
                </a>
              )}
            </div>
          )}

          {isApp && item.skills?.length > 0 && (
            <div className={styles.fieldGroup}>
              <span className={styles.fieldLabel}>Candidate Skills</span>
              <div className={styles.deptQuickGrid}>
                {item.skills.map((sk) => (
                  <span key={sk} className={styles.metaPill}>
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Pitch or Contact Message */}
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>
              {isApp ? 'Candidate Pitch / Win' : 'Project Brief'}
            </span>
            <div
              style={{
                padding: '13px 14px',
                borderRadius: '12px',
                background: 'var(--bg2)',
                border: '1px solid var(--border)',
                fontSize: '13.5px',
                lineHeight: 1.6,
                whiteSpace: 'pre-wrap',
              }}
            >
              {isApp ? item.pitch : item.message}
            </div>
          </div>

          {/* Private Founder Notes */}
          <div className={styles.fieldGroup}>
            <label htmlFor="triage-notes" className={styles.fieldLabel}>
              Private Founder Notes (internal only)
            </label>
            <textarea
              id="triage-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Interview feedback, salary expectations, next follow-up date..."
              className={styles.textareaField}
              maxLength={1500}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={savingNotes || notes === (item.adminNotes || '')}
                className={styles.secondaryBtn}
              >
                {savingNotes ? 'Saving...' : 'Save Notes'}
              </button>
            </div>
          </div>
        </div>

        <div className={styles.drawerFoot} style={{ justifyContent: 'space-between' }}>
          {confirmDelete ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => onDelete(item._id)}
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
          <button type="button" onClick={onClose} className={styles.secondaryBtn}>
            Done
          </button>
        </div>
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  )
}
