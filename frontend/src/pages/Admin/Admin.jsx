import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  BsArrowLeft,
  BsBoxArrowRight,
  BsBoxArrowUpRight,
  BsPlusLg,
  BsSearch,
} from 'react-icons/bs'
import { toast, Toaster } from 'sonner'
import api from '../../api/api.js'
import ErrorBoundary from '../../components/ErrorBoundary/ErrorBoundary.jsx'
import ThemeToggle from '../../components/Theme/ThemeToggle.jsx'
import { useTheme } from '../../context/ThemeContext.jsx'
import AdminAuthCard from './AdminAuthCard.jsx'
import AdminCommandPalette from './AdminCommandPalette.jsx'
import JobDetailModal from './JobDetailModal.jsx'
import JobEditorModal from './JobEditorModal.jsx'
import TriageDrawer from './TriageDrawer.jsx'
import OverviewPanel from './panels/OverviewPanel.jsx'
import JobsPanel from './panels/JobsPanel.jsx'
import ApplicationsPanel from './panels/ApplicationsPanel.jsx'
import ContactsPanel from './panels/ContactsPanel.jsx'
import SecurityPanel from './panels/SecurityPanel.jsx'
import { TABS } from './adminConfig.js'
import { useAdminAuth } from './hooks/useAdminAuth.js'
import { useAdminData } from './hooks/useAdminData.js'
import { useAdminShortcuts } from './hooks/useAdminShortcuts.js'
import styles from './Admin.module.css'

