import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion'
import ScrollTrigger from 'gsap/ScrollTrigger'
import {
  BsArrowRight,
  BsCheckCircleFill,
  BsFileEarmarkText,
  BsPlusLg,
  BsUpload,
  BsWhatsapp,
  BsX,
} from 'react-icons/bs'
import api from '../../api/api.js'
import AmbientSaaSIcons from '../../components/ui/AmbientSaaSIcons.jsx'
import CustomSelect from '../../components/CustomSelect/CustomSelect.jsx'
import EyebrowPill from '../../components/ui/EyebrowPill/EyebrowPill.jsx'
import WorksWheel from '../../components/ui/WorksWheel/WorksWheel.jsx'
import YouCanScroll from '../../components/ui/YouCanScroll/YouCanScroll.jsx'
import { useLenis } from '../../hooks/useLenis.js'
import {
  CAREER_DEPARTMENTS as FALLBACK_DEPARTMENTS,
  CAREER_ROLES as FALLBACK_ROLES,
  EXPERIENCE_LEVELS,
} from './careersData.js'
import styles from './Careers.module.css'

const WHATSAPP_NUMBER = '919960240648'
const MAX_RESUME_BYTES = 5 * 1024 * 1024
const ACCEPTED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])
const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/
const URL_RE = /^https?:\/\/.+/i

function resolveRoleSelection(rolesList, deptParam, roleParam) {
  const pool = rolesList?.length ? rolesList : FALLBACK_ROLES
  if (roleParam) {
    const matched = pool.find((r) => r.slug === roleParam)
    if (matched) return matched
  }
  if (deptParam) {
    const matchedDept = pool.find((r) => r.deptId === deptParam)
    if (matchedDept) return matchedDept
  }
  return pool[0]
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      const base64 = result.includes(',') ? result.split(',')[1] : result
      resolve(base64)
    }
    reader.onerror = () => reject(new Error('Could not read the selected file.'))
    reader.readAsDataURL(file)
  })
}

