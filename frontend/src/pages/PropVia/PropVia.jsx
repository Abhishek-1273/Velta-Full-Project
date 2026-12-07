import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaArrowLeft } from 'react-icons/fa'
import AmbientSaaSIcons from '../../components/ui/AmbientSaaSIcons.jsx'
import EyebrowPill from '../../components/ui/EyebrowPill/EyebrowPill.jsx'
import { useLenis } from '../../hooks/useLenis.js'
import styles from './PropVia.module.css'

export default function PropVia() {
  useLenis({ duration: 1.1 })
  const navigate = useNavigate()

  // Video player refs and playing states
  const employeeVideoRef = useRef(null)
  const adminVideoRef = useRef(null)
  const toastTimerRef = useRef(0)
  const [employeePlaying, setEmployeePlaying] = useState(true)
  const [adminPlaying, setAdminPlaying] = useState(true)

  // Toaster notification alert
  const [toastMessage, setToastMessage] = useState('')
  const [showToast, setShowToast] = useState(false)

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), [])

  useEffect(() => {
    const empVid = employeeVideoRef.current
    const admVid = adminVideoRef.current
    if (typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target
          if (entry.isIntersecting) {
            if ((vid === empVid && employeePlaying) || (vid === admVid && adminPlaying)) {
              vid.play().catch(() => {})
            }
          } else {
            vid.pause()
          }
        })
      },
      { rootMargin: '150px 0px' }
    )
    if (empVid) io.observe(empVid)
    if (admVid) io.observe(admVid)
    return () => io.disconnect()
  }, [employeePlaying, adminPlaying])

  const triggerToast = (msg) => {
    setToastMessage(msg)
    setShowToast(true)
    window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setShowToast(false), 3000)
  }

  const toggleVideoPlay = (videoRef, isPlaying, setIsPlaying, label) => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
        setIsPlaying(false)
        triggerToast(`Paused ${label} demo`)
      } else {
        videoRef.current.play().catch(() => {})
        setIsPlaying(true)
        triggerToast(`Playing ${label} demo`)
      }
    }
  }

  return (
    <div className={styles.page}>
      <button onClick={() => navigate(-1)} className={styles.backBtn} aria-label="Go back">
        <FaArrowLeft />
      </button>

      {/* Toast Alert popup */}
      {showToast && (
        <div className={styles.toastNotification}>
          <div className={styles.toastBody}>
            <svg className={styles.toastIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.bg}>
          <div className={styles.grid} />
        </div>
        <AmbientSaaSIcons count={2} seed={81} />
        <div className="container">
          <div className={styles.heroContent}>
            <EyebrowPill variant="blue" text="PROPVIA · CUSTOM REAL-ESTATE PRIVATE APP" />
            <h1 className={styles.title}>
              Custom Real-Estate<br />
              <span className="gradient-text">Private App.</span>
            </h1>
            <p className={styles.sub}>
              Connect property portal inquiries to dedicated broker CRM dashboards. Automate real-estate query qualification with AI, route leads by locality to active agents, and track site visits in real time.
            </p>
          </div>
        </div>
      </section>

      {/* REAL APP VIDEO DOCK SHOWCASE */}
      <section className="section" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <EyebrowPill variant="blue" text="APP SHOWCASE" />
            <h2>PropVia Mobile Experience</h2>
            <p>Step inside the dedicated real-estate interface built for fast broker coordination and property lead management.</p>
          </div>

          <div className={styles.videoShowcaseRow}>
            {/* Employee App Demo */}
            <div className={styles.videoShowcaseCard}>
              <div 
                className={styles.phoneMockup} 
                onClick={() => toggleVideoPlay(employeeVideoRef, employeePlaying, setEmployeePlaying, 'Employee')}
                role="button"
                tabIndex={0}
                aria-pressed={employeePlaying}
                aria-label="Employee app demo video"
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleVideoPlay(employeeVideoRef, employeePlaying, setEmployeePlaying, 'Employee') } }}
                title={employeePlaying ? 'Click to Pause' : 'Click to Play'}
              >
                <div className={styles.phoneBezel}>
                  <div className={styles.phoneCameraPill} />
                  <video 
                    ref={employeeVideoRef}
                    src="https://res.cloudinary.com/dqc1awrnc/video/upload/v1795945456/employee-kinflow_x8nkfd.mp4" 
                    autoPlay 
                    loop 
                    muted 
                    playsInline
                    preload="metadata"
                    className={styles.phoneScreenVideo}
                    poster="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1795945454/kinflow-emp_gnvyu7.jpg"
                  />
                </div>
                
                {/* Float control overlay indicator */}
                <span aria-hidden="true" className={styles.playPauseFloat}>
                  {employeePlaying ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="5" y="4" width="4" height="16" rx="1"/><rect x="15" y="4" width="4" height="16" rx="1"/>
                    </svg>
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{ transform: 'translateX(1px)' }}>
                      <polygon points="5 3 19 12 5 21 5 3"/>
                    </svg>
                  )}
                </span>
              </div>
              <div className={styles.videoShowcaseDetails}>
                <h3>Employee Workspace</h3>
                <p>Watch how agents review inbound queues, update lead stages, and reply to prospects directly from their phone.</p>
              </div>
            </div>

            {/* Admin App Demo */}
            <div className={styles.videoShowcaseCard}>
              <div 
                className={styles.phoneMockup} 
                onClick={() => toggleVideoPlay(adminVideoRef, adminPlaying, setAdminPlaying, 'Admin')}
                role="button"
                tabIndex={0}
                aria-pressed={adminPlaying}
                aria-label="Admin app demo video"
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleVideoPlay(adminVideoRef, adminPlaying, setAdminPlaying, 'Admin') } }}
                title={adminPlaying ? 'Click to Pause' : 'Click to Play'}
              >
                <div className={styles.phoneBezel}>
                  <div className={styles.phoneCameraPill} />
                  <video 
                    ref={adminVideoRef}
                    src="https://res.cloudinary.com/dqc1awrnc/video/upload/v1795944336/admin-kinflow_o9lv3e.mp4" 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    preload="metadata"
                    className={styles.phoneScreenVideo}
                    poster="https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1795944340/kinflow_r6vaux.jpg"
                  />
                </div>

                {/* Float control overlay indicator */}
                <span aria-hidden="true" className={styles.playPauseFloat}>
                  {adminPlaying ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="5" y="4" width="4" height="16" rx="1"/><rect x="15" y="4" width="4" height="16" rx="1"/>
                    </svg>
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{ transform: 'translateX(1px)' }}>
                      <polygon points="5 3 19 12 5 21 5 3"/>
                    </svg>
                  )}
                </span>
              </div>
              <div className={styles.videoShowcaseDetails}>
                <h3>Admin Control Dashboard</h3>
                <p>Observe how administrators monitor agent performance roster metrics, allocate leads, and broadcast announcements instantly.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STORYTELLING FLOW COMPARISON */}
      <section className="section" style={{ background: 'var(--bg2)' }}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <EyebrowPill variant="blue" text="WORKFLOW STORY" />
            <h2>The Friction Shift</h2>
            <p>Compare real-estate agency operations before and after deploying VeltaZ&apos;s PropVia.</p>
          </div>

          <div className={styles.comparisonGrid}>
            {/* Before VeltaZ */}
            <div className={`${styles.comparisonCard} ${styles.before}`}>
              <h3>Without PropVia</h3>
              <p className={styles.compSub}>Inefficient manual operations</p>
              
              <div className={styles.compSteps}>
                {[
                  { title: 'Lead Arrives', desc: 'Prospect clicks an ad, enters the chat queue.' },
                  { title: 'Manual Reply Required', desc: 'Representatives reply hours later. Lead is cold.' },
                  { title: 'Lead Forgotten', desc: 'No central CRM or auto-logging tracker. Spreadsheet out of date.' },
                  { title: 'No Follow-up', desc: 'No sequence nudges sent. Customer goes to competitors.' }
                ].map((s, idx) => (
                  <div key={s.title} className={styles.compStep}>
                    <span className={styles.stepNumRed}>{idx + 1}</span>
                    <div>
                      <h4>{s.title}</h4>
                      <p>{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* With KinFlow */}
            <div className={`${styles.comparisonCard} ${styles.after}`}>
              <h3>With PropVia</h3>
              <p className={styles.compSub}>Automated operations engine</p>
              
              <div className={styles.compSteps}>
                {[
                  { title: 'WhatsApp Capture', desc: 'System automatically qualified leads and maps user parameters.' },
                  { title: 'AI Qualification', desc: 'Context-aware AI conversational models qualifying queries 24/7.' },
                  { title: 'Smart Distribution', desc: 'Automatically parses leads to active agents based on roster status.' },
                  { title: 'Closed Loop', desc: 'Employee manages status board, bookings booked, performance logged.' }
                ].map((s, idx) => (
                  <div key={s.title} className={styles.compStep}>
                    <span className={styles.stepNumGold}>{idx + 1}</span>
                    <div>
                      <h4>{s.title}</h4>
                      <p>{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CORE CAPABILITIES DETAILS */}
      <section className="section">
        <div className="container">
          <div className={styles.sectionHeader}>
            <EyebrowPill variant="blue" text="PLATFORM CAPABILITIES" />
            <h2>Core Features Built for Scale</h2>
            <p>Every element designed to support enterprise-level reliability and performance.</p>
          </div>

          <div className={styles.featuresGrid}>
            {[
              { title: 'WhatsApp AI qualification', desc: 'Instantly captures contact numbers, profile names, referral metadata, and custom query fields upon greeting.' },
              { title: 'Multi-Tenant System', desc: 'Multiple companies or franchises can isolate data workspace channels safely.' },
              { title: 'Smart Roster Distribution', desc: 'Automatically matches leads to available representatives using customizable load limits or manual assignments.' },
              { title: 'Visual Pipeline Board', desc: 'Move leads through clean status stages (Pending, Contacted, Interested, Booked) so representatives never drop context.' },
              { title: 'Instant Lead Capture', desc: 'Automatically captures incoming inquiries 24/7 with prospect names and query details, ensuring zero lost opportunities.' },
              { title: 'Team Performance Roster', desc: 'Monitor representative activities, call status updates, and lead closure statistics from a single panel.' },
              { title: 'Custom Broadcasts', desc: 'Safely execute promotional campaigns, service broadcasts, and customer updates within WhatsApp guidelines.' },
              { title: 'Open Integrations', desc: 'Synchronizes database records with external CRMs, sheets, and marketing platforms via webhook events.' }
            ].map(f => (
              <div key={f.title} className={styles.featureCard}>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className={styles.ctaSection}>
        <div className="container">
          <div className={styles.ctaBox}>
            <h2>Ready to Deploy PropVia?</h2>
            <p>Automate your real-estate WhatsApp lead flow and upgrade your agency operations today.</p>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="/contact" className="btn btn-primary">Schedule Deployment</a>
              <a href="https://wa.me/919960240648" target="_blank" rel="noopener noreferrer" className="btn btn-outline">Chat on WhatsApp</a>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}
