export const CAREER_DEPARTMENTS = [
  {
    id: 'web',
    label: 'Web Development',
    category: 'Web Development',
    workMode: 'Remote',
    compensation: '₹25k – ₹68k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585696/web-dev_p5r0nz.png',
  },
  {
    id: 'app',
    label: 'App Development',
    category: 'App Development',
    workMode: 'Remote',
    compensation: '₹25k – ₹60k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585696/app-dev_whkmpg.png',
  },
  {
    id: 'automation',
    label: 'AI & Automation',
    category: 'AI & Automation',
    workMode: 'Remote',
    compensation: '₹25k – ₹58k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585697/ai_na679c.png',
  },
  {
    id: 'marketing',
    label: 'Performance Marketing',
    category: 'Performance Marketing',
    workMode: 'Remote',
    compensation: '₹22k – ₹50k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585698/performance-marketing_bqyr1g.png',
  },
  {
    id: 'social',
    label: 'Social Media & Content',
    category: 'Social Media & Content',
    workMode: 'Remote',
    compensation: '₹18k – ₹40k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585698/social-media_tj4ugg.png',
  },
  {
    id: 'growth',
    label: 'Client Relations & Growth',
    category: 'Client Relations & Growth',
    workMode: 'Remote',
    compensation: '₹18k – ₹45k / mo + Incentives',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585697/growth_b3fiel.png',
  },
  {
    id: 'design',
    label: 'UI/UX & Brand Design',
    category: 'UI/UX & Brand Design',
    workMode: 'Remote',
    compensation: '₹20k – ₹50k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585697/ui-ux_jjmfc8.png',
  },
]

export const EXPERIENCE_LEVELS = [
  'Fresher',
  '0-1 Yr',
  '1-3 Yrs',
  '3+ Yrs',
]

