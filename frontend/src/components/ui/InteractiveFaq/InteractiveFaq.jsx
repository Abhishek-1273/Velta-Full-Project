import { useEffect, useState, useCallback } from 'react'
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion'
import { FaChevronLeft, FaChevronRight, FaPlus, FaTimes } from 'react-icons/fa'
import EyebrowPill from '../EyebrowPill/EyebrowPill.jsx'
import styles from './InteractiveFaq.module.css'

const ACCENT_MAP = {
  neutral: 'blue',
  blue: 'blue',
  purple: 'purple',
  cyan: 'cyan',
  rose: 'rose',
  amber: 'amber',
  emerald: 'emerald',
}

/**
 * Interactive question-first FAQ stage.
 * Displays compact question cards by default; clicking any card dims the grid,
 * elevates the selected question into a spotlight card, and types out its answer.
 */
export default function InteractiveFaq({
  items = [],
  subtitle = '',
  pillVariant = 'neutral',
}) {
  const [activeIndex, setActiveIndex] = useState(null)
  const [typedCount, setTypedCount] = useState(0)
  const prefersReducedMotion = useReducedMotion()

  const activeItem = activeIndex !== null ? items[activeIndex] : null
  const fullAnswer = activeItem?.a ?? ''
  const accentKey = ACCENT_MAP[pillVariant] || 'blue'

  const closeSpotlight = useCallback(() => {
    setActiveIndex(null)
  }, [])

  const stepIndex = useCallback(
    (delta) => {
      if (!items.length) return
      setActiveIndex((prev) => {
        if (prev === null) return 0
        return (prev + delta + items.length) % items.length
      })
    },
    [items.length]
  )

  useEffect(() => {
    if (!activeItem) {
      setTypedCount(0)
      return undefined
    }

    if (prefersReducedMotion) {
      setTypedCount(fullAnswer.length)
      return undefined
    }

    setTypedCount(0)
    const timer = window.setInterval(() => {
      setTypedCount((prev) => {
        const next = Math.min(fullAnswer.length, prev + 3)
        if (next >= fullAnswer.length) {
          window.clearInterval(timer)
        }
        return next
      })
    }, 16)

    return () => window.clearInterval(timer)
  }, [activeIndex, activeItem, fullAnswer, prefersReducedMotion])

  useEffect(() => {
    if (activeIndex === null) return undefined

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeSpotlight()
      } else if (e.key === 'ArrowRight') {
        stepIndex(1)
      } else if (e.key === 'ArrowLeft') {
        stepIndex(-1)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeIndex, closeSpotlight, stepIndex])

  const isTyping = Boolean(activeItem) && typedCount < fullAnswer.length
  const visibleAnswer = activeItem ? fullAnswer.slice(0, typedCount) : ''

  return (
    <section className={styles.faqSection} data-accent={accentKey}>
      <div className={styles.faqAmbientTint} aria-hidden="true" />

      <div className="container">
        <div className={styles.faqHeader}>
          <EyebrowPill variant={pillVariant} dot={false} pulse={false} text="FAQ" />
          <h2>Common Questions</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>

        <div className={styles.faqStage}>
          <div
            className={`${styles.questionGrid} ${activeItem ? styles.questionGridDimmed : ''}`}
            aria-hidden={Boolean(activeItem)}
          >
            {items.map((item, idx) => {
              const isSelected = activeIndex === idx
              return (
                <button
                  key={`${item.num}-${idx}`}
                  type="button"
                  className={styles.questionCard}
                  aria-expanded={isSelected}
                  tabIndex={activeItem ? -1 : 0}
                  onClick={() => setActiveIndex(idx)}
                >
                  <div className={styles.questionCardMeta}>
                    <div className={styles.questionMetaLeft}>
                      <span className={styles.faqNum}>{item.num}</span>
                      <span className={styles.faqTag}>{item.tag}</span>
                    </div>
                    <span className={styles.plusBadge} aria-hidden="true">
                      <FaPlus size={10} />
                    </span>
                  </div>
                  <h3 className={styles.questionTitle}>{item.q}</h3>
                </button>
              )
            })}
          </div>

          <AnimatePresence>
            {activeItem ? (
              <>
                <motion.div
                  key="faq-backdrop"
                  className={styles.spotlightBackdrop}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  onClick={closeSpotlight}
                  aria-hidden="true"
                />

                <div className={styles.spotlightLayer}>
                  <motion.div
                    key={`faq-spotlight-${activeItem.num}`}
                    role="region"
                    aria-label={activeItem.q}
                    aria-live="polite"
                    className={styles.spotlightCard}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 24, scale: 0.94 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 12, scale: 0.96 }
                    }
                    transition={{ type: 'spring', stiffness: 350, damping: 26 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className={styles.spotlightTop}>
                      <div className={styles.questionMetaLeft}>
                        <span className={styles.faqNum}>{activeItem.num}</span>
                        <span className={styles.faqTag}>{activeItem.tag}</span>
                      </div>
                      <button
                        type="button"
                        className={styles.closeBtn}
                        onClick={closeSpotlight}
                        aria-label="Close answer"
                      >
                        <FaTimes size={12} />
                      </button>
                    </div>

                    <h3 className={styles.spotlightQuestion}>{activeItem.q}</h3>

                    <div className={styles.spotlightDivider} aria-hidden="true" />

                    <p className={styles.spotlightAnswer}>
                      {visibleAnswer}
                      {isTyping ? <span className={styles.typeCursor} aria-hidden="true" /> : null}
                    </p>

                    <div className={styles.spotlightFoot}>
                      <span className={styles.spotlightCounter}>
                        {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                      </span>
                      <div className={styles.spotlightNav}>
                        <button
                          type="button"
                          className={styles.navBtn}
                          onClick={() => stepIndex(-1)}
                          aria-label="Previous question"
                        >
                          <FaChevronLeft size={10} />
                        </button>
                        <button
                          type="button"
                          className={styles.navBtn}
                          onClick={() => stepIndex(1)}
                          aria-label="Next question"
                        >
                          <FaChevronRight size={10} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
