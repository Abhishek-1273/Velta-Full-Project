import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion'
import {
  BsBoxArrowUpRight,
  BsBriefcase,
  BsChatSquareText,
  BsGrid,
  BsMoonStars,
  BsPeople,
  BsPlusLg,
  BsSearch,
  BsShieldCheck,
} from 'react-icons/bs'
import styles from './Admin.module.css'

export default function AdminCommandPalette({
  isOpen,
  onClose,
  onSelectTab,
  onNewJob,
  onToggleTheme,
  jobs = [],
}) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (!isOpen) return undefined
    setQuery('')
    const timer = setTimeout(() => inputRef.current?.focus(), 20)
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, onClose])

  const actions = useMemo(() => {
    const base = [
      { id: 'new-job', label: 'Post New Career Role', hint: 'Action', icon: BsPlusLg, run: onNewJob },
      { id: 'tab-overview', label: 'Go to Overview', hint: 'Tab', icon: BsGrid, run: () => onSelectTab('overview') },
      { id: 'tab-jobs', label: 'Manage Jobs & Roles', hint: 'Tab', icon: BsBriefcase, run: () => onSelectTab('jobs') },
      { id: 'tab-apps', label: 'Open Candidate Applications', hint: 'Tab', icon: BsPeople, run: () => onSelectTab('applications') },
      { id: 'tab-contacts', label: 'Open Contact Leads', hint: 'Tab', icon: BsChatSquareText, run: () => onSelectTab('contacts') },
      { id: 'tab-security', label: 'Account & Security Settings', hint: 'Tab', icon: BsShieldCheck, run: () => onSelectTab('security') },
      { id: 'toggle-theme', label: 'Toggle Light / Dark Theme', hint: 'Theme', icon: BsMoonStars, run: onToggleTheme },
      {
        id: 'open-careers',
        label: 'Preview Live /careers Page',
        hint: 'External',
        icon: BsBoxArrowUpRight,
        run: () => window.open('/careers', '_blank', 'noopener,noreferrer'),
      },
    ]

    const q = query.trim().toLowerCase()
    if (!q) return base

    const matchedJobs = jobs
      .filter((j) => j.title?.toLowerCase().includes(q) || j.category?.toLowerCase().includes(q))
      .slice(0, 4)
      .map((j) => ({
        id: `job-${j._id}`,
        label: `${j.title} (${j.compensation})`,
        hint: j.category,
        icon: BsBriefcase,
        run: () => onSelectTab('jobs', j.title),
      }))

    return [
      ...base.filter((a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)),
      ...matchedJobs,
    ]
  }, [query, jobs, onNewJob, onSelectTab, onToggleTheme])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.cmdBackdrop}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          role="dialog"
          aria-modal="true"
          aria-label="Quick Command Palette"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <motion.div
            className={styles.cmdPanel}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97, y: -6 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          >
            <div className={styles.cmdSearchBar}>
              <BsSearch className={styles.cmdSearchIcon} size={14} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command, tab, or job role..."
                aria-label="Search commands, tabs, or job roles"
                className={styles.cmdInput}
              />
              <kbd className={styles.kbdTag}>ESC</kbd>
            </div>

            <div className={styles.cmdList}>
              {actions.length === 0 ? (
                <div className={styles.cmdEmpty}>No matching commands or roles.</div>
              ) : (
                actions.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={styles.cmdItem}
                      onClick={() => {
                        item.run()
                        onClose()
                      }}
                    >
                      <span className={styles.cmdItemLeft}>
                        <span className={styles.cmdIconPod}>
                          <Icon size={13} />
                        </span>
                        <span>{item.label}</span>
                      </span>
                      <span className={styles.cmdHint}>{item.hint}</span>
                    </button>
                  )
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
