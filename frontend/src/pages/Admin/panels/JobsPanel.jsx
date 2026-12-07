import { BsArrowLeft, BsChevronRight, BsFolder2, BsSearch } from 'react-icons/bs'
import CustomSelect from '../../../components/CustomSelect/CustomSelect.jsx'
import { getDeptTheme } from '../adminConfig.js'
import styles from '../Admin.module.css'

export default function JobsPanel({
  jobs,
  activeJobsCount,
  pausedJobsCount,
  jobStatusFilter,
  setJobStatusFilter,
  jobDeptFilter,
  setJobDeptFilter,
  allDepartmentNames,
  jobSearch,
  setJobSearch,
  searchInputRef,
  handleRestoreDefaults,
  jobsLoading,
  filteredJobs,
  groupedJobs,
  deptImgMap,
  setJobModalState,
  setSelectedJob,
  handleToggleJobActive,
}) {
  const showRoleList = jobDeptFilter !== 'all' || jobStatusFilter !== 'all' || jobSearch.trim().length > 0

  return (
    <>
      <div className={styles.toolbar}>
        <div className={styles.filterGroup}>
          {[
            { id: 'all', label: `All (${jobs.length})` },
            { id: 'active', label: `Live (${activeJobsCount})` },
            { id: 'paused', label: `Paused (${pausedJobsCount})` },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setJobStatusFilter(f.id)}
              className={`${styles.chipBtn} ${jobStatusFilter === f.id ? styles.chipBtnActive : ''}`}
            >
              {f.label}
            </button>
          ))}

          <div className={styles.deptSelectSlot}>
            <CustomSelect
              compact
              aria-label="Filter jobs by department"
              name="jobDeptFilter"
              value={jobDeptFilter === 'all' ? '' : jobDeptFilter}
              onChange={(e) => setJobDeptFilter(e.target.value || 'all')}
              placeholder="All Departments"
              options={allDepartmentNames}
            />
          </div>
        </div>

        <div className={styles.jobsToolbarRight}>
          <div className={styles.searchWrap}>
            <BsSearch className={styles.searchIcon} size={12} />
            <input
              ref={searchInputRef}
              type="search"
              value={jobSearch}
              onChange={(e) => setJobSearch(e.target.value)}
              placeholder="Search roles, salary... (/)"
              aria-label="Search job roles"
              className={styles.searchInput}
            />
          </div>
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className={styles.secondaryBtn}
            style={{ height: '30px', padding: '0 11px', fontSize: '12px' }}
          >
            Restore Defaults
          </button>
        </div>
      </div>

      {jobsLoading ? (
        <div className={styles.jobsGrid}>
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className={styles.skeletonCard} />)}
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className={styles.emptyState}>
          <p>No roles match your current filter.</p>
          <button
            type="button"
            onClick={() => setJobModalState({ open: true, job: null })}
            className={styles.goldBtn}
          >
            + Post First Role
          </button>
        </div>
      ) : !showRoleList ? (
        <div className={styles.deptFolderGrid}>
          {groupedJobs.map(({ category, items }) => {
            const theme = getDeptTheme(category)
            const liveCount = items.filter((j) => j.isActive).length
            const pausedCount = items.length - liveCount
            return (
              <button
                key={category}
                type="button"
                onClick={() => setJobDeptFilter(category)}
                className={styles.deptFolderCard}
                style={{
                  '--dept-accent': theme.accent,
                  '--dept-soft': theme.soft,
                }}
              >
                <div className={styles.deptFolderLeft}>
                  <span className={styles.deptFolderIcon} aria-hidden="true">
                    <BsFolder2 size={17} />
                  </span>
                  <div className={styles.deptFolderText}>
                    <h2 className={styles.deptFolderName}>{category}</h2>
                    <span className={styles.deptFolderMeta}>
                      {items.length} role{items.length === 1 ? '' : 's'} · {liveCount} live
                      {pausedCount > 0 ? ` · ${pausedCount} paused` : ''}
                    </span>
                  </div>
                </div>
                <BsChevronRight size={15} className={styles.deptFolderArrow} aria-hidden="true" />
              </button>
            )
          })}
        </div>
      ) : (
        <div className={styles.deptGroupList}>
          {jobDeptFilter !== 'all' && (
            <div className={styles.deptBackBar}>
              <button
                type="button"
                onClick={() => setJobDeptFilter('all')}
                className={styles.deptBackBtn}
              >
                <BsArrowLeft size={13} aria-hidden="true" />
                <span>All Departments</span>
              </button>
              <span className={styles.deptBackCount}>
                {filteredJobs.length} role{filteredJobs.length === 1 ? '' : 's'}
              </span>
            </div>
          )}

          {groupedJobs.map(({ category, items }) => {
            const theme = getDeptTheme(category)
            return (
              <section
                key={category}
                style={{
                  '--dept-accent': theme.accent,
                  '--dept-soft': theme.soft,
                }}
              >
                <div className={styles.deptSectionHeader}>
                  <span className={styles.deptSectionDot} aria-hidden="true" />
                  <h2 className={styles.deptSectionTitle}>{category}</h2>
                  <span className={styles.deptSectionCount}>
                    {items.length} role{items.length === 1 ? '' : 's'}
                  </span>
                  <span className={styles.deptSectionLine} aria-hidden="true" />
                </div>

                <div className={`${styles.profileGrid} ${styles.profileGridJob}`}>
                  {items.map((job) => {
                    const deptImg =
                      job.previewImg ||
                      deptImgMap.get(job.category) ||
                      'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497781/Glowing_Growth_Chart_Laptop_Workspace_qzygci.png'
                    return (
                      // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- card keeps article semantics to avoid nested interactive elements; View Role button provides keyboard access
                      <article
                        key={job._id}
                        onClick={(e) => {
                          if (!e.target.closest('button')) setSelectedJob(job)
                        }}
                        className={`${styles.profileCard} ${!job.isActive ? styles.jobCardPaused : ''}`}
                      >
                        <div className={`${styles.profileBanner} ${styles.profileBannerJob}`}>
                          <img src={deptImg} alt="" className={styles.profileBannerImg} loading="lazy" />
                          <div className={styles.profileBannerScrim} aria-hidden="true" />
                          {!job.isActive && (
                            <span className={styles.jobPausedPill}>Paused</span>
                          )}
                        </div>

                        <div className={`${styles.profileBody} ${styles.profileBodyJob}`}>
                          <div>
                            <div className={styles.jobDeptBadge}>{job.category}</div>
                            <div className={styles.jobHeadingRow}>
                              <h3 className={styles.profileName} title={job.title}>{job.title}</h3>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={job.isActive}
                                aria-label={`Toggle ${job.title} live visibility`}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleToggleJobActive(job)
                                }}
                                className={`${styles.switchBare} ${job.isActive ? styles.switchBareActive : ''}`}
                                title={job.isActive ? 'Live on /careers (click to pause)' : 'Paused (click to go live)'}
                              >
                                <span className={styles.switchTrack} aria-hidden="true">
                                  <span className={styles.switchThumb} />
                                </span>
                              </button>
                            </div>
                          </div>

                          <div className={`${styles.profileStatsBox} ${styles.profileStatsBox2}`}>
                            <div className={styles.profileStatItem}>
                              <span className={styles.profileStatLabel}>Salary</span>
                              <span
                                className={styles.profileStatVal}
                                style={job.isActive ? { color: 'var(--dept-accent)' } : undefined}
                              >
                                {job.compensation}
                              </span>
                            </div>
                            <div className={styles.profileStatItem}>
                              <span className={styles.profileStatLabel}>Mode</span>
                              <span className={styles.profileStatVal}>{job.workMode}</span>
                            </div>
                          </div>
                        </div>

                        <div className={styles.profileFoot}>
                          <span>{job.applicantCount || 0} applicant{job.applicantCount === 1 ? '' : 's'}</span>
                          <button
                            type="button"
                            onClick={() => setSelectedJob(job)}
                            className={`${styles.profileActionText} ${styles.profileActionBtn}`}
                            aria-label={`View role details for ${job.title}`}
                          >
                            View Role →
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </>
  )
}
