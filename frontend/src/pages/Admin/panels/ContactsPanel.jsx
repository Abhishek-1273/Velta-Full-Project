import { BsSearch } from 'react-icons/bs'
import CustomSelect from '../../../components/CustomSelect/CustomSelect.jsx'
import { PROJECT_TYPES, getDeptTheme, shortDate, getInitials } from '../adminConfig.js'
import styles from '../Admin.module.css'

export default function ContactsPanel({
  contactCounts,
  contactStatusFilter,
  setContactStatusFilter,
  contactTypeFilter,
  setContactTypeFilter,
  contactSearch,
  setContactSearch,
  searchInputRef,
  contactsLoading,
  contacts,
  setSelectedContact,
}) {
  return (
    <>
      <div className={styles.toolbar}>
        <div className={styles.filterGroup}>
          {[
            { id: 'all', label: `All (${contactCounts.all})` },
            { id: 'new', label: `New (${contactCounts.new})` },
            { id: 'contacted', label: `Contacted (${contactCounts.contacted})` },
            { id: 'qualified', label: `Qualified (${contactCounts.qualified})` },
            { id: 'archived', label: `Archived (${contactCounts.archived})` },
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setContactStatusFilter(st.id)}
              className={`${styles.chipBtn} ${contactStatusFilter === st.id ? styles.chipBtnActive : ''}`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <CustomSelect
            compact
            aria-label="Filter leads by project type"
            name="contactTypeFilter"
            value={contactTypeFilter === 'all' ? '' : contactTypeFilter}
            onChange={(e) => setContactTypeFilter(e.target.value || 'all')}
            placeholder="All Project Types"
            options={PROJECT_TYPES}
          />

          <div className={styles.searchWrap}>
            <BsSearch className={styles.searchIcon} size={12} />
            <input
              ref={searchInputRef}
              type="search"
              value={contactSearch}
              onChange={(e) => setContactSearch(e.target.value)}
              placeholder="Search client, country... (/)"
              aria-label="Search contact leads"
              className={styles.searchInput}
            />
          </div>
        </div>
      </div>

      {contactsLoading ? (
        <div className={styles.profileGrid}>
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className={styles.skeletonCard} style={{ height: '240px' }} />)}
        </div>
      ) : contacts.length === 0 ? (
        <div className={styles.emptyState}>
          <p>No project enquiries match your filter.</p>
        </div>
      ) : (
        <div className={styles.profileGrid}>
          {contacts.map((lead) => {
            const theme = getDeptTheme(lead.projectType)
            return (
              <button
                key={lead._id}
                type="button"
                onClick={() => setSelectedContact(lead)}
                className={styles.profileCard}
                style={{
                  '--dept-accent': theme.accent,
                  '--dept-soft': theme.soft,
                }}
              >
                <div className={styles.profileBanner}>
                  <span className={`${styles.statusBadge} ${styles.profileFloatingBadge} ${styles[`status_${lead.status || 'new'}`]}`}>
                    {lead.status || 'new'}
                  </span>
                </div>

                <div className={styles.profileAvatarWrap}>
                  <span className={styles.profileAvatarOrb}>{getInitials(lead.fullName)}</span>
                </div>

                <div className={styles.profileBody}>
                  <h3 className={styles.profileName}>{lead.fullName}</h3>
                  <span className={styles.profileRole}>{lead.projectType}</span>
                  <span className={styles.profileSub}>{lead.businessName || 'Independent Founder'}</span>

                  <div className={styles.profileStatsBox}>
                    <div className={styles.profileStatItem}>
                      <span className={styles.profileStatLabel}>Budget</span>
                      <span className={styles.profileStatVal} style={lead.budgetRange ? { color: 'var(--accent)' } : undefined}>
                        {lead.budgetRange || 'TBD'}
                      </span>
                    </div>
                    <div className={styles.profileStatItem}>
                      <span className={styles.profileStatLabel}>Timeline</span>
                      <span className={styles.profileStatVal}>{lead.timeline || 'Flexible'}</span>
                    </div>
                    <div className={styles.profileStatItem}>
                      <span className={styles.profileStatLabel}>Region</span>
                      <span className={styles.profileStatVal}>{lead.country}</span>
                    </div>
                  </div>
                </div>

                <div className={styles.profileFoot}>
                  <span>Received {shortDate(lead.createdAt)}</span>
                  <span className={styles.profileActionText}>Open Brief →</span>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </>
  )
}