function AdminInner() {
  const { toggle: toggleTheme } = useTheme()
  const [searchParams, setSearchParams] = useSearchParams()
  const rawTab = searchParams.get('tab') || 'overview'
  const activeTab = TABS.some((t) => t.id === rawTab) ? rawTab : 'overview'


  // Auth state
  const { authChecking, user, setUser, setupStatus, isAdmin } = useAdminAuth()

  // Dashboard data, filters, loaders and derived lists
  const {
    overview, departmentsCatalog, jobs, setJobs, jobsLoading,
    applications, setApplications, appCounts, appsLoading,
    contacts, setContacts, contactCounts, contactsLoading,
    jobSearch, setJobSearch, jobDeptFilter, setJobDeptFilter, jobStatusFilter, setJobStatusFilter,
    appSearch, setAppSearch, appStatusFilter, setAppStatusFilter, appDeptFilter, setAppDeptFilter, appExpFilter, setAppExpFilter,
    contactSearch, setContactSearch, contactStatusFilter, setContactStatusFilter, contactTypeFilter, setContactTypeFilter,
    loadOverview, loadJobs, loadApplications, loadContacts,
    allDepartmentNames, filteredJobs, deptImgMap, groupedJobs,
  } = useAdminData(isAdmin)

  // Modals & Drawers
  const [cmdOpen, setCmdOpen] = useState(false)
  const [selectedJob, setSelectedJob] = useState(null)
  const [jobModalState, setJobModalState] = useState({ open: false, job: null })
  const [selectedApp, setSelectedApp] = useState(null)
  const [selectedContact, setSelectedContact] = useState(null)

  // Security tab form
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [pwSaving, setPwSaving] = useState(false)

  const searchInputRef = useRef(null)

  // Lock background Admin scroll whenever any modal, drawer, or palette overlay is open
  const hasOverlayOpen = Boolean(
    selectedJob || jobModalState.open || selectedApp || selectedContact || cmdOpen
  )
  useEffect(() => {
    if (!hasOverlayOpen) return undefined
    const htmlEl = document.documentElement
    const bodyEl = document.body
    const prevHtmlOverflow = htmlEl.style.overflow
    const prevBodyOverflow = bodyEl.style.overflow
    htmlEl.style.overflow = 'hidden'
    bodyEl.style.overflow = 'hidden'
    return () => {
      htmlEl.style.overflow = prevHtmlOverflow
      bodyEl.style.overflow = prevBodyOverflow
    }
  }, [hasOverlayOpen])

  const togglePalette = useCallback(() => setCmdOpen((prev) => !prev), [])
  useAdminShortcuts({ onTogglePalette: togglePalette, searchInputRef })

  const setTab = (nextTab) => {
    setSearchParams({ tab: nextTab }, { replace: true })
  }

  // ── Mutations ──────────────────────────────────────────────────

  const handleSaveJob = async (payload) => {
    if (jobModalState.job?._id) {
      const { data } = await api.patch(`/admin/jobs/${jobModalState.job._id}`, payload)
      if (data?.job) {
        setJobs((prev) => prev.map((j) => (j._id === data.job._id ? { ...j, ...data.job } : j)))
        toast.success(`Updated "${data.job.title}"`)
        loadOverview()
      }
    } else {
      const { data } = await api.post('/admin/jobs', payload)
      if (data?.job) {
        setJobs((prev) => [...prev, { ...data.job, applicantCount: 0 }])
        toast.success(`Published "${data.job.title}" to /careers`)
        loadOverview()
      }
    }
  }

  const handleToggleJobActive = async (job) => {
    const nextActive = !job.isActive
    setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, isActive: nextActive } : j)))
    if (selectedJob?._id === job._id) {
      setSelectedJob((prev) => (prev ? { ...prev, isActive: nextActive } : prev))
    }
    try {
      await api.patch(`/admin/jobs/${job._id}`, { isActive: nextActive })
      toast.success(nextActive ? `"${job.title}" is now live on /careers` : `"${job.title}" paused`)
      loadOverview()
    } catch (err) {
      setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, isActive: !nextActive } : j)))
      if (selectedJob?._id === job._id) {
        setSelectedJob((prev) => (prev ? { ...prev, isActive: !nextActive } : prev))
      }
      toast.error(err.userMessage || 'Failed to update job visibility')
    }
  }

  const handleDeleteJob = async (job) => {
    try {
      await api.delete(`/admin/jobs/${job._id}`)
      setJobs((prev) => prev.filter((j) => j._id !== job._id))
      if (selectedJob?._id === job._id) setSelectedJob(null)
      toast.success(`Deleted "${job.title}"`)
      loadOverview()
    } catch (err) {
      toast.error(err.userMessage || 'Unable to delete job')
    }
  }

  const handleRestoreDefaults = async () => {
    try {
      const { data } = await api.post('/admin/jobs/seed-defaults')
      toast.success(data?.message || 'Defaults checked')
      await loadJobs()
      await loadOverview()
    } catch (err) {
      toast.error(err.userMessage || 'Unable to restore defaults')
    }
  }

  const handleUpdateApplication = async (id, patch) => {
    const prevApps = applications
    const prevSelected = selectedApp
    if (patch.status) {
      setApplications((curr) => curr.map((a) => (a._id === id ? { ...a, ...patch } : a)))
      if (selectedApp?._id === id) setSelectedApp((s) => (s ? { ...s, ...patch } : s))
    }

    try {
      const { data } = await api.patch(`/admin/applications/${id}`, patch)
      if (data?.application) {
        setApplications((curr) => curr.map((a) => (a._id === id ? data.application : a)))
        if (selectedApp?._id === id) setSelectedApp(data.application)
        toast.success(patch.status ? `Moved to ${patch.status}` : 'Notes saved')
        loadApplications()
        loadOverview()
      }
    } catch (err) {
      setApplications(prevApps)
      setSelectedApp(prevSelected)
      toast.error(err.userMessage || 'Unable to update application')
    }
  }

  const handleDeleteApplication = async (id) => {
    try {
      await api.delete(`/admin/applications/${id}`)
      setApplications((curr) => curr.filter((a) => a._id !== id))
      setSelectedApp(null)
      toast.success('Application deleted')
      loadApplications()
      loadOverview()
    } catch (err) {
      toast.error(err.userMessage || 'Unable to delete application')
    }
  }

  const handleUpdateContact = async (id, patch) => {
    const prevContacts = contacts
    const prevSelected = selectedContact
    if (patch.status) {
      setContacts((curr) => curr.map((c) => (c._id === id ? { ...c, ...patch } : c)))
      if (selectedContact?._id === id) setSelectedContact((s) => (s ? { ...s, ...patch } : s))
    }

    try {
      const { data } = await api.patch(`/admin/contacts/${id}`, patch)
      if (data?.contact) {
        setContacts((curr) => curr.map((c) => (c._id === id ? data.contact : c)))
        if (selectedContact?._id === id) setSelectedContact(data.contact)
        toast.success(patch.status ? `Lead marked as ${patch.status}` : 'Notes saved')
        loadContacts()
        loadOverview()
      }
    } catch (err) {
      setContacts(prevContacts)
      setSelectedContact(prevSelected)
      toast.error(err.userMessage || 'Unable to update lead')
    }
  }

  const handleDeleteContact = async (id) => {
    try {
      await api.delete(`/admin/contacts/${id}`)
      setContacts((curr) => curr.filter((c) => c._id !== id))
      setSelectedContact(null)
      toast.success('Lead deleted')
      loadContacts()
      loadOverview()
    } catch (err) {
      toast.error(err.userMessage || 'Unable to delete lead')
    }
  }

  const handleSignout = async () => {
    try {
      await api.post('/auth/signout')
    } catch {
      // Clear local state regardless
    }
    setUser(null)
    toast.success('Signed out')
  }

  const handleSignoutAll = async () => {
    try {
      await api.post('/auth/signout-all')
      setUser(null)
      toast.success('All active sessions revoked')
    } catch (err) {
      toast.error(err.userMessage || 'Unable to revoke sessions')
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (!pwForm.currentPassword || !pwForm.newPassword) {
      return toast.error('Fill all password fields')
    }
    if (pwForm.newPassword.length < 10) {
      return toast.error('New password must be at least 10 characters')
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return toast.error('New passwords do not match')
    }
    setPwSaving(true)
    try {
      const { data } = await api.post('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      })
      toast.success(data?.message || 'Password updated cleanly')
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.userMessage || 'Failed to update password')
    } finally {
      setPwSaving(false)
    }
  }

  // ── Loading / Auth Screens ─────────────────────────────────────

  if (authChecking) {
    return (
      <div className={styles.adminShellNoSidebar}>
        <div className={styles.authCard}>
          <div className={styles.skeletonCard} style={{ height: '38px' }} />
          <div className={styles.skeletonCard} style={{ height: '140px' }} />
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <AdminAuthCard
        setupStatus={setupStatus}
        currentUser={user}
        onAuthenticated={(authedUser) => {
          setUser(authedUser)
          toast.success(`Welcome back, ${authedUser.name}`)
        }}
        onSignout={handleSignout}
      />
    )
  }

  const activeJobsCount = jobs.filter((j) => j.isActive).length
  const pausedJobsCount = jobs.length - activeJobsCount
  const tabMeta = {
    overview: { title: 'Founder Overview', sub: 'VeltaZ live operations across hiring and client leads.' },
    jobs: { title: 'Jobs & Roles CMS', sub: 'Create, edit, pause, or update salaries — updates /careers instantly.' },
    applications: { title: 'Candidate Triage', sub: 'Inspect pitches, open resumes, and move applicants in 30 seconds.' },
    contacts: { title: 'Contact Leads', sub: 'Review project enquiries from /contact and track follow-ups.' },
    security: { title: 'Account & Security', sub: 'Manage your founder credentials and active JWT sessions.' },
  }[activeTab]

  return (
    <div className={styles.adminShell}>
      {/* Persistent Desktop Sidebar */}
      <aside className={styles.sidebar} aria-label="Admin Navigation">
        <div className={styles.brandBlock}>
          <div className={styles.brandLeft}>
            <span className={styles.brandOrb}>
              <img src="/logo/logo-only.webp?v=3" alt="VeltaZ" className={styles.brandOrbImg} />
            </span>
            <div className={styles.brandTextWrap}>
              <img
                src="/logo/logo-text.png?v=3"
                alt="VeltaZ"
                width={108}
                height={36}
                className={styles.brandWordmark}
              />
              <span className={styles.brandSub}>Founder OS</span>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <div className={styles.sidebarSectionLabel}>Workspace</div>

        <nav className={styles.navList}>
          {TABS.map((t) => {
            const Icon = t.icon
            const isActive = activeTab === t.id
            let badge = null
            let alert = false
            if (t.id === 'jobs') badge = activeJobsCount
            if (t.id === 'applications') {
              badge = appCounts.new > 0 ? `${appCounts.new} new` : appCounts.all
              alert = appCounts.new > 0
            }
            if (t.id === 'contacts') {
              badge = contactCounts.new > 0 ? `${contactCounts.new} new` : contactCounts.all
              alert = contactCounts.new > 0
            }

            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
              >
                <span className={styles.navItemMain}>
                  <Icon size={15} aria-hidden="true" />
                  <span>{t.label}</span>
                </span>
                {badge !== null && badge !== undefined && (
                  <span className={`${styles.navBadge} ${alert ? styles.navBadgeAlert : ''}`}>
                    {badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userChip}>
            <span className={styles.userAvatar}>
              {(user.name || 'A').charAt(0).toUpperCase()}
            </span>
            <div className={styles.userMeta}>
              <span className={styles.userName}>{user.name}</span>
              <span className={styles.userEmail}>{user.email}</span>
            </div>
          </div>

          <div className={styles.sidebarActionsRow}>
            <Link to="/careers" target="_blank" rel="noopener noreferrer" className={styles.ghostLinkBtn}>
              <span>/careers</span>
              <BsBoxArrowUpRight size={11} />
            </Link>
            <button type="button" onClick={handleSignout} className={styles.iconBtn} title="Sign Out">
              <BsBoxArrowRight size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className={styles.mainWrap}>
        {/* Mobile Brand Header (shown <= 960px when sidebar hides) */}
        <div className={styles.mobileBrandBar}>
          <div className={styles.brandLeft}>
            <span className={styles.brandOrb}>
              <img src="/logo/logo-only.webp?v=3" alt="VeltaZ" className={styles.brandOrbImg} />
            </span>
            <div className={styles.brandTextWrap}>
              <img
                src="/logo/logo-text.png?v=3"
                alt="VeltaZ"
                width={102}
                height={34}
                className={styles.brandWordmark}
              />
              <span className={styles.brandSub}>
                <span className={styles.mobileLiveDot} aria-hidden="true" />
                Founder OS
              </span>
            </div>
          </div>

          <div className={styles.mobileBrandActions}>
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className={styles.iconBtn}
              title="Quick Jump"
              aria-label="Quick Jump"
            >
              <BsSearch size={13} />
            </button>
            <Link to="/" className={styles.mobileSiteLink}>
              <BsArrowLeft size={11} />
              <span>Site</span>
            </Link>
            <ThemeToggle />
            <button
              type="button"
              onClick={handleSignout}
              className={styles.iconBtn}
              title="Sign Out"
              aria-label="Sign Out"
            >
              <BsBoxArrowRight size={14} />
            </button>
          </div>
        </div>

        <header className={styles.topBar}>
          <div className={styles.topBarTitleGroup}>
            <div className={styles.topBarHeadingRow}>
              <h1 className={styles.pageTitle}>{tabMeta.title}</h1>
              <span className={styles.livePill}>
                <span className={styles.livePulseDot} aria-hidden="true" />
                <span>Live Sync</span>
              </span>
            </div>
            <p className={styles.pageSubtitle}>{tabMeta.sub}</p>
          </div>

          <div className={styles.topBarRight}>
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className={styles.cmdTriggerBtn}
              title="Open Quick Command Palette"
            >
              <BsSearch size={12} />
              <span>Quick Jump</span>
              <kbd className={styles.kbdTag}>Ctrl K</kbd>
            </button>
            <Link to="/" className={`${styles.secondaryBtn} ${styles.desktopSiteBtn}`}>
              <BsArrowLeft size={12} />
              <span>Site</span>
            </Link>
            <button
              type="button"
              onClick={() => setJobModalState({ open: true, job: null })}
              className={styles.goldBtn}
            >
              <BsPlusLg size={13} />
              <span>Post Job</span>
            </button>
          </div>
        </header>

        <div className={styles.contentBody}>
          <ErrorBoundary name="AdminWorkspace">
            {activeTab === 'overview' && (
              <OverviewPanel
                overview={overview}
                activeJobsCount={activeJobsCount}
                pausedJobsCount={pausedJobsCount}
                appCounts={appCounts}
                contactCounts={contactCounts}
                applications={applications}
                contacts={contacts}
                setTab={setTab}
                setAppStatusFilter={setAppStatusFilter}
                setSelectedApp={setSelectedApp}
                setSelectedContact={setSelectedContact}
              />
            )}

            {activeTab === 'jobs' && (
              <JobsPanel
                jobs={jobs}
                activeJobsCount={activeJobsCount}
                pausedJobsCount={pausedJobsCount}
                jobStatusFilter={jobStatusFilter}
                setJobStatusFilter={setJobStatusFilter}
                jobDeptFilter={jobDeptFilter}
                setJobDeptFilter={setJobDeptFilter}
                allDepartmentNames={allDepartmentNames}
                jobSearch={jobSearch}
                setJobSearch={setJobSearch}
                searchInputRef={searchInputRef}
                handleRestoreDefaults={handleRestoreDefaults}
                jobsLoading={jobsLoading}
                filteredJobs={filteredJobs}
                groupedJobs={groupedJobs}
                deptImgMap={deptImgMap}
                setJobModalState={setJobModalState}
                setSelectedJob={setSelectedJob}
                handleToggleJobActive={handleToggleJobActive}
              />
            )}

            {activeTab === 'applications' && (
              <ApplicationsPanel
                appCounts={appCounts}
                appStatusFilter={appStatusFilter}
                setAppStatusFilter={setAppStatusFilter}
                appDeptFilter={appDeptFilter}
                setAppDeptFilter={setAppDeptFilter}
                allDepartmentNames={allDepartmentNames}
                appExpFilter={appExpFilter}
                setAppExpFilter={setAppExpFilter}
                appSearch={appSearch}
                setAppSearch={setAppSearch}
                searchInputRef={searchInputRef}
                appsLoading={appsLoading}
                applications={applications}
                setSelectedApp={setSelectedApp}
              />
            )}

            {activeTab === 'contacts' && (
              <ContactsPanel
                contactCounts={contactCounts}
                contactStatusFilter={contactStatusFilter}
                setContactStatusFilter={setContactStatusFilter}
                contactTypeFilter={contactTypeFilter}
                setContactTypeFilter={setContactTypeFilter}
                contactSearch={contactSearch}
                setContactSearch={setContactSearch}
                searchInputRef={searchInputRef}
                contactsLoading={contactsLoading}
                contacts={contacts}
                setSelectedContact={setSelectedContact}
              />
            )}

            {activeTab === 'security' && (
              <SecurityPanel
                user={user}
                pwForm={pwForm}
                setPwForm={setPwForm}
                pwSaving={pwSaving}
                handleChangePassword={handleChangePassword}
                handleSignoutAll={handleSignoutAll}
              />
            )}
          </ErrorBoundary>
        </div>
      </div>

      {/* Native Mobile Bottom Tab Bar */}
      <nav className={styles.mobileBottomNav} aria-label="Mobile Admin Navigation">
        {TABS.map((t) => {
          const Icon = t.icon
          const isActive = activeTab === t.id
          const count =
            t.id === 'applications' && appCounts.new > 0
              ? appCounts.new
              : t.id === 'contacts' && contactCounts.new > 0
                ? contactCounts.new
                : null
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`${styles.mobileBottomItem} ${isActive ? styles.mobileBottomItemActive : ''}`}
            >
              <span className={styles.mobileBottomIconWrap}>
                <Icon size={17} aria-hidden="true" />
                {count !== null && <span className={styles.mobileBottomBadge}>{count}</span>}
              </span>
              <span className={styles.mobileBottomLabel}>{t.shortLabel || t.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Command Palette (Ctrl+K / Cmd+K) */}
      <AdminCommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onSelectTab={(tabId, searchHint) => {
          setTab(tabId)
          if (searchHint && tabId === 'jobs') setJobSearch(searchHint)
        }}
        onNewJob={() => setJobModalState({ open: true, job: null })}
        onToggleTheme={(e) => toggleTheme(e)}
        jobs={jobs}
      />

      {/* Create / Edit Job Modal */}
      {jobModalState.open && (
        <JobEditorModal
          key={jobModalState.job?._id || 'new'}
          isOpen
          job={jobModalState.job}
          departmentsCatalog={departmentsCatalog}
          onClose={() => setJobModalState({ open: false, job: null })}
          onSave={handleSaveJob}
        />
      )}

      {/* Centered Job Detail Inspection Modal */}
      <JobDetailModal
        job={selectedJob}
        deptImg={selectedJob ? deptImgMap.get(selectedJob.category) : ''}
        onClose={() => setSelectedJob(null)}
        onEdit={(jobToEdit) => setJobModalState({ open: true, job: jobToEdit })}
        onToggleActive={handleToggleJobActive}
        onDelete={handleDeleteJob}
      />

      {/* Centered Candidate / Lead Inspection Modal */}
      <TriageDrawer
        mode={selectedApp ? 'application' : 'contact'}
        item={selectedApp || selectedContact}
        onClose={() => {
          setSelectedApp(null)
          setSelectedContact(null)
        }}
        onUpdate={selectedApp ? handleUpdateApplication : handleUpdateContact}
        onDelete={selectedApp ? handleDeleteApplication : handleDeleteContact}
      />
    </div>
  )
}

// Toasts are only used inside the admin console, so the Toaster (and the sonner library) load with this route only
export default function Admin() {
  return (
    <>
      <Toaster position="top-right" richColors duration={3000} style={{ top: '70px' }} />
      <AdminInner />
    </>
  )
}
