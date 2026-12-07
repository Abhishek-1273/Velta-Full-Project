import styles from '../Admin.module.css'

export default function SecurityPanel({
  user,
  pwForm,
  setPwForm,
  pwSaving,
  handleChangePassword,
  handleSignoutAll,
}) {
  return (
    <div className={styles.securityCard}>
      <div>
        <span className={styles.brandSub}>FOUNDER ACCOUNT</span>
        <h2 className={styles.panelTitle} style={{ marginTop: '4px' }}>
          {user.name} ({user.email})
        </h2>
        <p className={styles.pageSubtitle} style={{ marginTop: '3px' }}>
          Role: <strong>{user.role}</strong> · HttpOnly JWT Cookie + Session Versioning Active
        </p>
      </div>

      <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '8px', borderTop: '1px solid var(--border)' }}>
        <h3 className={styles.panelTitle} style={{ fontSize: '14.5px' }}>Change Password</h3>

        <div className={styles.fieldGroup}>
          <label htmlFor="sec-curr-pw" className={styles.fieldLabel}>Current Password</label>
          <input
            id="sec-curr-pw"
            type="password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
            className={styles.inputField}
            required
          />
        </div>

        <div className={styles.formGrid2}>
          <div className={styles.fieldGroup}>
            <label htmlFor="sec-new-pw" className={styles.fieldLabel}>New Password (min 10 chars)</label>
            <input
              id="sec-new-pw"
              type="password"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
              className={styles.inputField}
              required
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="sec-conf-pw" className={styles.fieldLabel}>Confirm New Password</label>
            <input
              id="sec-conf-pw"
              type="password"
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
              className={styles.inputField}
              required
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
          <button type="submit" disabled={pwSaving} className={styles.goldBtn}>
            {pwSaving ? 'Updating...' : 'Update Password'}
          </button>
          <button type="button" onClick={handleSignoutAll} className={styles.dangerBtn}>
            Sign Out All Devices
          </button>
        </div>
      </form>
    </div>
  )
}
