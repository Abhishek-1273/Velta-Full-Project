import { BsSearch } from 'react-icons/bs'
import CustomSelect from '../../../components/CustomSelect/CustomSelect.jsx'
import { EXPERIENCE_LEVELS, getDeptTheme, shortDate, getInitials } from '../adminConfig.js'
import styles from '../Admin.module.css'

export default function ApplicationsPanel({
  appCounts,
  appStatusFilter,
  setAppStatusFilter,
  appDeptFilter,
  setAppDeptFilter,
  allDepartmentNames,
  appExpFilter,
  setAppExpFilter,
  appSearch,
  setAppSearch,
  searchInputRef,
  appsLoading,
  applications,
  setSelectedApp,
}) {
  return (
    <>
      <div className={styles.toolbar}>
        <div className={styles.filterGroup}>
          {[
            { id: 'all', label: `All (${appCounts.all})` },
            { id: 'new', label: `New (${appCounts.new})` },
            { id: 'shortlisted', label: `Shortlisted (${appCounts.shortlisted})` },
            { id: 'interview', label: `Interview (${appCounts.interview})` },
            { id: 'rejected', label: `Rejected (${appCounts.rejected})` },
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setAppStatusFilter(st.id)}
              className={`${styles.chipBtn} ${appStatusFilter === st.id ? styles.chipBtnActive : ''}`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <CustomSelect
            compact
            aria-label="Filter applications by department"
            name="appDeptFilter"
            value={appDeptFilter === 'all' ? '' : appDeptFilter}
            onChange={(e) => setAppDeptFilter(e.target.value || 'all')}
            placeholder="All Departments"
            options={allDepartmentNames}
          />

          <CustomSelect
            compact
            aria-label="Filter applications by experience"
            name="appExpFilter"
            value={appExpFilter === 'all' ? '' : appExpFilter}
            onChange={(e) => setAppExpFilter(e.target.value || 'all')}
            placeholder="All Experience"
            options={EXPERIENCE_LEVELS}
          />

          <div className={styles.searchWrap}>
            <BsSearch className={styles.searchIcon} size={12} />
            <input
              ref={searchInputRef}
              type="search"
              value={appSearch}
              onChange={(e) => setAppSearch(e.target.value)}
              placeholder="Search name, city... (/)"
              aria-label="Search candidate applications"
              className={styles.searchInput}
            />
          </div>
        </div>
      </div>

      {appsLoading ? (
        <div className={styles.profileGrid}>
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className={styles.skeletonCard} style={{ height: '240px' }} />)}
        </div>
      ) : applications.length === 0 ? (
        <div className={styles.emptyState}>
          <p>No candidate applications match these filters.</p>
        </div>
      ) : (
        <div className={styles.profileGrid}>
          {applications.map((app) => {
            const theme = getDeptTheme(app.category)
            return (
              <button
                key={app._id}
                type="button"
                onClick={() => setSelectedApp(app)}
                className={styles.profileCard}
                style={{
                  '--dept-accent': theme.accent,
                  '--dept-soft': theme.soft,
                }}
              >
                <div className={styles.profileBanner}>
                  <span className={`${styles.statusBadge} ${styles.profileFloatingBadge} ${styles[`status_${app.status || 'new'}`]}`}>
                    {app.status || 'new'}
                  </span>
                </div>

                <div className={styles.profileAvatarWrap}>
                  <span className={styles.profileAvatarOrb}>{getInitials(app.fullName)}</span>
                </div>

                <div className={styles.profileBody}>
                  <h3 className={styles.profileName}>{app.fullName}</h3>
                  <span className={styles.profileRole}>{app.roleTitle}</span>
                  <span className={styles.profileSub}>{app.category}</span>

                  <div className={styles.profileStatsBox}>
                    <div className={styles.profileStatItem}>
                      <span className={styles.profileStatLabel}>Exp</span>
                      <span className={styles.profileStatVal}>{app.experienceLevel}</span>
                    </div>
                    <div className={styles.profileStatItem}>
                      <span className={styles.profileStatLabel}>City</span>
                      <span className={styles.profileStatVal}>{app.city}</span>
                    </div>
                    <div className={styles.profileStatItem}>
                      <span className={styles.profileStatLabel}>Docs</span>
                      <span className={styles.profileStatVal} style={app.hasResume ? { color: 'var(--accent)' } : undefined}>
                        {app.hasResume ? 'Resume PDF' : app.portfolioUrl ? 'Portfolio' : 'Pitch'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={styles.profileFoot}>
                  <span>Applied {shortDate(app.createdAt)}</span>
                  <span className={styles.profileActionText}>Open Profile →</span>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </>
  )
}
