// Route-level SEO registry and tag builder.
// Single source of truth shared by the client (src/seo/applyMeta.js) and the build-time
// prerender step (scripts/prerender-plugin.mjs). Keep this file free of JSX/React imports.

export const SITE_URL = 'https://www.veltalabs.net'
export const SITE_NAME = 'VeltaZ'
export const SOCIAL_IMAGE = 'https://res.cloudinary.com/dqc1awrnc/image/upload/q_auto/v1796497781/og-image_zpfrdy.png'
export const SOCIAL_IMAGE_ALT = 'VeltaZ — custom software, web, mobile apps and intelligent automations'

export const NOT_FOUND_META = {
  title: 'Page not found | VeltaZ',
  description: 'The page you are looking for does not exist. Explore VeltaZ services, case studies or get in touch.',
}

export const ROUTE_META = {
  '/': {
    title: 'VeltaZ – Custom Software & Intelligent Automations',
    description: 'Engineering high-performance web platforms, custom mobile applications, SEO, and intelligent automation systems for modern businesses.',
  },
  '/services': {
    title: 'Services | Custom Software, Web, Mobile & AI Automations | VeltaZ',
    description: 'Explore VeltaZ engineering services: full-stack web platforms, mobile apps, marketing automation, SEO, and AI solutions.',
  },
  '/case-studies': {
    title: 'Case Studies & Client Work | VeltaZ',
    description: 'Discover how VeltaZ engineers high-impact software, mobile products, and workflow automation systems for modern companies.',
  },
  '/contact': {
    title: 'Contact VeltaZ | Discuss Your Project & Get In Touch',
    description: 'Get in touch with VeltaZ engineers to discuss software development, web applications, or custom automation systems.',
  },
  '/about': {
    title: 'About VeltaZ | Business Growth & Digital Systems',
    description: 'Learn about VeltaZ, a business growth and digital systems partner combining strategy, digital development, creative execution and automation to solve practical business problems.',
  },
  '/careers': {
    title: 'Careers at VeltaZ | Marketing, Engineering & Client Relations',
    description: 'Explore paid openings at VeltaZ across Marketing & Content, Application Development, and Growth & Client Relations. Apply directly in minutes.',
  },
  '/kin-property': {
    title: 'Kin Property Management Platform | Case Study | VeltaZ',
    description: 'End-to-end multi-tenant property management platform engineered by VeltaZ for frictionless tenant communications.',
  },
  '/propvia': {
    title: 'PropVia CRM | Custom Real-Estate Private App | VeltaZ',
    description: 'Dedicated custom real-estate WhatsApp lead routing and internal broker automation platform engineered by VeltaZ.',
  },
  '/docket14': {
    title: 'Docket14 Legal Management Suite | Case Study | VeltaZ',
    description: 'Cloud case management and compliance platform engineered for legal practitioners by VeltaZ.',
  },
  '/website-development': {
    title: 'Website Development Services | VeltaZ',
    description: 'VeltaZ builds fast business websites and custom web applications designed around real conversions and clean engineering.',
  },
  '/mobile-app-development': {
    title: 'Cross-Platform Mobile App Development | VeltaZ',
    description: 'VeltaZ engineers dedicated native iOS and Android apps with offline sync, fluid 60fps performance, and custom enterprise backend integrations.',
  },
  '/seo-blogging-google-business-profile': {
    title: 'SEO, Blogging & Google Business Profile Management | VeltaZ',
    description: 'VeltaZ helps businesses improve Google Search visibility through website SEO, helpful blog content and Google Business Profile management for eligible local businesses.',
  },
  '/automation-systems': {
    title: 'Business Automation Systems | WhatsApp, Excel, Lead & Email Automation | VeltaZ',
    description: 'Scale operations with custom business automations: WhatsApp query automation, Excel & Google Sheets sync, email drips, appointment booking, lead routing, and follow-up sequences by VeltaZ.',
  },
  '/performance-marketing': {
    title: 'Performance Marketing Services | Meta, Google, LinkedIn & AI Ads | VeltaZ',
    description: 'VeltaZ engineers high-ROI performance marketing across Meta Campaign Ads, Insta Boost, Google Search Ads, ChatGPT AI Ads, and LinkedIn B2B funnels.',
  },
  '/content': {
    title: 'Content Marketing | Reels, Video Editing & Social Branding | VeltaZ',
    description: 'High-retention Reels production, viral hook scripting, kinetic subtitles, and organic Instagram, Facebook & LinkedIn content marketing by VeltaZ.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | VeltaZ — Digital Systems & Software',
    description: 'VeltaZ privacy policy regarding client confidentiality, data protection, and digital system security.',
  },
  '/terms': {
    title: 'Terms of Service | VeltaZ — Digital Systems & Software',
    description: 'Terms of service and intellectual property frameworks governing VeltaZ engineering deliverables and software.',
  },
  '/admin': {
    title: 'Admin Console | VeltaZ Founder OS',
    description: 'Internal VeltaZ administration dashboard for open positions, candidate triage, and contact leads.',
  },
}

