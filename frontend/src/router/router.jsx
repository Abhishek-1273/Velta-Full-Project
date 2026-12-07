import { lazy, Suspense } from 'react'
import { createBrowserRouter, redirect } from 'react-router-dom'

// ── Layouts & Core (Eager)
import RootLayout from '../layouts/App.jsx'
import RootError from '../pages/errors/RootError.jsx'
import NotFound from '../pages/errors/NotFound.jsx'

// ── Lazy-Loaded Pages (Code-Split on Demand)
// The build adds a modulepreload hint for each route's chunk in that route's HTML (scripts/prerender-plugin.mjs),
// so lazy loading does not add a request waterfall.
const Home = lazy(() => import('../pages/Home/Home.jsx'))
const About = lazy(() => import('../pages/About/About.jsx'))
const Careers = lazy(() => import('../pages/Careers/Careers.jsx'))
const Contact = lazy(() => import('../pages/Contact/Contact.jsx'))
const CaseStudies = lazy(() => import('../pages/CaseStudies/CaseStudies.jsx'))
const PropVia = lazy(() => import('../pages/PropVia/PropVia.jsx'))
const Docket14 = lazy(() => import('../pages/Docket14/Docket14.jsx'))
const KinProperty = lazy(() => import('../pages/KinProperty/KinProperty.jsx'))
const Services = lazy(() => import('../pages/Services/Services.jsx'))
const WebsiteDevelopment = lazy(() => import('../pages/WebsiteDevelopment/WebsiteDevelopment.jsx'))
const MobileAppDevelopment = lazy(() => import('../pages/MobileAppDevelopment/MobileAppDevelopment.jsx'))
const SeoBloggingGbp = lazy(() => import('../pages/SeoBloggingGbp/SeoBloggingGbp.jsx'))
const AutomationSystems = lazy(() => import('../pages/AutomationSystems/AutomationSystems.jsx'))
const PerformanceMarketing = lazy(() => import('../pages/PerformanceMarketing/PerformanceMarketing.jsx'))
const ContentStudio = lazy(() => import('../pages/ContentStudio/ContentStudio.jsx'))
const PrivacyPolicy = lazy(() => import('../pages/PrivacyPolicy/PrivacyPolicy.jsx'))
const Terms = lazy(() => import('../pages/Terms/Terms.jsx'))
const Admin = lazy(() => import('../pages/Admin/Admin.jsx'))
const MotionScope = lazy(() => import('../components/Animation/MotionScope.jsx'))

// Loading state tall enough to keep the footer below the fold, so it does not shift when the page arrives
const PageLoader = () => (
  <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-label="Loading page">
    <div
      style={{
        width: '32px',
        height: '32px',
        border: '3px solid var(--border)',
        borderTopColor: 'var(--accent)',
        borderRadius: '50%',
        animation: 'veltaSpin 0.75s linear infinite',
      }}
    />
  </div>
)

const withSuspense = (Component) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
)

const withMotionSuspense = (Component) => (
  <Suspense fallback={<PageLoader />}>
    <MotionScope>
      <Component />
    </MotionScope>
  </Suspense>
)

