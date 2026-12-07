import axios from 'axios'

/**
 * API base URL comes from VITE_API_URL (see .env.example).
 * - Dev: falls back to http://localhost:5000/api when unset.
 * - Production: the build script (scripts/check-env.mjs) refuses to build without it,
 *   so a missing value here only happens if the check was bypassed.
 */
function resolveBaseURL() {
  const raw = import.meta.env.VITE_API_URL
  if (raw) return String(raw).replace(/\/+$/, '')
  if (import.meta.env.DEV) return 'http://localhost:5000/api'
  console.error('[API] VITE_API_URL is missing in this production build. API requests will fail.')
  return ''
}

const api = axios.create({
  baseURL: resolveBaseURL(),
  withCredentials: true,
  // 60s timeout accommodates free-tier cloud container cold starts (15-45s)
  timeout: 60000,
})

// ── Response interceptor: normalize errors into err.userMessage ──
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.code === 'ECONNABORTED') {
      err.userMessage = 'Request timed out. The server is warming up. Please try again in a moment.'
    } else if (!err.response) {
      err.userMessage = 'Cannot reach the server. Please check your connection.'
    } else {
      err.userMessage =
        err.response.data?.message ||
        err.response.data?.error ||
        `Something went wrong (${err.response.status}). Please try again.`
    }
    return Promise.reject(err)
  }
)

export default api
