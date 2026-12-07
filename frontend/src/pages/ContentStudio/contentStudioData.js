import { FaFilm, FaBullseye, FaLayerGroup, FaSlidersH, FaInstagram, FaFacebookF, FaLinkedinIn } from 'react-icons/fa'

export const WHATSAPP_NUMBER = '919960240648'
export const WHATSAPP_STARTER_MSG = encodeURIComponent(
  "Hi VeltaZ! I'm interested in your Reel Starter Pack. I'd like to discuss my business requirements."
)
export const WHATSAPP_MULTI_MSG = encodeURIComponent(
  "Hi VeltaZ! I want to manage my Instagram, Facebook and LinkedIn business profiles in one package. Can we connect and discuss?"
)
export const WHATSAPP_STARTER_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_STARTER_MSG}`
export const WHATSAPP_MULTI_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MULTI_MSG}`

export const HERO_REELS = [
  {
    id: 0,
    views: '90K+ Views',
    label: 'Featured Reel Hit',
    img: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796498223/views-90k_alpasa.webp',
    reelUrl: 'https://www.instagram.com/reel/Db-K4qTKZP7/?lqvp=bXRiYmdvYWg3MWNt',
  },
  {
    id: 1,
    views: '100K+ Views',
    label: 'Organic Lead Reel',
    img: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796498224/views-100k_sg9ffs.webp',
    reelUrl: 'https://www.instagram.com/reel/DcF98sXqUhy/?evlk=MXhzdnA0cHhla3FqeA==',
  },
  {
    id: 2,
    views: '200K+ Views',
    label: 'Explore Hit',
    img: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796498224/views-200_ee925q.webp',
    reelUrl: 'https://www.instagram.com/reel/Ddbdzy_MIyU/?hvrq=NHl5a3pqMTNhbWts',
  },
]

export const PROOF_METRICS = [
  {
    target: 1000,
    format: (v) => (v >= 995 ? '1M+' : `${Math.round(v)}K+`),
    finalLabel: '1M+',
    lbl: 'Organic Video Views',
    detail: 'Zero paid boost',
    context: 'Driven via Reels Explore feed',
    visual: {
      kind: 'trend',
      values: [20, 28, 25, 42, 52, 60, 78, 96, 114, 140, 166, 198],
    },
  },
  {
    target: 1000,
    format: (v) => (v >= 995 ? '1K+' : `${Math.round(v)}+`),
    finalLabel: '1K+',
    lbl: 'Instagram Followers',
    detail: 'Local Pune buyers',
    context: 'Direct DM & WhatsApp leads',
    visual: {
      kind: 'bars',
      bins: [18, 24, 22, 30, 38, 36, 48, 56, 66, 74, 84, 92, 97, 100],
      activeFrom: 8,
    },
  },
  {
    target: 1000,
    format: (v) => `${Math.round(v).toLocaleString('en-US')}+`,
    finalLabel: '1,000+',
    lbl: 'Facebook Followers',
    detail: 'Meta organic reach',
    context: 'Consistent feed discovery',
    visual: {
      kind: 'uptime',
      heights: [0.45, 0.62, 0.54, 0.78, 0.68, 0.85, 0.72, 0.92, 0.88, 0.76, 0.95, 1, 0.84, 0.9, 0.96, 0.88, 1, 0.94, 0.82, 0.97, 1, 0.93],
    },
  },
]

export const PLATFORMS_LIST = [
  {
    name: 'Instagram',
    note: 'Reels, Stories & Carousels',
    icon: FaInstagram,
  },
  {
    name: 'Facebook',
    note: 'Business Page & Reels',
    icon: FaFacebookF,
  },
  {
    name: 'LinkedIn',
    note: 'Company Page & Thought Leadership',
    icon: FaLinkedinIn,
  },
]

