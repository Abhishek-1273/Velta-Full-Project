import { useEffect, useState } from 'react'
import { m as motion, useReducedMotion } from 'framer-motion'
import { BsChevronDown, BsChevronRight, BsPlusLg, BsTrash, BsX } from 'react-icons/bs'
import CustomSelect from '../../components/CustomSelect/CustomSelect.jsx'
import styles from './Admin.module.css'

const WORK_MODES = ['Remote', 'Hybrid', 'On-Site']
const EMPLOYMENT_TYPES = [
  'Paid · Full-Time',
  'Paid · Part-Time',
  'Paid · Internship',
  'Contract / Project',
]

function parseSalaryString(comp = '') {
  const nums = []
  const re = /(\d+(?:\.\d+)?)\s*(k|l|lac|lakh)?/gi
  const cleaned = String(comp).replace(/,/g, '')
  let m
  while ((m = re.exec(cleaned)) !== null) {
    const val = Number(m[1])
    const unit = (m[2] || '').toLowerCase()
    if (!Number.isFinite(val) || val <= 0) continue
    if (unit === 'l' || unit === 'lac' || unit === 'lakh') nums.push(String(Math.round(val * 100)))
    else if (unit === 'k') nums.push(String(Math.round(val)))
    else if (val >= 1000) nums.push(String(Math.round(val / 1000)))
    else nums.push(String(Math.round(val)))
  }
  return {
    minSalaryK: nums[0] || '25',
    maxSalaryK: nums[1] || '',
    hasIncentives: /incentive/i.test(comp),
  }
}

function formatSalaryString(minK, maxK, hasIncentives) {
  const minNum = Number(minK)
  const maxNum = Number(maxK)
  if (!Number.isFinite(minNum) || minNum <= 0) return ''
  let base = `₹${minNum}k`
  if (Number.isFinite(maxNum) && maxNum > minNum) {
    base = `₹${minNum}k – ₹${maxNum}k`
  }
  const full = `${base} / mo`
  return hasIncentives ? `${full} + Incentives` : full
}

const EMPTY_JOB = {
  title: '',
  category: 'Web Development',
  workMode: 'Remote',
  employmentType: 'Paid · Full-Time',
  minSalaryK: '25',
  maxSalaryK: '50',
  hasIncentives: false,
  summary: '',
  responsibilities: [''],
  suggestedSkills: [],
  isActive: true,
}

function buildInitialForm(job, departmentsCatalog = []) {
  if (!job) {
    return {
      ...EMPTY_JOB,
      category: departmentsCatalog[0]?.category || 'Web Development',
    }
  }
  const parsedSalary = parseSalaryString(job.compensation || '')
  return {
    title: job.title || '',
    category: job.category || departmentsCatalog[0]?.category || 'Web Development',
    workMode: WORK_MODES.includes(job.workMode) ? job.workMode : 'Remote',
    employmentType: EMPLOYMENT_TYPES.includes(job.employmentType)
      ? job.employmentType
      : 'Paid · Full-Time',
    minSalaryK: parsedSalary.minSalaryK,
    maxSalaryK: parsedSalary.maxSalaryK,
    hasIncentives: parsedSalary.hasIncentives,
    summary: job.summary || '',
    responsibilities: job.responsibilities?.length ? [...job.responsibilities] : [''],
    suggestedSkills: job.suggestedSkills?.length ? [...job.suggestedSkills] : [],
    isActive: job.isActive !== false,
  }
}

