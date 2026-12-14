import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BsArrowLeft, BsEye, BsEyeSlash, BsShieldLock } from 'react-icons/bs'
import api from '../../api/api.js'
import ThemeToggle from '../../components/Theme/ThemeToggle.jsx'
import styles from './Admin.module.css'

export default function AdminAuthCard({
  setupStatus,
  currentUser,
  onAuthenticated,
  onSignout,
}) {
  const [mode, setMode] = useState('signin')
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    setupKey: '',
  })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  // Logged in as a non-admin account
  if (currentUser && currentUser.role !== 'admin') {
    return (
      <div className={styles.adminShellNoSidebar}>
        <div className={styles.authCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className={styles.brandSub}>ACCESS RESTRICTED</span>
            <ThemeToggle />
          </div>
          <h1 className={styles.pageTitle}>Founder Privileges Required</h1>
          <p className={styles.pageSubtitle}>
            Signed in as <strong>{currentUser.email}</strong> ({currentUser.role}), which does not have Admin permissions.
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" onClick={onSignout} className={styles.goldBtn}>
              Sign Out &amp; Switch Account
            </button>
            <Link to="/" className={styles.secondaryBtn}>
              Back to VeltaZ
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const handleSignin = async (e) => {
    e.preventDefault()
    if (!form.email.trim() || !form.password) {
      setError('Enter both email and password.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post('/auth/signin', {
        email: form.email.trim(),
        password: form.password,
      })
      if (data?.user) {
        onAuthenticated(data.user)
      }
    } catch (err) {
      setError(err.userMessage || 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  const handleBootstrap = async (e) => {
    e.preventDefault()
    if (!form.setupKey.trim() || !form.name.trim() || !form.email.trim() || form.password.length < 10) {
      setError('Fill Setup Key, Name, Email, and a Password (10+ characters).')
      return
    }
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post('/auth/bootstrap', {
        setupKey: form.setupKey.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      })
      if (data?.user) {
        onAuthenticated(data.user)
      }
    } catch (err) {
      setError(err.userMessage || 'Setup failed. Check your Setup Key.')
    } finally {
      setLoading(false)
    }
  }

  const needsSetup = Boolean(setupStatus?.needsAdminSetup)
  const bootstrapEnabled = Boolean(setupStatus?.bootstrapEnabled)

  return (
    <div className={styles.adminShellNoSidebar}>
      <div className={styles.authCard}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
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
              <span className={styles.brandSub}>Founder Console</span>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <div>
          <h1 className={styles.pageTitle}>
            {mode === 'bootstrap' ? 'Create Founder Admin' : 'Sign In to Console'}
          </h1>
          <p className={styles.pageSubtitle} style={{ marginTop: '4px' }}>
            {mode === 'bootstrap'
              ? 'One-time setup guarded by your server ADMIN_SETUP_KEY.'
              : 'Manage live job openings, salaries, candidate resumes, and project leads.'}
          </p>
        </div>

        {needsSetup && (
          <div className={styles.alertBox}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, marginBottom: '4px' }}>
              <BsShieldLock aria-hidden="true" />
              <span>First-Time Admin Setup</span>
            </div>
            {bootstrapEnabled ? (
              <div>
                No admin exists yet. Use your server <code>ADMIN_SETUP_KEY</code> to create the founder account directly.
                <div style={{ marginTop: '8px' }}>
                  <button
                    type="button"
                    className={styles.textLinkBtn}
                    onClick={() => {
                      setMode(mode === 'bootstrap' ? 'signin' : 'bootstrap')
                      setError('')
                    }}
                  >
                    {mode === 'bootstrap' ? 'Back to Sign In' : 'Create Founder Admin Now →'}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                No admin user found in MongoDB yet. Run this command once in your terminal:
                <pre className={styles.codeSnippet}>cd backend &amp;&amp; npm run create-admin</pre>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className={styles.errorBox} role="alert">
            {error}
          </div>
        )}

        <form onSubmit={mode === 'bootstrap' ? handleBootstrap : handleSignin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {mode === 'bootstrap' && (
            <>
              <div className={styles.fieldGroup}>
                <label htmlFor="admin-setup-key" className={styles.fieldLabel}>
                  Server Setup Key *
                </label>
                <input
                  id="admin-setup-key"
                  name="setupKey"
                  type="password"
                  value={form.setupKey}
                  onChange={handleChange}
                  placeholder="Matches ADMIN_SETUP_KEY in .env"
                  className={styles.inputField}
                  required
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="admin-name" className={styles.fieldLabel}>
                  Founder Name *
                </label>
                <input
                  id="admin-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Akay"
                  className={styles.inputField}
                  required
                />
              </div>
            </>
          )}

          <div className={styles.fieldGroup}>
            <label htmlFor="admin-email" className={styles.fieldLabel}>
              Email Address *
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              placeholder="founder@veltalabs.net"
              className={styles.inputField}
              required
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="admin-password" className={styles.fieldLabel}>
              Password *
            </label>
            <div className={styles.passwordWrap}>
              <input
                id="admin-password"
                name="password"
                type={showPass ? 'text' : 'password'}
                autoComplete={mode === 'bootstrap' ? 'new-password' : 'current-password'}
                value={form.password}
                onChange={handleChange}
                placeholder={mode === 'bootstrap' ? 'Minimum 10 characters' : 'Enter your password'}
                className={styles.inputField}
                style={{ paddingRight: '38px' }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                className={styles.passwordToggle}
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <BsEyeSlash /> : <BsEye />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className={styles.goldBtn} style={{ width: '100%', padding: '11px 16px' }}>
            {loading
              ? 'Verifying...'
              : mode === 'bootstrap'
                ? 'Create Founder Account'
                : 'Sign In to Admin'}
          </button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid var(--border)' }}>
          <Link to="/" className={styles.ghostLinkBtn} style={{ flex: 'none' }}>
            <BsArrowLeft aria-hidden="true" />
            <span>VeltaZ Site</span>
          </Link>
          <span style={{ fontSize: '11px', color: 'var(--text2)', fontFamily: 'var(--font-mono)' }}>
            HttpOnly JWT · RBAC
          </span>
        </div>
      </div>
    </div>
  )
}