export const SERVICES_LIST = [
  {
    num: '01',
    icon: FaFilm,
    tag: 'SHORT-FORM ENGINE',
    spanClass: 'serviceWide',
    title: 'Reels & Video Editing',
    desc: '3-second hooks, kinetic captions, and punchy 9:16 vertical cuts.',
  },
  {
    num: '02',
    icon: FaBullseye,
    tag: 'RETENTION STRATEGY',
    spanClass: 'serviceCompact',
    title: 'Content Strategy & Hooks',
    desc: 'Niche research, viral hook scripts, and buyer-first positioning.',
  },
  {
    num: '03',
    icon: FaLayerGroup,
    tag: 'VISUAL SYSTEMS',
    spanClass: 'serviceCompact',
    title: 'Carousels & Story Design',
    desc: 'Swipeable carousels and high-intent daily story frames.',
  },
  {
    num: '04',
    icon: FaSlidersH,
    tag: 'CONVERSION FUNNEL',
    spanClass: 'serviceWide',
    title: 'Profile & Bio Optimization',
    desc: 'Lead-focused bio copy, WhatsApp routing, and story highlights.',
  },
]

export const STARTER_CHECKLIST = [
  { strong: '3 Edited Reels', rest: ' · 30–45s vertical 9:16' },
  { strong: '3s Hook & Kinetic Subtitles', rest: ' · music-synced cuts' },
  { strong: 'Captions + CTA Notes', rest: ' · post-ready copy' },
  { strong: '1 Revision per Reel', rest: ' · fast draft polish' },
]

export const PROCESS_STEPS = [
  {
    num: '01',
    stageValue: 'Phone Clips',
    stageBadge: 'WhatsApp / Google Drive',
    title: 'Send Raw Footage',
    desc: 'Upload raw smartphone clips via WhatsApp or Drive with quick notes on your offer.',
  },
  {
    num: '02',
    stageValue: '30–45s Edit',
    stageBadge: '3s Hook + Kinetic Captions',
    title: 'We Hook & Edit',
    desc: 'We cut dead air, build 3-second hooks, animate captions, and grade 9:16 video.',
  },
  {
    num: '03',
    stageValue: '1 Revision',
    stageBadge: 'Fast Feedback Round',
    title: 'Review & Refine',
    desc: 'Preview your Reel draft and fine-tune cuts, audio, or pacing in 1 revision round.',
  },
  {
    num: '04',
    stageValue: 'Publish-Ready',
    stageBadge: '4K MP4 + Captions',
    title: 'Post & Scale',
    desc: 'Receive publish-ready HD/4K reels paired with hooks, captions, and CTA notes.',
  },
]

export const FAQ_ITEMS = [
  {
    num: '01',
    tag: 'STARTER TRIAL',
    q: 'What is included in the Reel Starter Pack?',
    a: '3 edited vertical 9:16 Reels (30–45s each) crafted from your raw phone clips—complete with 3-second scroll hooks, kinetic subtitles, clean pacing, audio balancing, pre-written captions, and 1 revision per Reel.',
  },
  {
    num: '02',
    tag: 'TURNAROUND',
    q: 'How quickly are the trial Reels delivered?',
    a: 'Standard delivery is 3–5 business days after we receive all required smartphone footage and offer notes via WhatsApp or Google Drive—with preview drafts shared before final 9:16 export.',
  },
  {
    num: '03',
    tag: 'FOOTAGE',
    q: 'Do you shoot on-site or use our phone clips?',
    a: 'You record simple smartphone clips following our framing and hook checklist; we handle all editing, motion pacing, and subtitles. On-site camera shoots and paid ads are scoped separately.',
  },
  {
    num: '04',
    tag: 'PLATFORMS',
    q: 'Can you manage IG, Facebook & LinkedIn together?',
    a: 'Yes. Monthly retainers plan and format vertical Reels, swipeable carousels, daily story sequences, and company updates tailored across Instagram, Facebook, and LinkedIn from one batch.',
  },
  {
    num: '05',
    tag: 'REVISIONS',
    q: 'Can we request changes after seeing the draft?',
    a: 'Yes. Every Reel includes 1 dedicated revision round via timestamped feedback so hook speed, subtitle readability, color tone, and music balance match your exact brand expectations.',
  },
  {
    num: '06',
    tag: 'CONTRACTS',
    q: 'Are there any long-term lock-in contracts?',
    a: 'Zero long-term lock-in contracts. Start with our one-time 3-Reel Starter Pack to test turnaround speed, editing craft, and audience response before choosing any monthly retainer.',
  },
]
