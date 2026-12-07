import { BsBriefcase, BsChatSquareText, BsGrid, BsPeople, BsShieldCheck } from 'react-icons/bs'

export const TABS = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: BsGrid },
  { id: 'jobs', label: 'Jobs & Roles', shortLabel: 'Jobs', icon: BsBriefcase },
  { id: 'applications', label: 'Applications', shortLabel: 'Apps', icon: BsPeople },
  { id: 'contacts', label: 'Contact Leads', shortLabel: 'Leads', icon: BsChatSquareText },
  { id: 'security', label: 'Security', shortLabel: 'Security', icon: BsShieldCheck },
]

export const EXPERIENCE_LEVELS = ['Fresher', '0-1 Yr', '1-3 Yrs', '3+ Yrs']
export const PROJECT_TYPES = ['Website', 'Application', 'Automation', 'Marketing / Content', 'SEO', 'Other']

export const DEPT_THEME_MAP = {
  'Web Development': { accent: '#2563eb', soft: 'rgba(37, 99, 235, 0.11)' },
  'App Development': { accent: '#6366f1', soft: 'rgba(99, 102, 241, 0.11)' },
  'AI & Automation': { accent: '#0d9488', soft: 'rgba(13, 148, 136, 0.11)' },
  'Performance Marketing': { accent: '#d97706', soft: 'rgba(217, 119, 6, 0.11)' },
  'Social Media & Content': { accent: '#e11d48', soft: 'rgba(225, 29, 72, 0.1)' },
  'Client Relations & Growth': { accent: '#0284c7', soft: 'rgba(2, 132, 199, 0.11)' },
  'UI/UX & Brand Design': { accent: '#9333ea', soft: 'rgba(147, 51, 234, 0.1)' },
  Website: { accent: '#2563eb', soft: 'rgba(37, 99, 235, 0.11)' },
  Application: { accent: '#6366f1', soft: 'rgba(99, 102, 241, 0.11)' },
  Automation: { accent: '#0d9488', soft: 'rgba(13, 148, 136, 0.11)' },
  'Marketing / Content': { accent: '#e11d48', soft: 'rgba(225, 29, 72, 0.1)' },
  SEO: { accent: '#d97706', soft: 'rgba(217, 119, 6, 0.11)' },
  Other: { accent: '#475569', soft: 'rgba(71, 85, 105, 0.11)' },
}

export function getDeptTheme(key = '') {
  return DEPT_THEME_MAP[key] || { accent: '#2563eb', soft: 'rgba(37, 99, 235, 0.11)' }
}

export function shortDate(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
    })
  } catch {
    return '—'
  }
}

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}
