import { BsBriefcase, BsChatSquareText, BsPeople, BsShieldCheck } from 'react-icons/bs'
import { getInitials } from '../adminConfig.js'
import styles from '../Admin.module.css'

export default function OverviewPanel({
  overview,
  activeJobsCount,
  pausedJobsCount,
  appCounts,
  contactCounts,
  applications,
  contacts,
  setTab,
  setAppStatusFilter,
  setSelectedApp,
  setSelectedContact,
}) {
  const recentApps = overview?.recentApplications || applications.slice(0, 5)
  const recentContacts = overview?.recentContacts || contacts.slice(0, 5)

  return (
    <>
      <section className={styles.statsGrid} aria-label="Dashboard Summary Metrics">
        <button type="button" onClick={() => setTab('jobs')} className={styles.statCard}>
          <div className={styles.statCardTop}>
            <span className={styles.statLabel}>Open Roles Live</span>
            <span className={styles.statIconPod}><BsBriefcase size={16} /></span>
          </div>
          <div className={styles.statValue}>{overview?.stats?.jobs?.active ?? activeJobsCount}</div>
          <div className={styles.statFoot}>{overview?.stats?.jobs?.paused ?? pausedJobsCount} paused roles</div>
        </button>

        <button type="button" onClick={() => setTab('applications')} className={styles.statCard}>
          <div className={styles.statCardTop}>
            <span className={styles.statLabel}>New Applications</span>
            <span className={styles.statIconPod}><BsPeople size={16} /></span>
          </div>
          <div className={styles.statValue}>{overview?.stats?.applications?.new ?? appCounts.new}</div>
          <div className={styles.statFoot}>{overview?.stats?.applications?.total ?? appCounts.all} total candidates</div>
        </button>

        <button
          type="button"
          onClick={() => {
            setAppStatusFilter('shortlisted')
            setTab('applications')
          }}
          className={styles.statCard}
        >
          <div className={styles.statCardTop}>
            <span className={styles.statLabel}>Shortlisted / Interview</span>
            <span className={styles.statIconPod}><BsShieldCheck size={16} /></span>
          </div>
          <div className={styles.statValue}>
            {(overview?.stats?.applications?.shortlisted ?? appCounts.shortlisted) +
              (overview?.stats?.applications?.interview ?? appCounts.interview)}
          </div>
          <div className={styles.statFoot}>Active hiring pipeline</div>
        </button>

        <button type="button" onClick={() => setTab('contacts')} className={styles.statCard}>
          <div className={styles.statCardTop}>
            <span className={styles.statLabel}>Contact Leads</span>
            <span className={styles.statIconPod}><BsChatSquareText size={16} /></span>
          </div>
          <div className={styles.statValue}>{overview?.stats?.contacts?.new ?? contactCounts.new}</div>
          <div className={styles.statFoot}>{overview?.stats?.contacts?.total ?? contactCounts.all} total enquiries</div>
        </button>
      </section>

      <section className={styles.overviewSplit}>
        <div className={styles.panelCard}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>Recent Applications</h2>
            <button type="button" onClick={() => setTab('applications')} className={styles.textLinkBtn}>
              View All →
            </button>
          </div>
          <div className={styles.feedList}>
            {recentApps.length === 0 ? (
              <div className={styles.emptyState}>No career applications submitted yet.</div>
            ) : (
              recentApps.map((app) => (
                <button
                  key={app._id}
                  type="button"
                  onClick={() => {
                    const full = applications.find((a) => a._id === app._id)
                    setSelectedApp(full || app)
                  }}
                  className={styles.feedRow}
                >
                  <div className={styles.feedLeftGroup}>
                    <span className={styles.avatarPod}>{getInitials(app.fullName)}</span>
                    <div className={styles.feedPrimary}>
                      <span className={styles.feedName}>{app.fullName}</span>
                      <span className={styles.feedMeta}>{app.roleTitle} · {app.experienceLevel}</span>
                    </div>
                  </div>
                  <span className={`${styles.statusBadge} ${styles[`status_${app.status || 'new'}`]}`}>
                    {app.status || 'new'}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className={styles.panelCard}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>Recent Client Leads</h2>
            <button type="button" onClick={() => setTab('contacts')} className={styles.textLinkBtn}>
              View All →
            </button>
          </div>
          <div className={styles.feedList}>
            {recentContacts.length === 0 ? (
              <div className={styles.emptyState}>No project leads received yet.</div>
            ) : (
              recentContacts.map((lead) => (
                <button
                  key={lead._id}
                  type="button"
                  onClick={() => {
                    const full = contacts.find((c) => c._id === lead._id)
                    setSelectedContact(full || lead)
                  }}
                  className={styles.feedRow}
                >
                  <div className={styles.feedLeftGroup}>
                    <span className={styles.avatarPod}>{getInitials(lead.fullName)}</span>
                    <div className={styles.feedPrimary}>
                      <span className={styles.feedName}>{lead.fullName}</span>
                      <span className={styles.feedMeta}>
                        {lead.projectType}{lead.businessName ? ` · ${lead.businessName}` : ''}
                      </span>
                    </div>
                  </div>
                  <span className={`${styles.statusBadge} ${styles[`status_${lead.status || 'new'}`]}`}>
                    {lead.status || 'new'}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </section>
    </>
  )
}
