import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import styles from './YouCanScroll.module.css'

gsap.registerPlugin(ScrollTrigger)

const DEFAULT_VERBS = [
  { text: 'build sites.', light: '#2563eb', dark: '#60a5fa' },
  { text: 'design UI.', light: '#0369a1', dark: '#38bdf8' },
  { text: 'build apps.', light: '#0f766e', dark: '#2dd4bf' },
  { text: 'automate.', light: '#1d4ed8', dark: '#60a5fa' },
  { text: 'shoot reels.', light: '#9a3412', dark: '#f59e0b' },
  { text: 'run ads.', light: '#047857', dark: '#34d399' },
  { text: 'rank #1.', light: '#0e7490', dark: '#22d3ee' },
  { text: 'win clients.', light: '#92400e', dark: '#dfa840' },
  { text: 'scale brands.', light: '#2563eb', dark: '#60a5fa' },
  { text: 'deliver ROI.', light: '#854d0e', dark: '#fbbf24' },
]

export default function YouCanScroll({
  prefix = 'you can',
  verbs = DEFAULT_VERBS,
}) {
  const sectionRef = useRef(null)
  const listRef = useRef(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const root = sectionRef.current
    const listEl = listRef.current
    if (!root || !listEl || reduceMotion) return undefined

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray(listEl.querySelectorAll('li'))
      if (items.length < 2) return

      let lastIdx = -1
      const applyActiveVerb = (activeIdx) => {
        if (activeIdx === lastIdx) return
        lastIdx = activeIdx
        items.forEach((el, idx) => {
          el.dataset.focused = idx === activeIdx ? 'true' : 'false'
        })
      }
      applyActiveVerb(0)

      ScrollTrigger.create({
        trigger: items[0],
        endTrigger: items[items.length - 1],
        start: 'center 45%',
        end: 'center 45%',
        scrub: 0.25,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const idx = Math.min(items.length - 1, Math.max(0, Math.round(self.progress * (items.length - 1))))
          applyActiveVerb(idx)
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [reduceMotion, verbs.length])

  return (
    <section
      ref={sectionRef}
      className={`${styles.section} ${reduceMotion ? styles.reduced : ''}`}
      aria-label="What you can build at VeltaZ"
    >
      <div className={styles.kineticStage}>
        <div className={styles.stickyCol}>
          <h2 className={styles.stickyHeading}>
            <span className={styles.prefixLine}>{prefix}</span>
          </h2>
        </div>

        <ul ref={listRef} className={styles.verbList}>
          {verbs.map((entry, index) => {
            const item = typeof entry === 'string'
              ? { text: entry, light: '#2563eb', dark: '#60a5fa' }
              : entry
            return (
              <li
                key={item.text}
                className={styles.verbItem}
                style={{
                  '--i': index,
                  '--item-light': item.light,
                  '--item-dark': item.dark,
                }}
              >
                {item.text}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