// Primary Application Routes
export const router = createBrowserRouter([
  {
    id: 'root',
    path: '/',
    element: <RootLayout />,
    errorElement: <RootError />,
    children: [
      // ── Core Pages
      { index: true, element: withMotionSuspense(Home) },
      { path: 'about', element: withMotionSuspense(About) },
      { path: 'careers', element: withMotionSuspense(Careers) },
      { path: 'career', loader: () => redirect('/careers') },
      { path: 'jobs', loader: () => redirect('/careers') },
      { path: 'hiring', loader: () => redirect('/careers') },
      { path: 'contact', element: withSuspense(Contact) },

      // ── Work & Case Studies
      { path: 'case-studies', element: withSuspense(CaseStudies) },
      { path: 'case-study', loader: () => redirect('/case-studies') },
      { path: 'products', loader: () => redirect('/case-studies') },

      // ── Clean Top-Level Tools & Platforms
      { path: 'propvia', element: withSuspense(PropVia) },
      { path: 'kinflow', loader: () => redirect('/propvia') },
      { path: 'whatsflow', loader: () => redirect('/propvia') },
      { path: 'docket14', element: withSuspense(Docket14) },
      { path: 'kin-property', element: withMotionSuspense(KinProperty) },
      { path: 'deck-demo', loader: () => redirect('/case-studies') },

      // ── Card Preview aliases (Redirect to Contact VIP Card)
      { path: 'card-preview', loader: () => redirect('/contact') },
      { path: 'card-playground', loader: () => redirect('/contact') },
      { path: 'credit-card', loader: () => redirect('/contact') },
      { path: 'card-lab', loader: () => redirect('/contact') },

      // Legacy / alternate route aliases (seamless redirects)
      { path: 'products/whatsflow', loader: () => redirect('/propvia') },
      { path: 'products/kinflow', loader: () => redirect('/propvia') },
      { path: 'products/propvia', loader: () => redirect('/propvia') },
      { path: 'products/docket14', loader: () => redirect('/docket14') },
      { path: 'products/kin-property', loader: () => redirect('/kin-property') },
      { path: 'case-studies/whatsflow', loader: () => redirect('/propvia') },
      { path: 'case-studies/kinflow', loader: () => redirect('/propvia') },
      { path: 'case-studies/propvia', loader: () => redirect('/propvia') },
      { path: 'case-studies/docket14', loader: () => redirect('/docket14') },
      { path: 'case-studies/kin-property', loader: () => redirect('/kin-property') },
      { path: 'case-studies/kin-property-management', loader: () => redirect('/kin-property') },
      { path: 'case-studies/content-studio', loader: () => redirect('/content') },

      // ── Services & Offerings (Clean direct routes)
      { path: 'services', element: withSuspense(Services) },
      { path: 'website-development', element: withMotionSuspense(WebsiteDevelopment) },
      { path: 'web-development', loader: () => redirect('/website-development') },
      { path: 'software-development', loader: () => redirect('/website-development') },

      { path: 'mobile-app-development', element: withMotionSuspense(MobileAppDevelopment) },
      { path: 'cross-platform-apps', loader: () => redirect('/mobile-app-development') },

      { path: 'seo-blogging-google-business-profile', element: withMotionSuspense(SeoBloggingGbp) },
      { path: 'seo-blogging-gbp', loader: () => redirect('/seo-blogging-google-business-profile') },

      { path: 'automation-systems', element: withMotionSuspense(AutomationSystems) },
      { path: 'automations', loader: () => redirect('/automation-systems') },

      { path: 'performance-marketing', element: withMotionSuspense(PerformanceMarketing) },
      { path: 'paid-campaigns', loader: () => redirect('/performance-marketing') },
      { path: 'digital-marketing', loader: () => redirect('/performance-marketing') },

      { path: 'content', element: withMotionSuspense(ContentStudio) },

      // Backward-compatibility: redirect legacy /services/* to clean top-level routes
      { path: 'services/website-development', loader: () => redirect('/website-development') },
      { path: 'services/web-development', loader: () => redirect('/website-development') },
      { path: 'services/software-development', loader: () => redirect('/website-development') },
      { path: 'services/seo-blogging-google-business-profile', loader: () => redirect('/seo-blogging-google-business-profile') },
      { path: 'services/seo-blogging-gbp', loader: () => redirect('/seo-blogging-google-business-profile') },
      { path: 'services/mobile-app-development', loader: () => redirect('/mobile-app-development') },
      { path: 'services/cross-platform-apps', loader: () => redirect('/mobile-app-development') },
      { path: 'services/performance-marketing', loader: () => redirect('/performance-marketing') },
      { path: 'services/paid-campaigns', loader: () => redirect('/performance-marketing') },
      { path: 'services/automation-systems', loader: () => redirect('/automation-systems') },
      { path: 'services/automations', loader: () => redirect('/automation-systems') },
      { path: 'services/digital-marketing', loader: () => redirect('/performance-marketing') },

      // ── Legal & Policies
      { path: 'privacy-policy', element: withSuspense(PrivacyPolicy) },
      { path: 'privacy', loader: () => redirect('/privacy-policy') },
      { path: 'terms', element: withSuspense(Terms) },
      { path: 'terms-and-conditions', loader: () => redirect('/terms') },

      // ── Founder Admin Console
      { path: 'admin', element: withMotionSuspense(Admin) },
      { path: 'admin/login', loader: () => redirect('/admin') },

      // ── 404 Catch-All
      { path: '*', element: <NotFound /> },
    ],
  },
])