// Pages that describe a service offering get Service structured data.
const SERVICE_PATHS = [
  '/website-development',
  '/mobile-app-development',
  '/seo-blogging-google-business-profile',
  '/automation-systems',
  '/performance-marketing',
  '/content',
]

export function normalizePath(pathname = '/') {
  const p = pathname.replace(/\/+$/, '')
  return p === '' ? '/' : p
}

export function isKnownRoute(pathname) {
  return Object.prototype.hasOwnProperty.call(ROUTE_META, normalizePath(pathname))
}

export function isAdminPath(pathname) {
  return normalizePath(pathname).startsWith('/admin')
}

export function canonicalFor(pathname) {
  const p = normalizePath(pathname)
  return p === '/' ? `${SITE_URL}/` : `${SITE_URL}${p}`
}

function jsonLdFor(pathname, meta) {
  const p = normalizePath(pathname)
  const url = canonicalFor(p)
  const graph = []
  if (p !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: meta.title.split('|')[0].trim(), item: url },
      ],
    })
  }
  if (SERVICE_PATHS.includes(p)) {
    graph.push({
      '@type': 'Service',
      name: meta.title.split('|')[0].trim(),
      description: meta.description,
      url,
      provider: { '@id': `${SITE_URL}/#organization` },
      serviceType: meta.title.split('|')[0].trim(),
    })
  }
  return graph.length ? { '@context': 'https://schema.org', '@graph': graph } : null
}

/**
 * Returns the complete list of head tags for a pathname.
 * Each entry: { kind: 'title'|'meta'|'link'|'jsonld', key: CSS selector, attrs, text }
 */
export function buildHeadTags(pathname) {
  const known = isKnownRoute(pathname)
  const noindex = !known || isAdminPath(pathname)
  const meta = known ? ROUTE_META[normalizePath(pathname)] : NOT_FOUND_META
  const url = canonicalFor(pathname)
  const tags = [
    { kind: 'title', key: 'title', text: meta.title },
    { kind: 'meta', key: 'meta[name="description"]', attrs: { name: 'description', content: meta.description } },
    { kind: 'meta', key: 'meta[name="robots"]', attrs: { name: 'robots', content: noindex ? 'noindex, nofollow' : 'index, follow' } },
    { kind: 'meta', key: 'meta[property="og:type"]', attrs: { property: 'og:type', content: 'website' } },
    { kind: 'meta', key: 'meta[property="og:site_name"]', attrs: { property: 'og:site_name', content: SITE_NAME } },
    { kind: 'meta', key: 'meta[property="og:title"]', attrs: { property: 'og:title', content: meta.title } },
    { kind: 'meta', key: 'meta[property="og:description"]', attrs: { property: 'og:description', content: meta.description } },
    { kind: 'meta', key: 'meta[property="og:image"]', attrs: { property: 'og:image', content: SOCIAL_IMAGE } },
    { kind: 'meta', key: 'meta[property="og:image:width"]', attrs: { property: 'og:image:width', content: '1200' } },
    { kind: 'meta', key: 'meta[property="og:image:height"]', attrs: { property: 'og:image:height', content: '630' } },
    { kind: 'meta', key: 'meta[property="og:image:alt"]', attrs: { property: 'og:image:alt', content: SOCIAL_IMAGE_ALT } },
    { kind: 'meta', key: 'meta[name="twitter:card"]', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
    { kind: 'meta', key: 'meta[name="twitter:title"]', attrs: { name: 'twitter:title', content: meta.title } },
    { kind: 'meta', key: 'meta[name="twitter:description"]', attrs: { name: 'twitter:description', content: meta.description } },
    { kind: 'meta', key: 'meta[name="twitter:image"]', attrs: { name: 'twitter:image', content: SOCIAL_IMAGE } },
    { kind: 'meta', key: 'meta[name="twitter:image:alt"]', attrs: { name: 'twitter:image:alt', content: SOCIAL_IMAGE_ALT } },
  ]
  // Unknown URLs and the admin console must not claim a canonical, share URL or structured data.
  const indexable = known && !isAdminPath(pathname)
  if (indexable) {
    tags.push({ kind: 'link', key: 'link[rel="canonical"]', attrs: { rel: 'canonical', href: url } })
    tags.push({ kind: 'meta', key: 'meta[property="og:url"]', attrs: { property: 'og:url', content: url } })
    tags.push({ kind: 'meta', key: 'meta[name="twitter:url"]', attrs: { name: 'twitter:url', content: url } })
  }
  const ld = indexable ? jsonLdFor(pathname, meta) : null
  tags.push({ kind: 'jsonld', key: 'script#route-jsonld', text: ld ? JSON.stringify(ld) : '' })
  return { tags, noindex, known }
}
