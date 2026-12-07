

// Capabilities disciplines
export const offers = [
  {
    key: 'web',
    tab: 'Website Development',
    to: '/website-development',
    badgeText: 'Full-Stack Web',
    badgeIcon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
        <polyline points="9 8 7 10 9 12" />
        <polyline points="15 8 17 10 15 12" />
      </svg>
    ),
    tag: 'Web & Custom Admin Portals',
    desc: 'Custom web platforms & enterprise portals.',
  },
  {
    key: 'app',
    tab: 'Mobile Applications',
    to: '/mobile-app-development',
    badgeText: 'iOS & Android',
    badgeIcon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="3" ry="3" />
        <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth="2.5" />
        <line x1="9" y1="5" x2="15" y2="5" />
      </svg>
    ),
    tag: 'iOS & Android Hybrid Apps',
    desc: 'High-performance iOS & Android builds.',
  },
  {
    key: 'auto',
    tab: 'Automation Systems',
    to: '/automation-systems',
    badgeText: '24/7 AI Auto',
    badgeIcon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="6" height="6" rx="1.5" />
        <rect x="16" y="3" width="6" height="6" rx="1.5" />
        <rect x="9" y="15" width="6" height="6" rx="1.5" />
        <path d="M5 9v3a2 2 0 0 0 2 2h5m0 0h5a2 2 0 0 0 2-2V9" />
      </svg>
    ),
    tag: 'PropVia & Real-Estate Routing',
    desc: 'Custom real-estate workflows & CRM lead routing.',
  },
  {
    key: 'seo',
    tab: 'SEO & Google Profile',
    to: '/seo-blogging-google-business-profile',
    badgeText: 'Organic Growth',
    badgeIcon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="10.5" cy="10.5" r="7" />
        <line x1="21" y1="21" x2="15.5" y2="15.5" />
        <polyline points="7.5 12 9.5 9.5 11.5 11 14 7.5" />
      </svg>
    ),
    tag: 'Google Business Profile & SEO',
    desc: 'Organic search visibility & Google ranking.',
  },
  {
    key: 'social',
    tab: 'Social Media & Content',
    to: '/content',
    badgeText: 'Studio Pro',
    badgeIcon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="23 7 16 12 23 17 23 7" />
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
        <circle cx="8.5" cy="12" r="2.5" />
      </svg>
    ),
    tag: 'Video, Reels & Brand Copy',
    desc: 'Brand identity, studio reels & copy.',
  },
  {
    key: 'ads',
    tab: 'Performance Marketing',
    to: '/performance-marketing',
    badgeText: 'Scalable ROI',
    badgeIcon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" />
        <line x1="12" y1="2" x2="12" y2="4" />
        <line x1="12" y1="20" x2="12" y2="22" />
      </svg>
    ),
    tag: 'Meta, Google & LinkedIn Ads',
    desc: 'Data-driven paid ads built for ROI.',
  },
]

// How VeltaZ works (4-stage engineering lifecycle)
export const steps = [
  {
    num: '01',
    phase: 'ALIGN',
    title: 'Align & Understand',
    desc: 'We start with clarity. We understand your business goals, workflows, and constraints before writing a single line of code.',
    imgLight: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1795352706/align-and-understand-soft_mmfoga.gif',
    imgDark: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1795352706/align-and-understand-darkbg_f7zu4k.gif'
  },
  {
    num: '02',
    phase: 'DESIGN',
    title: 'Design & Architecture',
    desc: 'Collaborative, thoughtful, and purpose-built. We design wireframes and architect clean schemas — avoiding noise and overengineering.',
    imgLight: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1795352706/design-and-architecture-soft_jgfdr3.gif',
    imgDark: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1795352706/design-and-architecture-darkbg_akugwa.gif'
  },
  {
    num: '03',
    phase: 'BUILD',
    title: 'Engineer & Deploy',
    desc: 'We develop in rapid high-velocity cycles — shipping real production value early, testing continuously, and adjusting fast.',
    imgLight: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1795352706/engineer-and-deploy-soft_x8o5pf.gif',
    imgDark: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1795352706/engineer-and-deploy-darkbg_lfwexn.gif'
  },
  {
    num: '04',
    phase: 'SCALE',
    title: 'Scale & Telemetry',
    desc: 'We stay present post-launch — managing telemetry, QA, automated pipelines, and continuous enhancements as your business expands.',
    imgLight: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1795352707/scale-and-telemetry-soft_qntsvc.gif',
    imgDark: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1795352707/scale-and-telemetry-darkbg_ondefn.gif'
  },
]

// Pinned Stacking Cards Data (Custom Tailored for both Light & Dark luxury modes)
export const veltaStackProjects = [
  {
    themeKey: 'kinflow',
    title: 'PropVia',
    titleAccent: 'Via',
    kicker: 'Custom Real-Estate Private App',
    badge: 'LIVE SYSTEM',
    description:
      'A dedicated real-estate WhatsApp automation app built for property agencies to route buyer inquiries, assign local brokers, and track site visits effortlessly.',
    features: [
      { title: 'Instant Lead Capture', desc: 'From property portals & ads', icon: 'chat' },
      { title: '24/7 AI Auto-Reply', desc: 'Smart real-estate qualification', icon: 'bolt' },
      { title: 'Broker Team Inbox', desc: 'Live site-visit pipeline', icon: 'team' },
      { title: 'Real-Time CRM Sync', desc: 'Locality zones & broker alerts', icon: 'sync' },
    ],
    link: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto,w_900/v1796498713/PropVia_Green_Workflow_Dashboard_dcxouw.png',
    url: '/propvia',
    cta: 'Explore PropVia →',
  },
  {
    themeKey: 'docket14',
    title: 'Docket14',
    titleAccent: '14',
    kicker: 'Legal Practice Management SaaS',
    badge: 'ACTIVE SAAS',
    description:
      'A unified legal management platform built for advocates and law firms to manage daily court hearings, client files, and confidential legal documents.',
    features: [
      { title: 'Court Hearing Alerts', desc: 'Daily causelist & digital diary', icon: 'calendar' },
      { title: 'Encrypted Case Vault', desc: 'Bank-grade document security', icon: 'lock' },
      { title: 'Client Directory', desc: 'Centralized history & notes', icon: 'folder' },
      { title: 'Multi-Device Access', desc: 'Seamless PC, tablet & phone', icon: 'device' },
    ],
    link: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto,w_900/v1793958347/docket14_kt5kfl.png',
    url: '/docket14',
    cta: 'Explore Docket14 →',
  },
  {
    themeKey: 'kin',
    title: 'KIN Property',
    titleAccent: 'Property',
    kicker: 'Real Estate & Property Platform',
    badge: 'PRODUCTION READY',
    description:
      'A high-performance real estate portal engineered for property developers and brokers to showcase premium properties and capture verified buyer enquiries.',
    features: [
      { title: 'Property Showcase', desc: 'High-res galleries & specs', icon: 'building' },
      { title: 'Instant WhatsApp Leads', desc: 'Direct click-to-call forms', icon: 'chat' },
      { title: 'Valuation & EMI Tool', desc: 'Built-in property calculator', icon: 'calculator' },
      { title: 'Fast Mobile Browsing', desc: 'Built for high-intent buyers', icon: 'sparkles' },
    ],
    link: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto,w_900/v1793958347/kin_igcfcn.png',
    url: '/kin-property',
    cta: 'Explore KIN Property →',
  },
]

