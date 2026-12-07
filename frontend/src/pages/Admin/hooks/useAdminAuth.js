import { useEffect, useState } from 'react'
import api from '../../../api/api.js'

/** Resolves the current session and whether first-admin setup is still open. */
export function useAdminAuth() {
  const [authChecking, setAuthChecking] = useState(true)
  const [user, setUser] = useState(null)
  const [setupStatus, setSetupStatus] = useState({ needsAdminSetup: false, bootstrapEnabled: false })

  // Initial auth + setup check
  useEffect(() => {
    let mounted = true
    ;(async () => {
      const [meRes, setupRes] = await Promise.allSettled([api.get('/auth/me'), api.get('/auth/setup-status')])
      if (!mounted) return
      if (meRes.status === 'fulfilled' && meRes.value?.data?.user) {
        setUser(meRes.value.data.user)
      }
      if (setupRes.status === 'fulfilled' && setupRes.value?.data) {
        setSetupStatus(setupRes.value.data)
      }
      setAuthChecking(false)
    })()
    return () => {
      mounted = false
    }
  }, [])

  // Client-side role check is UX only; the backend must enforce authorisation on every /admin/* call.
  const isAdmin = user?.role === 'admin'

  return { authChecking, user, setUser, setupStatus, setSetupStatus, isAdmin }
}
