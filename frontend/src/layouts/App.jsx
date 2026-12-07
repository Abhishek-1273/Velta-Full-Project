import { lazy, Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ThemeProvider } from '../context/ThemeContext.jsx'
import Navbar from '../components/Navbar/Navbar.jsx'
import Footer from '../components/Footer/Footer.jsx'
import PageTransition from '../components/Animation/PageTransition.jsx'
import ScrollToTop from '../components/ScrollToTop/ScrollToTop.jsx'
import ErrorBoundary from '../components/ErrorBoundary/ErrorBoundary.jsx'
import WordLoader from '../components/Preloader/WordLoader.jsx'
import { applyRouteMeta } from '../seo/applyMeta.js'
import { whenIdle } from '../utils/webglSupport.js'

// The assistant widget is not needed for first paint: load it once the browser is idle
const VeltaChat = lazy(() => import('../components/VeltaChat/VeltaChat.jsx'))

export default function RootLayout() {
  const location = useLocation()

  // 1. Enforce manual scroll restoration so browsers do not retain stale scroll positions
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
  }, [])

  // 2. Instantly scroll to top on route pathname changes when no anchor hash is present
  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    }
  }, [location.pathname, location.hash])

  // Route metadata: title, description, canonical, robots, Open Graph, Twitter, JSON-LD
  useEffect(() => {
    applyRouteMeta(location.pathname)
  }, [location.pathname])

  const isAdminRoute = location.pathname.startsWith('/admin')
  const [chatReady, setChatReady] = useState(false)
  useEffect(() => whenIdle(() => setChatReady(true), 3000), [])

  useEffect(() => {
    if (isAdminRoute && typeof document !== 'undefined') {
      document.getElementById('pre-react-fallback')?.remove()
    }
  }, [isAdminRoute])

  return (
    <ThemeProvider>
      {!isAdminRoute && <WordLoader />}
      {!isAdminRoute && <Navbar />}
      {/* Main landmark; display: contents keeps the existing layout untouched */}
      <main id="main-content" style={{ display: 'contents' }}>
        <PageTransition>
          <ErrorBoundary name="PageContent" resetKey={location.pathname}>
            <Outlet />
          </ErrorBoundary>
        </PageTransition>
      </main>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <ScrollToTop />}
      {!isAdminRoute && (
        <ErrorBoundary name="VeltaChat">
          {chatReady && (
            <Suspense fallback={null}>
              <VeltaChat />
            </Suspense>
          )}
        </ErrorBoundary>
      )}
    </ThemeProvider>
  )
}