export default function JobEditorModal({
  isOpen,
  job,
  departmentsCatalog = [],
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => buildInitialForm(job, departmentsCatalog))
  const [skillDraft, setSkillDraft] = useState('')
  const [showDetails, setShowDetails] = useState(() => !job)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (!isOpen) return
    setForm(buildInitialForm(job, departmentsCatalog))
    setShowDetails(!job)
    setSkillDraft('')
    setError('')
  }, [isOpen, job, departmentsCatalog])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [isOpen, onClose])

  const matchedDept = departmentsCatalog.find(
    (d) => d.category.toLowerCase() === form.category.trim().toLowerCase()
  )

  const formattedSalary = formatSalaryString(
    form.minSalaryK,
    form.maxSalaryK,
    form.hasIncentives
  )

  const updateResponsibility = (idx, val) => {
    setForm((prev) => {
      const next = [...prev.responsibilities]
      next[idx] = val.slice(0, 150)
      return { ...prev, responsibilities: next }
    })
  }

  const addResponsibility = () => {
    setForm((prev) => {
      if (prev.responsibilities.length >= 6) return prev
      return { ...prev, responsibilities: [...prev.responsibilities, ''] }
    })
  }

  const removeResponsibility = (idx) => {
    setForm((prev) => {
      const next = prev.responsibilities.filter((_, i) => i !== idx)
      return { ...prev, responsibilities: next.length ? next : [''] }
    })
  }

  const addSkill = (raw) => {
    const clean = String(raw || '').trim().slice(0, 40)
    if (!clean) return
    setForm((prev) => {
      if (prev.suggestedSkills.length >= 12) return prev
      if (prev.suggestedSkills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
        return prev
      }
      return { ...prev, suggestedSkills: [...prev.suggestedSkills, clean] }
    })
    setSkillDraft('')
  }

  const removeSkill = (sk) => {
    setForm((prev) => ({
      ...prev,
      suggestedSkills: prev.suggestedSkills.filter((s) => s !== sk),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const cleanTitle = form.title.trim()
    const cleanSummary = form.summary.trim()
    const cleanBullets = form.responsibilities.map((r) => r.trim()).filter(Boolean)
    const minNum = Number(form.minSalaryK)
    const maxNum = form.maxSalaryK ? Number(form.maxSalaryK) : 0

    if (cleanTitle.length < 3 || cleanTitle.length > 100) {
      return setError('Role title must be 3–100 characters.')
    }
    if (!matchedDept) {
      return setError('Select a valid VeltaZ department.')
    }
    if (!Number.isFinite(minNum) || minNum < 1 || minNum > 999) {
      return setError('Enter a valid minimum salary in ₹k (e.g. 25 for ₹25k).')
    }
    if (form.maxSalaryK && (!Number.isFinite(maxNum) || maxNum < minNum || maxNum > 999)) {
      return setError('Maximum salary must be equal to or greater than minimum salary.')
    }
    if (cleanSummary.length < 15 || cleanSummary.length > 260) {
      return setError('Role summary must be 15–260 characters.')
    }
    if (!cleanBullets.length) {
      setShowDetails(true)
      return setError('Add at least 1 "What They\'ll Own" bullet point.')
    }

    setSaving(true)
    setError('')
    try {
      await onSave({
        title: cleanTitle,
        category: matchedDept.category,
        deptId: matchedDept.id,
        workMode: form.workMode,
        employmentType: form.employmentType,
        compensation: formattedSalary,
        summary: cleanSummary,
        responsibilities: cleanBullets,
        suggestedSkills: form.suggestedSkills,
        isActive: form.isActive,
      })
      onClose()
    } catch (err) {
      setError(err?.userMessage || err?.message || 'Unable to save job.')
    } finally {
      setSaving(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className={styles.modalBackdrop}>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close role editor"
        className={styles.modalScrimBtn}
        onClick={onClose}
      />
      <motion.div
        className={styles.modalPanel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-editor-title"
        initial={reduceMotion ? false : { y: 12 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className={styles.drawerHead}>
          <div>
            <span className={styles.brandSub}>{job ? 'EDIT OPENING' : 'NEW OPENING'}</span>
            <h2 id="job-editor-title" className={styles.pageTitle} style={{ marginTop: '2px' }}>
              {job ? job.title : 'Post New Career Role'}
            </h2>
          </div>
          <button type="button" onClick={onClose} className={styles.iconBtn} aria-label="Close modal">
            <BsX size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flex: 1 }}>
          <div className={`${styles.drawerBody} ${styles.compactDrawerBody}`}>
            {error && (
              <div className={styles.errorBox} role="alert">
                {error}
              </div>
            )}

            {/* Title & Compact Department */}
            <div className={styles.formGrid2}>
              <div className={styles.fieldGroup}>
                <label htmlFor="job-title" className={styles.fieldLabel}>Role Title *</label>
                <input
                  id="job-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Next.js SaaS Engineer"
                  maxLength={100}
                  className={styles.inputField}
                  required
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="job-category" className={styles.fieldLabel}>Department *</label>
                <CustomSelect
                  compact
                  id="job-category"
                  name="category"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value || p.category }))}
                  placeholder=""
                  options={departmentsCatalog.map((d) => d.category)}
                  required
                />
              </div>
            </div>

            {/* Monthly Salary + Mode & Type 2-Col Compact Controls */}
            <div className={styles.fieldGroup}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span className={styles.fieldLabel}>Salary (₹k / mo) *</span>
                {formattedSalary && (
                  <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent)' }}>
                    {formattedSalary}
                  </span>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '8px', alignItems: 'center' }}>
                <input
                  aria-label="Minimum monthly salary in thousands"
                  type="number"
                  min={1}
                  max={999}
                  value={form.minSalaryK}
                  onChange={(e) => setForm((p) => ({ ...p, minSalaryK: e.target.value }))}
                  placeholder="Min"
                  className={styles.inputField}
                  required
                />
                <input
                  aria-label="Maximum monthly salary in thousands"
                  type="number"
                  min={1}
                  max={999}
                  value={form.maxSalaryK}
                  onChange={(e) => setForm((p) => ({ ...p, maxSalaryK: e.target.value }))}
                  placeholder="Max"
                  className={styles.inputField}
                />
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, hasIncentives: !p.hasIncentives }))}
                  className={`${styles.chipBtn} ${form.hasIncentives ? styles.chipBtnActive : ''}`}
                  style={{ border: '1px solid var(--border)' }}
                >
                  + Inc
                </button>
              </div>
            </div>

            <div className={styles.formGrid2Compact}>
              <div className={styles.fieldGroup}>
                <label htmlFor="job-mode" className={styles.fieldLabel}>Work Mode</label>
                <CustomSelect
                  compact
                  id="job-mode"
                  name="workMode"
                  value={form.workMode}
                  onChange={(e) => setForm((p) => ({ ...p, workMode: e.target.value || p.workMode }))}
                  options={WORK_MODES}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="job-type" className={styles.fieldLabel}>Type</label>
                <CustomSelect
                  compact
                  id="job-type"
                  name="employmentType"
                  value={form.employmentType}
                  onChange={(e) => setForm((p) => ({ ...p, employmentType: e.target.value || p.employmentType }))}
                  options={EMPLOYMENT_TYPES}
                />
              </div>
            </div>

            {/* Summary */}
            <div className={styles.fieldGroup}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="job-summary" className={styles.fieldLabel}>Summary *</label>
                <span style={{ fontSize: '10.5px', color: 'var(--text2)', fontFamily: 'var(--font-mono)' }}>
                  {form.summary.length}/260
                </span>
              </div>
              <textarea
                id="job-summary"
                rows={3}
                value={form.summary}
                onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                placeholder="1–2 crisp lines describing role ownership."
                className={styles.textareaField}
                maxLength={260}
                required
              />
            </div>

            {/* Expandable Details (Responsibilities & Skills) */}
            <button
              type="button"
              onClick={() => setShowDetails((v) => !v)}
              aria-expanded={showDetails}
              className={styles.editorAccordionBtn}
            >
              <span>
                Responsibilities ({form.responsibilities.filter((r) => r.trim()).length}) &amp; Skills ({form.suggestedSkills.length})
              </span>
              {showDetails ? <BsChevronDown size={13} /> : <BsChevronRight size={13} />}
            </button>

            {showDetails && (
              <div className={styles.editorAccordionBody}>
                <div className={styles.fieldGroup}>
                  <span className={styles.fieldLabel}>What They&apos;ll Own (1–6 bullets) *</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                    {form.responsibilities.map((item, idx) => (
                      <div key={idx} className={styles.listEditorRow}>
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => updateResponsibility(idx, e.target.value)}
                          placeholder={`Bullet #${idx + 1}`}
                          maxLength={150}
                          className={styles.inputField}
                        />
                        <button
                          type="button"
                          onClick={() => removeResponsibility(idx)}
                          className={styles.iconBtn}
                          aria-label="Remove responsibility"
                        >
                          <BsTrash size={13} />
                        </button>
                      </div>
                    ))}
                    {form.responsibilities.length < 6 && (
                      <button type="button" onClick={addResponsibility} className={styles.secondaryBtn} style={{ alignSelf: 'flex-start', padding: '6px 11px', fontSize: '12px' }}>
                        <BsPlusLg size={11} />
                        <span>Add Bullet</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="job-skills" className={styles.fieldLabel}>Suggested Skills</label>
                  <div className={styles.listEditorRow}>
                    <input
                      id="job-skills"
                      type="text"
                      value={skillDraft}
                      onChange={(e) => setSkillDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ',') {
                          e.preventDefault()
                          addSkill(skillDraft)
                        }
                      }}
                      placeholder="Add skill & press Enter"
                      className={styles.inputField}
                    />
                    <button type="button" onClick={() => addSkill(skillDraft)} className={styles.secondaryBtn} style={{ padding: '7px 12px', fontSize: '12px' }}>
                      Add
                    </button>
                  </div>
                  {form.suggestedSkills.length > 0 && (
                    <div className={styles.deptQuickGrid} style={{ marginTop: '4px' }}>
                      {form.suggestedSkills.map((sk) => (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => removeSkill(sk)}
                          className={`${styles.chipBtn} ${styles.chipBtnActive}`}
                          title="Click to remove"
                        >
                          <span>{sk}</span>
                          <BsX size={14} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className={styles.drawerFoot} style={{ justifyContent: 'space-between' }}>
            <button
              type="button"
              role="switch"
              aria-checked={form.isActive}
              onClick={() => setForm((p) => ({ ...p, isActive: !p.isActive }))}
              className={`${styles.switchBtn} ${form.isActive ? styles.switchBtnActive : ''}`}
            >
              <span className={styles.switchTrack} aria-hidden="true">
                <span className={styles.switchThumb} />
              </span>
              <span>{form.isActive ? 'Live' : 'Paused'}</span>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button type="button" onClick={onClose} className={styles.secondaryBtn}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={styles.goldBtn}>
                {saving ? 'Saving...' : job ? 'Save Changes' : 'Publish Role'}
              </button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