export default function Careers() {
  const lenisRef = useLenis({ duration: 1.1, onScroll: ScrollTrigger.update })
  const reduceMotion = useReducedMotion()
  const [searchParams, setSearchParams] = useSearchParams()

  const [departments, setDepartments] = useState(FALLBACK_DEPARTMENTS)
  const [roles, setRoles] = useState(FALLBACK_ROLES)

  const initialRole = useMemo(
    () => resolveRoleSelection(FALLBACK_ROLES, searchParams.get('track'), searchParams.get('role')),
    // Only seed initial selection from URL params on first mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const [form, setForm] = useState({
    category: initialRole.category,
    roleTitle: initialRole.title,
    fullName: '',
    email: '',
    phone: '',
    city: '',
    experienceLevel: '1-3 Yrs',
    skills: [],
    portfolioUrl: '',
    workSampleUrl: '',
    pitch: '',
  })

  const [skillDraft, setSkillDraft] = useState('')
  const [resumeFile, setResumeFile] = useState(null)
  const [draggingFile, setDraggingFile] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)
  const [submittedApp, setSubmittedApp] = useState(null)

  const inFlight = useRef(false)
  const applyRef = useRef(null)
  const fileInputRef = useRef(null)
  const successRef = useRef(null)

  const rolesForSelectedCategory = useMemo(
    () => roles.filter((r) => r.category === form.category),
    [roles, form.category]
  )

  const selectedDepartment = useMemo(
    () =>
      departments.find((d) => d.category === form.category) ||
      departments[0] ||
      FALLBACK_DEPARTMENTS[0],
    [departments, form.category]
  )

  const selectedRoleObj = useMemo(
    () =>
      roles.find(
        (r) => r.category === form.category && r.title === form.roleTitle
      ) ||
      roles[0] ||
      FALLBACK_ROLES[0],
    [roles, form.category, form.roleTitle]
  )

  const categoryOptions = useMemo(
    () => departments.map((d) => d.category),
    [departments]
  )

  const roleOptions = useMemo(
    () => rolesForSelectedCategory.map((r) => r.title),
    [rolesForSelectedCategory]
  )

  const wheelTracks = useMemo(
    () =>
      departments.map((dept) => ({
        slug: dept.id,
        deptId: dept.id,
        category: dept.category,
        title: dept.label,
        workMode: dept.workMode || 'Remote',
        compensation: dept.compensation,
        previewImg: dept.previewImg,
      })),
    [departments]
  )

  // Hydrate live jobs published in /admin (keeps smooth fallback if offline)
  useEffect(() => {
    let active = true
    const controller = new AbortController()

    api
      .get('/careers/jobs', { signal: controller.signal })
      .then(({ data }) => {
        if (!active || !data?.success) return
        const liveJobs = Array.isArray(data.jobs) ? data.jobs : []
        const liveDepts = Array.isArray(data.departments) ? data.departments : []
        if (!liveJobs.length || !liveDepts.length) return

        setDepartments(liveDepts)
        setRoles(liveJobs)

        const resolved = resolveRoleSelection(
          liveJobs,
          searchParams.get('track'),
          searchParams.get('role')
        )
        setForm((prev) => {
          const stillValid = liveJobs.some(
            (r) => r.category === prev.category && r.title === prev.roleTitle
          )
          if (stillValid) return prev
          return {
            ...prev,
            category: resolved.category,
            roleTitle: resolved.title,
          }
        })
      })
      .catch(() => {
        // Silent fallback to built-in careersData catalog
      })

    return () => {
      active = false
      controller.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (submittedApp && successRef.current) {
      successRef.current.focus()
    }
  }, [submittedApp])

  const syncUrlParams = (deptId, roleSlug) => {
    const next = new URLSearchParams()
    if (deptId && deptId !== 'all') next.set('track', deptId)
    if (roleSlug) next.set('role', roleSlug)
    setSearchParams(next, { replace: true })
  }

  const resolveTrackToRole = (trackOrRole) =>
    roles.find((r) => r.slug === trackOrRole.slug) ||
    roles.find((r) => r.category === trackOrRole.category) ||
    roles[0] ||
    FALLBACK_ROLES[0]

  const handleSpotlightRole = (trackOrRole) => {
    if (!trackOrRole) return
    const targetRole = resolveTrackToRole(trackOrRole)
    setForm((prev) => ({
      ...prev,
      category: targetRole.category,
      roleTitle: targetRole.title,
    }))
    setErrors((prev) => ({ ...prev, category: '', roleTitle: '' }))
    syncUrlParams(targetRole.deptId, targetRole.slug)
  }

  const handleSelectVacancy = (trackOrRole) => {
    const targetRole = resolveTrackToRole(trackOrRole)
    setSubmittedApp(null)
    setSubmitError('')
    setForm((prev) => ({
      ...prev,
      category: targetRole.category,
      roleTitle: targetRole.title,
    }))
    setErrors((prev) => ({ ...prev, category: '', roleTitle: '' }))
    syncUrlParams(targetRole.deptId, targetRole.slug)

    requestAnimationFrame(() => {
      if (!applyRef.current) return
      if (lenisRef.current) {
        lenisRef.current.scrollTo(applyRef.current, { duration: 0.95, offset: -54 })
      } else {
        applyRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    })
  }

  const handleFieldChange = (e) => {
    const { name, value } = e.target
    if (name === 'category') {
      const firstInCat = roles.find((r) => r.category === value)
      setForm((prev) => ({
        ...prev,
        category: value,
        roleTitle: firstInCat ? firstInCat.title : prev.roleTitle,
      }))
      setErrors((prev) => ({ ...prev, category: '', roleTitle: '' }))
      return
    }
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const addSkill = (raw) => {
    const cleaned = String(raw || '').trim().slice(0, 40)
    if (!cleaned) return
    setForm((prev) => {
      if (prev.skills.length >= 10) return prev
      if (prev.skills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
        return prev
      }
      return { ...prev, skills: [...prev.skills, cleaned] }
    })
    setSkillDraft('')
  }

  const removeSkill = (skillToRemove) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }))
  }

  const handleSkillKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addSkill(skillDraft)
    }
  }

  const processResumeFile = async (file) => {
    if (!file) return
    const lowerName = (file.name || '').toLowerCase()
    const validExt =
      lowerName.endsWith('.pdf') ||
      lowerName.endsWith('.doc') ||
      lowerName.endsWith('.docx')

    if (!ACCEPTED_MIME_TYPES.has(file.type) && !validExt) {
      setErrors((prev) => ({
        ...prev,
        resume: 'Only PDF, DOC, or DOCX resume files are supported.',
      }))
      return
    }
    if (file.size > MAX_RESUME_BYTES) {
      setErrors((prev) => ({
        ...prev,
        resume: 'Resume file must be 5 MB or smaller.',
      }))
      return
    }

    const mimeType = ACCEPTED_MIME_TYPES.has(file.type)
      ? file.type
      : lowerName.endsWith('.docx')
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : lowerName.endsWith('.doc')
          ? 'application/msword'
          : 'application/pdf'

    try {
      const base64 = await readFileAsBase64(file)
      setResumeFile({
        fileName: file.name,
        mimeType,
        sizeBytes: file.size,
        base64,
      })
      setErrors((prev) => ({ ...prev, resume: '' }))
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        resume: err.message || 'Unable to process this file.',
      }))
    }
  }

  const handleFileInput = (e) => {
    const file = e.target.files?.[0]
    if (file) processResumeFile(file)
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDraggingFile(false)
    const file = e.dataTransfer?.files?.[0]
    if (file) processResumeFile(file)
  }

  const validateForm = () => {
    const nextErrors = {}
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required'
    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required'
    } else if (!EMAIL_RE.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address'
    }
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 7) {
      nextErrors.phone = 'Enter a valid WhatsApp / phone number'
    }
    if (!form.city.trim()) nextErrors.city = 'City is required'
    if (!form.roleTitle) nextErrors.roleTitle = 'Please select a role'

    if (form.portfolioUrl.trim() && !URL_RE.test(form.portfolioUrl.trim())) {
      nextErrors.portfolioUrl = 'Include http:// or https:// in URL'
    }
    if (form.workSampleUrl.trim() && !URL_RE.test(form.workSampleUrl.trim())) {
      nextErrors.workSampleUrl = 'Include http:// or https:// in URL'
    }
    if (!resumeFile && !form.portfolioUrl.trim()) {
      nextErrors.resume = 'Upload your resume (PDF/DOCX) or add a portfolio/LinkedIn URL'
    }
    if (!form.pitch.trim() || form.pitch.trim().length < 15) {
      nextErrors.pitch = 'Please share a brief note (at least 15 characters)'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const buildWhatsAppUrl = (overrideAppId) => {
    const skillsLine = form.skills.length ? form.skills.join(', ') : 'Shared in resume/portfolio'
    const lines = [
      '*VeltaZ Career Application*',
      `*Role:* ${form.roleTitle} (${form.category})`,
      `*Candidate:* ${form.fullName.trim() || 'Applicant'}`,
      `*Experience:* ${form.experienceLevel}`,
      `*City:* ${form.city.trim() || '—'}`,
      `*Phone:* ${form.phone.trim() || '—'}`,
      form.email.trim() ? `*Email:* ${form.email.trim()}` : '',
      `*Skills:* ${skillsLine}`,
      form.portfolioUrl.trim() ? `*Portfolio / LinkedIn:* ${form.portfolioUrl.trim()}` : '',
      form.workSampleUrl.trim() ? `*Work Sample:* ${form.workSampleUrl.trim()}` : '',
      resumeFile ? `*Resume:* ${resumeFile.fileName} (${overrideAppId ? 'Uploaded on Website' : 'Attaching on WhatsApp'})` : '',
      form.pitch.trim() ? `*Pitch:* ${form.pitch.trim()}` : '',
      overrideAppId ? `*Ref ID:* ${overrideAppId}` : '',
    ].filter(Boolean)

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (inFlight.current) return
    setSubmitError('')

    if (!validateForm()) return

    inFlight.current = true
    setLoading(true)

    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        category: form.category,
        roleTitle: form.roleTitle,
        experienceLevel: form.experienceLevel,
        skills: form.skills,
        portfolioUrl: form.portfolioUrl.trim(),
        workSampleUrl: form.workSampleUrl.trim(),
        pitch: form.pitch.trim(),
        resume: resumeFile || undefined,
        source: searchParams.get('utm_source') || 'linkedin-campaign',
      }

      const { data } = await api.post('/careers', payload)
      setSubmittedApp({
        id: data?.id || 'Submitted',
        message:
          data?.message ||
          'Application received! Our founders review candidates directly within 48 hours.',
        whatsappUrl: buildWhatsAppUrl(data?.id),
      })
    } catch (err) {
      const apiErrors = err?.response?.data?.errors
      if (apiErrors && typeof apiErrors === 'object') {
        setErrors((prev) => ({ ...prev, ...apiErrors }))
      }
      setSubmitError(
        err.userMessage || 'Unable to submit right now. Please try again in a moment.'
      )
    } finally {
      setLoading(false)
      inFlight.current = false
    }
  }

  const resetForm = () => {
    setSubmittedApp(null)
    setSubmitError('')
    setForm((prev) => ({
      ...prev,
      fullName: '',
      email: '',
      phone: '',
      city: '',
      skills: [],
      portfolioUrl: '',
      workSampleUrl: '',
      pitch: '',
    }))
    setResumeFile(null)
    setErrors({})
  }

  return (
    <div className={styles.page}>
      <div className={styles.bg} aria-hidden="true">
        <div className={styles.grid} />
      </div>
      <AmbientSaaSIcons count={2} seed={42} />

      {/* ── FULL-BLEED EDITORIAL WORKSPACE HERO ── */}
      <section className={styles.hero}>
        <img
          src="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497779/career-home_n9hylb.webp"
          alt=""
          aria-hidden="true"
          width={1672}
          height={941}
          fetchPriority="high"
          decoding="async"
          className={styles.heroBgImg}
        />
        <div className={styles.heroScrim} aria-hidden="true" />

        <div className={styles.heroInner}>
          <h1 className={styles.heroHeading} aria-label="Build What Matters.">
            {['Build', 'What'].map((word, idx) => (
              <motion.span
                key={word}
                initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 1.03 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 240,
                  damping: 26,
                  delay: idx * 0.1,
                }}
                className={styles.wordMotionWrap}
              >
                <span className={styles.engraveWord}>{word}</span>
              </motion.span>
            ))}
            <motion.span
              initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 1.03 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                type: 'spring',
                stiffness: 240,
                damping: 26,
                delay: 0.22,
              }}
              className={styles.wordMotionWrap}
            >
              <span className={`${styles.engraveWord} ${styles.engraveBlue}`}>
                Matters.
              </span>
            </motion.span>
          </h1>
        </div>
      </section>

      <section id="open-roles" className={styles.rolesSection}>
        <div className={styles.container}>
          <div className={styles.rolesTopRow}>
            <div className={styles.rolesHeaderBlock}>
              <EyebrowPill variant="blue" text="OPEN POSITIONS" />
              <h2 className={styles.sectionHeading}>Choose Your Craft</h2>
              <p className={styles.rolesDescription}>
                Work directly with our core builders across engineering, content, and growth — paid roles built on real ownership, zero politics.
              </p>
            </div>
          </div>
        </div>

        <WorksWheel
          items={wheelTracks}
          label="VeltaZ '27"
          action="Apply Now"
          resetKey={`tracks-${wheelTracks.length}`}
          onSelectRole={handleSpotlightRole}
          onApplyRole={handleSelectVacancy}
        />
      </section>

      <div className={styles.container}>
        {/* ── MINIMAL EDITORIAL APPLICATION WORKSPACE ── */}
        <section id="apply-panel" ref={applyRef} className={styles.applySection}>
          <div className={styles.applySectionHeader}>
            <EyebrowPill variant="neutral" dot={false} pulse={false} text="DIRECT APPLICATION" />
            <div className={styles.applyHeaderSplit}>
              <h2 className={styles.applySectionTitle}>Ready to Build With Us?</h2>
              <p className={styles.applySectionDesc}>
                Share your resume, link your best work, or forward your profile directly to our team on WhatsApp — zero black-hole forms.
              </p>
            </div>
          </div>

          <div className={styles.applyGrid}>
            {/* Left Compact Animated Role Card */}
            <aside className={styles.briefCard}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedRoleObj.slug}
                  initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className={styles.briefMotionWrap}
                >
                  <div className={styles.briefPreviewWrap}>
                    <img
                      src={selectedDepartment.previewImg}
                      alt={`${selectedDepartment.label} department visual`}
                      loading="lazy"
                      decoding="async"
                      className={styles.briefPreviewImg}
                    />
                    <div className={styles.briefPreviewScrim} aria-hidden="true" />
                    <span className={styles.briefHiringTag}>
                      <span className={styles.briefLiveDot} aria-hidden="true" />
                      <span>Active Role</span>
                    </span>
                  </div>

                  <div className={styles.briefBody}>
                    <div className={styles.briefHeader}>
                      <h3 className={styles.briefTitle}>{selectedRoleObj.title}</h3>
                    </div>

                    <div className={styles.briefSpecsGrid}>
                      <div className={styles.briefSpecCell}>
                        <span>Location</span>
                        <strong>{selectedRoleObj.workMode}</strong>
                      </div>
                      <div className={styles.briefSpecCell}>
                        <span>Compensation</span>
                        <strong>{selectedRoleObj.compensation}</strong>
                      </div>
                    </div>

                    <p className={styles.briefSummary}>{selectedRoleObj.summary}</p>

                    <div className={styles.briefDivider} aria-hidden="true" />

                    <div className={styles.briefBlock}>
                      <span className={styles.briefSubLabel}>What You&apos;ll Own</span>
                      <ul className={styles.briefList}>
                        {selectedRoleObj.responsibilities.map((item, idx) => (
                          <motion.li
                            key={item}
                            initial={reduceMotion ? false : { opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.25,
                              delay: reduceMotion ? 0 : 0.06 + idx * 0.05,
                            }}
                          >
                            <BsCheckCircleFill
                              aria-hidden="true"
                              className={styles.briefBulletIcon}
                            />
                            <span>{item}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>

                    <div className={styles.briefFooterStrip}>
                      <span>Direct Team Review</span>
                      <span>&middot;</span>
                      <span>&lt; 48h Reply</span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </aside>

            {/* Right Clean Minimal Application Form */}
            <div className={styles.formCard}>
              {submittedApp ? (
                <div ref={successRef} tabIndex={-1} className={styles.successState}>
                  <div className={styles.successIconWrap}>
                    <BsCheckCircleFill aria-hidden="true" />
                  </div>
                  <h3 className={styles.successTitle}>
                    Received for {form.roleTitle}
                  </h3>
                  <p className={styles.successDesc}>{submittedApp.message}</p>

                  <div className={styles.successActions}>
                    <a
                      href={submittedApp.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.waActionBtn}
                    >
                      <BsWhatsapp aria-hidden="true" />
                      <span>Send Summary on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      className={styles.secondaryActionBtn}
                    >
                      Apply for Another Role
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className={styles.form} noValidate>
                  <div className={styles.formTitleRow}>
                    <h3 className={styles.formHeading}>Apply Directly</h3>
                    <span className={styles.formSubHint}>Takes ~90 seconds</span>
                  </div>

                  {/* Department & Role */}
                  <div className={styles.fieldGrid2}>
                    <div className={styles.fieldGroup}>
                      <label htmlFor="career-category" className={styles.label}>
                        Department
                      </label>
                      <CustomSelect
                        id="career-category"
                        name="category"
                        value={form.category}
                        onChange={handleFieldChange}
                        options={categoryOptions}
                        error={Boolean(errors.category)}
                        required
                      />
                      {errors.category && (
                        <span className={styles.errorText}>{errors.category}</span>
                      )}
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor="career-role" className={styles.label}>
                        Role
                      </label>
                      <CustomSelect
                        id="career-role"
                        name="roleTitle"
                        value={form.roleTitle}
                        onChange={handleFieldChange}
                        options={roleOptions}
                        error={Boolean(errors.roleTitle)}
                        required
                      />
                      {errors.roleTitle && (
                        <span className={styles.errorText}>{errors.roleTitle}</span>
                      )}
                    </div>
                  </div>

                  {/* Name & Email */}
                  <div className={styles.fieldGrid2}>
                    <div className={styles.fieldGroup}>
                      <label htmlFor="career-name" className={styles.label}>
                        Full Name *
                      </label>
                      <input
                        id="career-name"
                        name="fullName"
                        type="text"
                        value={form.fullName}
                        onChange={handleFieldChange}
                        placeholder="Aarav Sharma"
                        className={`${styles.input} ${errors.fullName ? styles.inputError : ''}`}
                      />
                      {errors.fullName && (
                        <span className={styles.errorText}>{errors.fullName}</span>
                      )}
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor="career-email" className={styles.label}>
                        Email *
                      </label>
                      <input
                        id="career-email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleFieldChange}
                        placeholder="you@domain.com"
                        className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                      />
                      {errors.email && (
                        <span className={styles.errorText}>{errors.email}</span>
                      )}
                    </div>
                  </div>

                  {/* WhatsApp & City */}
                  <div className={styles.fieldGrid2}>
                    <div className={styles.fieldGroup}>
                      <label htmlFor="career-phone" className={styles.label}>
                        WhatsApp / Phone *
                      </label>
                      <input
                        id="career-phone"
                        name="phone"
                        type="tel"
                        value={form.phone}
                        onChange={handleFieldChange}
                        placeholder="+91 98XXXXXXXX"
                        className={`${styles.input} ${errors.phone ? styles.inputError : ''}`}
                      />
                      {errors.phone && (
                        <span className={styles.errorText}>{errors.phone}</span>
                      )}
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor="career-city" className={styles.label}>
                        City *
                      </label>
                      <input
                        id="career-city"
                        name="city"
                        type="text"
                        value={form.city}
                        onChange={handleFieldChange}
                        placeholder="Pune, Bengaluru, Remote"
                        className={`${styles.input} ${errors.city ? styles.inputError : ''}`}
                      />
                      {errors.city && (
                        <span className={styles.errorText}>{errors.city}</span>
                      )}
                    </div>
                  </div>

                  {/* Experience */}
                  <div className={styles.fieldGroup}>
                    <span className={styles.label}>Experience</span>
                    <div className={styles.expChipsRow} role="radiogroup" aria-label="Experience level">
                      {EXPERIENCE_LEVELS.map((lvl) => {
                        const active = form.experienceLevel === lvl
                        return (
                          <button
                            key={lvl}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() =>
                              setForm((prev) => ({ ...prev, experienceLevel: lvl }))
                            }
                            className={`${styles.expChip} ${active ? styles.expChipActive : ''}`}
                          >
                            {lvl}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Skills */}
                  <div className={styles.fieldGroup}>
                    <label htmlFor="career-skills-input" className={styles.label}>
                      Skills &amp; Tools
                    </label>
                    <div className={styles.skillInputWrap}>
                      <input
                        id="career-skills-input"
                        type="text"
                        value={skillDraft}
                        onChange={(e) => setSkillDraft(e.target.value)}
                        onKeyDown={handleSkillKeyDown}
                        placeholder="Add skill & press Enter"
                        className={styles.input}
                      />
                      <button
                        type="button"
                        onClick={() => addSkill(skillDraft)}
                        className={styles.addSkillBtn}
                        aria-label="Add skill"
                      >
                        <BsPlusLg aria-hidden="true" />
                      </button>
                    </div>

                    {form.skills.length > 0 && (
                      <div className={styles.activeSkillsRow}>
                        {form.skills.map((sk) => (
                          <span key={sk} className={styles.activeSkillChip}>
                            <span>{sk}</span>
                            <button
                              type="button"
                              onClick={() => removeSkill(sk)}
                              aria-label={`Remove ${sk}`}
                            >
                              <BsX aria-hidden="true" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    <div className={styles.suggestedSkillsRow}>
                      {selectedRoleObj.suggestedSkills.map((sk) => {
                        const already = form.skills.some(
                          (s) => s.toLowerCase() === sk.toLowerCase()
                        )
                        return (
                          <button
                            key={sk}
                            type="button"
                            disabled={already}
                            onClick={() => addSkill(sk)}
                            className={`${styles.suggestChip} ${already ? styles.suggestChipAdded : ''}`}
                          >
                            {already ? '✓ ' : '+ '}
                            {sk}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Portfolio + Work Sample */}
                  <div className={styles.fieldGrid2}>
                    <div className={styles.fieldGroup}>
                      <label htmlFor="career-portfolio" className={styles.label}>
                        Portfolio / LinkedIn / GitHub
                      </label>
                      <input
                        id="career-portfolio"
                        name="portfolioUrl"
                        type="url"
                        value={form.portfolioUrl}
                        onChange={handleFieldChange}
                        placeholder="https://..."
                        className={`${styles.input} ${errors.portfolioUrl ? styles.inputError : ''}`}
                      />
                      {errors.portfolioUrl && (
                        <span className={styles.errorText}>{errors.portfolioUrl}</span>
                      )}
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor="career-sample" className={styles.label}>
                        Best Work Link <span className={styles.optionalMute}>(optional)</span>
                      </label>
                      <input
                        id="career-sample"
                        name="workSampleUrl"
                        type="url"
                        value={form.workSampleUrl}
                        onChange={handleFieldChange}
                        placeholder="https://..."
                        className={`${styles.input} ${errors.workSampleUrl ? styles.inputError : ''}`}
                      />
                      {errors.workSampleUrl && (
                        <span className={styles.errorText}>{errors.workSampleUrl}</span>
                      )}
                    </div>
                  </div>

                  {/* Resume Upload */}
                  <div className={styles.fieldGroup}>
                    <span className={styles.label}>Resume / CV</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleFileInput}
                      className={styles.hiddenFileInput}
                    />

                    {resumeFile ? (
                      <div className={styles.uploadedFileBar}>
                        <div className={styles.uploadedFileMeta}>
                          <BsFileEarmarkText aria-hidden="true" className={styles.fileIcon} />
                          <div>
                            <strong className={styles.fileName}>{resumeFile.fileName}</strong>
                            <span className={styles.fileSize}>
                              {Math.max(1, Math.round(resumeFile.sizeBytes / 1024))} KB
                            </span>
                          </div>
                        </div>
                        <div className={styles.uploadedFileActions}>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className={styles.replaceFileBtn}
                          >
                            Replace
                          </button>
                          <button
                            type="button"
                            onClick={() => setResumeFile(null)}
                            className={styles.removeFileBtn}
                            aria-label="Remove resume file"
                          >
                            <BsX aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            fileInputRef.current?.click()
                          }
                        }}
                        onDragOver={(e) => {
                          e.preventDefault()
                          setDraggingFile(true)
                        }}
                        onDragLeave={() => setDraggingFile(false)}
                        onDrop={handleDrop}
                        className={`${styles.dropzone} ${draggingFile ? styles.dropzoneActive : ''} ${errors.resume ? styles.dropzoneError : ''
                          }`}
                      >
                        <BsUpload aria-hidden="true" className={styles.dropIcon} />
                        <p className={styles.dropTitle}>
                          Attach PDF or DOCX <span className={styles.optionalMute}>(max 5 MB)</span>
                        </p>
                      </div>
                    )}
                    {errors.resume && (
                      <span className={styles.errorText}>{errors.resume}</span>
                    )}
                  </div>

                  {/* Highlight Note */}
                  <div className={styles.fieldGroup}>
                    <div className={styles.pitchLabelRow}>
                      <label htmlFor="career-pitch" className={styles.label}>
                        One Win or Project You&apos;re Proud Of *
                      </label>
                      <span className={styles.charCount}>{form.pitch.length}/1200</span>
                    </div>
                    <textarea
                      id="career-pitch"
                      name="pitch"
                      rows={3}
                      maxLength={1200}
                      value={form.pitch}
                      onChange={handleFieldChange}
                      placeholder="Short note on what you built, edited, or scaled."
                      className={`${styles.textarea} ${errors.pitch ? styles.inputError : ''}`}
                    />
                    {errors.pitch && (
                      <span className={styles.errorText}>{errors.pitch}</span>
                    )}
                  </div>

                  {submitError && (
                    <div className={styles.submitErrorBox} role="alert">
                      {submitError}
                    </div>
                  )}

                  {/* Clean Actions */}
                  <div className={styles.submitRow}>
                    <button
                      type="submit"
                      disabled={loading}
                      className={styles.primaryGoldBtn}
                    >
                      <span>{loading ? 'Submitting...' : 'Submit Application'}</span>
                      {!loading && <BsArrowRight aria-hidden="true" />}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* ── CLOSING KINETIC TYPOGRAPHY SECTION (After Application Form) ── */}
        <YouCanScroll />
      </div>
    </div>
  )
}