export const CAREER_ROLES = [
  // ── 01. WEB DEVELOPMENT ──
  {
    slug: 'full-stack-developer',
    category: 'Web Development',
    deptId: 'web',
    title: 'Full-Stack Developer (MERN)',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹30k – ₹65k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585696/web-dev_p5r0nz.png',
    summary:
      'Architect production React interfaces, Node.js/Express APIs, MongoDB schemas, and secure client admin dashboards.',
    responsibilities: [
      'Build clean REST APIs with Zod validation & RBAC authentication',
      'Ship responsive React/Vite frontends with Lighthouse 95+ speed',
      'Maintain production reliability, pooling & error handling',
    ],
    suggestedSkills: ['React / Vite', 'Node.js & Express', 'MongoDB', 'TypeScript', 'REST Security'],
  },
  {
    slug: 'frontend-motion-engineer',
    category: 'Web Development',
    deptId: 'web',
    title: 'Frontend & Motion Engineer',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹25k – ₹50k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585696/web-dev_p5r0nz.png',
    summary:
      'Craft luxury editorial landing pages and tactile SaaS dashboards with Framer Motion springs, Lenis scroll, and accessibility.',
    responsibilities: [
      'Translate custom concepts into clean modular CSS & React components',
      'Build spring-physics micro-interactions & smooth scroll choreography',
      'Ensure flawless responsive scaling from 320px phones to 4K screens',
    ],
    suggestedSkills: ['React', 'Framer Motion', 'GSAP / Lenis', 'CSS Modules', 'Web Vitals'],
  },
  {
    slug: 'backend-api-architect',
    category: 'Web Development',
    deptId: 'web',
    title: 'Backend & API Architect',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹32k – ₹68k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585696/web-dev_p5r0nz.png',
    summary:
      'Design resilient Node.js microservices, strict RBAC auth boundaries, webhook queues, and fast indexed MongoDB models.',
    responsibilities: [
      'Own clean REST schemas, JWT HttpOnly auth & rate-limiting rules',
      'Optimize aggregation pipelines and webhook reliability',
      'Ensure production uptime, structured logging & error recovery',
    ],
    suggestedSkills: ['Node.js', 'Express', 'MongoDB Indexes', 'Auth & RBAC', 'Zod Validation'],
  },

  // ── 02. APP DEVELOPMENT ──
  {
    slug: 'react-native-developer',
    category: 'App Development',
    deptId: 'app',
    title: 'React Native Developer',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹28k – ₹60k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585696/app-dev_whkmpg.png',
    summary:
      'Engineer fluid 60fps Android & iOS business apps like PropVia and Docket14 with offline sync and real-time push alerts.',
    responsibilities: [
      'Build responsive cross-platform screens & smooth gestures',
      'Integrate push alerts, deep links, and offline-first local cache',
      'Package and ship production APK / Play Store releases cleanly',
    ],
    suggestedSkills: ['React Native', 'Expo / Bare CLI', 'Reanimated', 'Push Notifications', 'Mobile UI'],
  },
  {
    slug: 'mobile-qa-release-engineer',
    category: 'App Development',
    deptId: 'app',
    title: 'Mobile QA & Release Engineer',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹22k – ₹42k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585696/app-dev_whkmpg.png',
    summary:
      'Bulletproof Android APK & iOS releases across device viewports, offline edge states, push notifications, and real-time sync.',
    responsibilities: [
      'Test live mobile builds across Android & iOS screen sizes',
      'Verify push notification triggers, offline cache & auth sessions',
      'Own clean regression checklists before client production rollouts',
    ],
    suggestedSkills: ['APK Testing', 'Mobile QA', 'API Debugging', 'Play Console', 'Bug Triage'],
  },

  // ── 03. AI & AUTOMATION ──
  {
    slug: 'automation-ai-engineer',
    category: 'AI & Automation',
    deptId: 'automation',
    title: 'Automation & AI Engineer',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹25k – ₹58k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585697/ai_na679c.png',
    summary:
      'Wire WhatsApp Cloud API workflows, webhook routers, and intelligent LLM qualification pipelines that replace manual sheets.',
    responsibilities: [
      'Build multi-step n8n, webhook, and WhatsApp Business automations',
      'Design structured LLM prompts for instant inquiry qualification',
      'Connect web forms cleanly to Google Sheets, Resend, and CRMs',
    ],
    suggestedSkills: ['WhatsApp API', 'n8n / Webhooks', 'Node.js', 'LLM Workflows', 'CRM Integrations'],
  },
  {
    slug: 'whatsapp-crm-workflow-builder',
    category: 'AI & Automation',
    deptId: 'automation',
    title: 'WhatsApp & CRM Workflow Builder',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹22k – ₹48k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585697/ai_na679c.png',
    summary:
      'Deploy custom PropVia routing pipelines connecting Meta lead forms directly to broker & sales teams.',
    responsibilities: [
      'Configure WhatsApp Cloud API templates and auto-assignment flows',
      'Map Meta/Google ad webhooks directly into live CRM boards',
      'Monitor delivery telemetry and zero-drop lead routing SLAs',
    ],
    suggestedSkills: ['Meta Cloud API', 'Make / n8n', 'Webhooks', 'CRM Mapping', 'JSON / REST'],
  },

  // ── 04. PERFORMANCE MARKETING ──
  {
    slug: 'performance-marketer',
    category: 'Performance Marketing',
    deptId: 'marketing',
    title: 'Performance Marketer',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹25k – ₹50k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585698/performance-marketing_bqyr1g.png',
    summary:
      'Launch and scale Meta, LinkedIn, and Google lead campaigns wired directly into automated WhatsApp qualification funnels.',
    responsibilities: [
      'Run A/B creative tests across Meta Ads, Google & LinkedIn',
      'Optimize CPL, landing-page conversions, and retargeting cohorts',
      'Sync ad leads seamlessly into PropVia & client CRM pipelines',
    ],
    suggestedSkills: ['Meta Ads', 'LinkedIn Campaigns', 'Google Ads', 'GA4 / Pixel', 'Ad Copywriting'],
  },
  {
    slug: 'seo-conversion-strategist',
    category: 'Performance Marketing',
    deptId: 'marketing',
    title: 'SEO & Google Growth Specialist',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹20k – ₹40k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585698/performance-marketing_bqyr1g.png',
    summary:
      'Drive high-intent organic traffic via technical SEO, schema markup, landing optimization, and local GBP ranking dominance.',
    responsibilities: [
      'Audit Core Web Vitals, technical SEO, and structured schema tags',
      'Scale Google Business Profiles for local high-ticket service brands',
      'Write high-converting landing copy backed by search intent',
    ],
    suggestedSkills: ['Technical SEO', 'Google Search Console', 'GBP Optimization', 'On-Page Copy', 'GA4'],
  },

  // ── 05. SOCIAL MEDIA & CONTENT ──
  {
    slug: 'content-creator-reel-anchor',
    category: 'Social Media & Content',
    deptId: 'social',
    title: 'Content Creator & Reel Anchor',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹18k – ₹35k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585698/social-media_tj4ugg.png',
    summary:
      'Front high-retention Hindi & English short-form video shoots, write 3-second opening hooks, and craft organic brand reels.',
    responsibilities: [
      'Script and present crisp 30–60s Instagram & LinkedIn reels',
      'Shoot real-world walkthroughs and product explainers on location',
      'Track watch-time hooks & audience retention per campaign',
    ],
    suggestedSkills: ['Reel Anchoring', '3s Hook Scripts', 'Hindi & English', 'On-Site Shoots', 'IG Trends'],
  },
  {
    slug: 'short-form-video-editor',
    category: 'Social Media & Content',
    deptId: 'social',
    title: 'Short-Form Video Editor',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹20k – ₹40k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585698/social-media_tj4ugg.png',
    summary:
      'Turn raw walkthrough and studio footage into snappy vertical reels with kinetic typography, crisp sound design, and pacing.',
    responsibilities: [
      'Edit vertical Reels, YouTube Shorts, and crisp LinkedIn promos',
      'Add clean motion graphics, captions, sound beds & color grades',
      'Deliver fast turnarounds while keeping visual quality sharp',
    ],
    suggestedSkills: ['Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Kinetic Type', 'Sound Design'],
  },
  {
    slug: 'social-media-strategist',
    category: 'Social Media & Content',
    deptId: 'social',
    title: 'Social Media Strategist',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹18k – ₹32k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585698/social-media_tj4ugg.png',
    summary:
      'Own editorial calendars, founder LinkedIn positioning, and organic distribution engines built to drive inbound inquiries.',
    responsibilities: [
      'Plan weekly content calendars for Instagram & LinkedIn growth',
      'Turn client case studies into high-saving carousels & hooks',
      'Analyze reach, saves, and profile-to-WhatsApp conversion rates',
    ],
    suggestedSkills: ['Content Strategy', 'LinkedIn Growth', 'Carousel Copy', 'Analytics', 'Brand Voice'],
  },
  {
    slug: 'copywriter-hook-strategist',
    category: 'Social Media & Content',
    deptId: 'social',
    title: 'Copywriter & Hook Strategist',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹18k – ₹32k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585698/social-media_tj4ugg.png',
    summary:
      'Write punchy landing-page copy, 3-second reel hooks, and crisp B2B LinkedIn posts without generic AI fluff.',
    responsibilities: [
      'Write high-clarity landing page sections and case study narratives',
      'Craft founder ghostwriting posts & ad headline variations',
      'Refine conversational scripts that drive WhatsApp inquiries',
    ],
    suggestedSkills: ['Direct-Response Copy', 'Hooks & Scripts', 'B2B LinkedIn', 'UX Writing', 'Hindi & English'],
  },
  {
    slug: 'on-site-videographer',
    category: 'Social Media & Content',
    deptId: 'social',
    title: 'On-Site Videographer & Shooter',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹20k – ₹38k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585698/social-media_tj4ugg.png',
    summary:
      'Shoot clean architectural walkthroughs, founder podcasts, and crisp studio B-roll using natural light & gimbal framing.',
    responsibilities: [
      'Capture vertical 4K site walkthroughs for luxury real-estate clients',
      'Manage wireless lav audio, lighting setup, and clean gimbal pans',
      'Deliver well-organized raw footage ready for fast edit sprints',
    ],
    suggestedSkills: ['Gimbal Framing', 'iPhone / Mirrorless', 'Studio Lighting', 'Audio Setup', 'Walkthroughs'],
  },

  // ── 06. CLIENT RELATIONS & GROWTH (Calling, Sales, Onboarding) ──
  {
    slug: 'client-success-executive',
    category: 'Client Relations & Growth',
    deptId: 'growth',
    title: 'Client Success Executive',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹18k – ₹32k / mo + Incentives',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585697/growth_b3fiel.png',
    summary:
      'Be the sharp first voice for inbound founders — run clarity calls, schedule live demos, and keep active accounts moving fast.',
    responsibilities: [
      'Respond swiftly to inbound WhatsApp & website project requests',
      'Understand business bottlenecks and book structured founder demos',
      'Maintain clean lead statuses inside our internal CRM',
    ],
    suggestedSkills: ['Client Communication', 'Discovery Calls', 'CRM Pipeline', 'English & Hindi', 'Follow-Ups'],
  },
  {
    slug: 'business-development-associate',
    category: 'Client Relations & Growth',
    deptId: 'growth',
    title: 'Business Development Associate',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹20k – ₹40k / mo + Incentives',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585697/growth_b3fiel.png',
    summary:
      'Qualify incoming leads across websites, automation, and custom SaaS, prepare tailored proposals, and close high-value retainers.',
    responsibilities: [
      'Turn warm inbound leads into scoped discovery conversations',
      'Present relevant case studies like KIN Property & PropVia clearly',
      'Own proposal follow-ups cleanly from pitch to kick-off',
    ],
    suggestedSkills: ['Consultative Sales', 'Proposal Framing', 'Lead Qualification', 'B2B Pitches', 'Negotiation'],
  },
  {
    slug: 'enterprise-outreach-specialist',
    category: 'Client Relations & Growth',
    deptId: 'growth',
    title: 'Enterprise Outreach Specialist',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹22k – ₹45k / mo + Incentives',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585697/growth_b3fiel.png',
    summary:
      'Build personalized LinkedIn & founder outreach pipelines using sharp value audits and custom product Looms rather than spam.',
    responsibilities: [
      'Research target agencies & SMBs on LinkedIn for tailored outreach',
      'Write concise, value-led DMs and coordinate warm intro calls',
      'Collaborate directly with engineering on pitch demos',
    ],
    suggestedSkills: ['LinkedIn Prospecting', 'Cold Messaging', 'Loom Walkthroughs', 'Pipeline CRM', 'B2B Outreach'],
  },
  {
    slug: 'onboarding-specialist',
    category: 'Client Relations & Growth',
    deptId: 'growth',
    title: 'Client Onboarding Specialist',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹18k – ₹30k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585697/growth_b3fiel.png',
    summary:
      'Guide new client teams smoothly onto custom portals and PropVia apps — ensuring day-one adoption with zero friction.',
    responsibilities: [
      'Run hands-on onboarding sessions for client admins & field teams',
      'Collect structured launch assets and coordinate handover QA',
      'Document feedback concisely for product & engineering sprints',
    ],
    suggestedSkills: ['Product Walkthroughs', 'Team Training', 'SOP Writing', 'Client Empathy', 'Issue Triage'],
  },

  // ── 07. UI/UX & BRAND DESIGN ──
  {
    slug: 'ui-ux-product-designer',
    category: 'UI/UX & Brand Design',
    deptId: 'design',
    title: 'UI/UX Product Designer',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹24k – ₹50k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585697/ui-ux_jjmfc8.png',
    summary:
      'Shape calm editorial SaaS dashboards, interactive design tokens, and mobile-first user flows built directly in Figma.',
    responsibilities: [
      'Design crisp Figma component systems for dark & light interfaces',
      'Map intuitive CRM & intake workflows with minimal cognitive load',
      'Pair directly with frontend engineers on micro-interaction polish',
    ],
    suggestedSkills: ['Figma Systems', 'SaaS UX', 'Design Tokens', 'Prototyping', 'Mobile First'],
  },
  {
    slug: 'motion-thumbnail-designer',
    category: 'UI/UX & Brand Design',
    deptId: 'design',
    title: 'Brand & Visual Designer',
    workMode: 'Remote',
    employmentType: 'Paid · Full-Time',
    compensation: '₹20k – ₹38k / mo',
    previewImg: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585697/ui-ux_jjmfc8.png',
    summary:
      'Craft cohesive brand identities, architectural pitch decks, social carousels, and clean web visual direction.',
    responsibilities: [
      'Build distinctive brand kits, color systems, and typography scales',
      'Design scroll-stopping LinkedIn carousels & crisp product showcases',
      'Maintain high editorial consistency across client launches',
    ],
    suggestedSkills: ['Figma', 'Brand Systems', 'Illustrator', 'Typography', 'Pitch Decks'],
  },
]
