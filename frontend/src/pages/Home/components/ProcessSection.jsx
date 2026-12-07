import { useEffect, useRef, useState } from 'react'
import { m as motion, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import AmbientSaaSIcons from '../../../components/ui/AmbientSaaSIcons.jsx'

export default function ProcessSection({ styles, steps, theme }) {
  const [activeProcessStep, setActiveProcessStep] = useState(null)
  const processSectionRef = useRef(null)
  const processContainerRef = useRef(null)
  const processTimelineLineRef = useRef(null)
  const processTimelineFillRef = useRef(null)
  const processTimelineIconRef = useRef(null)
  const processStepsRef = useRef([])

  // Process timeline click-activated updater (Fixed 4-part progression: 70px, 140px, 210px, 280px)
  const updateProcessBar = (stepIdx) => {
    const track = processTimelineLineRef.current
    const fill = processTimelineFillRef.current
    const icon = processTimelineIconRef.current
    if (!fill || !icon || !track) return

    const STEP_Y = [70, 140, 210, 280]

    if (stepIdx === null || stepIdx === undefined) {
      gsap.to(fill, {
        height: 0,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      })
      gsap.to(icon, {
        opacity: 0,
        top: 0,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      })
      return
    }

    const iconY = STEP_Y[stepIdx]
    const fillHeight = iconY

    gsap.to(fill, {
      height: fillHeight,
      duration: 0.42,
      ease: 'power3.out',
      overwrite: 'auto',
    })
    gsap.to(icon, {
      top: iconY,
      opacity: 1,
      duration: 0.42,
      ease: 'power3.out',
      overwrite: 'auto',
    })
  }

  useEffect(() => {
    updateProcessBar(activeProcessStep)
  }, [activeProcessStep])

  return (
    <section ref={processSectionRef} className={styles.processSection} id="methodology">
      <AmbientSaaSIcons count={2} seed={33} />
      <div className="container">
        <div className={styles.processLayoutGrid}>
          {/* LEFT COLUMN: The Interactive Process Steps (Accordion) */}
          <div className={styles.processLeftCol}>
            <div ref={processContainerRef} className={styles.processContainer}>
              <div className={styles.processStepsList}>
                {steps.map((step, idx) => {
                  const isActive = activeProcessStep === idx
                  return (
                    <div
                      key={step.num}
                      ref={(el) => { processStepsRef.current[idx] = el }}
                      className={`${styles.processStepTab} ${isActive ? styles.processStepTabActive : ''}`}
                      onClick={() => setActiveProcessStep((prev) => (prev === idx ? null : idx))}
                      role="button"
                      tabIndex={0}
                      aria-expanded={isActive}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveProcessStep((prev) => (prev === idx ? null : idx)) } }}
                    >
                      <div className={styles.processStepTitleBar}>
                        <h3 className={styles.processStepTitle}>{step.title}</h3>
                        <span className={styles.processStepIndex}>{step.num}</span>
                      </div>

                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.div
                            key="content"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                            className={styles.processStepTabInner}
                          >
                            <p className={styles.processStepDesc}>{step.desc}</p>

                            <div className={styles.processVisualWrap}>
                              <div className={styles.processVisualHeader}>
                                <span className={styles.processVisualBadge}>PHASE {step.num} {'//'} {step.phase}</span>
                                <span className={styles.processVisualLive}>LIVE PROTOCOL</span>
                              </div>
                              <div className={styles.processImgFrame}>
                                <img
                                  src={theme === 'dark' ? step.imgDark : step.imgLight}
                                  alt={step.title}
                                  className={styles.processImg}
                                  loading="lazy"
                                  decoding="async"
                                />
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* MIDDLE COLUMN: Vertical Timeline Line with Fixed 4-Part Indicator */}
          <div className={styles.processCenterCol} aria-hidden="true">
            <div className={styles.processTimelineSticky}>
              <div
                ref={processTimelineLineRef}
                className={styles.processTimelineLine}
              >
                {/* Background Track Line */}
                <div className={styles.processTimelineTrack} />

                {/* Active Fill Line */}
                <div
                  ref={processTimelineFillRef}
                  className={styles.processTimelineFill}
                />

                {/* 4 Fixed Quarter Notches with Numbers */}
                {[0, 1, 2, 3].map((idx) => {
                  const stepY = [70, 140, 210, 280][idx]
                  const isActive = activeProcessStep !== null && activeProcessStep >= idx
                  const isCurrent = activeProcessStep === idx
                  return (
                    <div
                      key={idx}
                      className={`${styles.timelineStepRow} ${isCurrent ? styles.timelineStepRowCurrent : ''} ${isActive ? styles.timelineStepRowActive : ''}`}
                      style={{ top: `${stepY}px` }}
                    >
                      <span className={`${styles.timelineStepNumber} ${isActive ? styles.timelineStepNumberActive : ''}`}>
                        0{idx + 1}
                      </span>
                      <div
                        className={`${styles.timelineNotch} ${isActive ? styles.timelineNotchActive : ''}`}
                      />
                    </div>
                  )
                })}

                {/* Active Step Indicator (Badge + Horizontal Stem + Glowing Node Dot) */}
                <div
                  ref={processTimelineIconRef}
                  className={styles.processTimelineIcon}
                >
                  <div className={styles.timelinePointerBadge}>
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                      <path d="M6 1.5V10.5M1.5 6H10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div className={styles.timelinePointerLine} />
                  <div className={styles.timelinePointerDot} />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Sticky Heading, Subtitle & Active Stage Indicator */}
          <div className={styles.processRightCol}>
            <div className={styles.servicesTelemetryBadge}>
              <span>HOW WE WORK</span>
            </div>

            <h2 className={styles.processStickyHeading}>
              Think Clearly. Build Practically.
            </h2>

            <p className={styles.processStickySub}>
              A structured 4-stage engineering lifecycle designed for speed, transparency, and production reliability.
            </p>

            <div className={styles.processPhaseIndicator}>
              <span className={styles.processPhaseDot} />
              <span className={styles.processPhaseText}>
                {activeProcessStep !== null && steps[activeProcessStep]
                  ? `ACTIVE STAGE: 0${activeProcessStep + 1} // ${steps[activeProcessStep].phase}`
                  : 'STAGE PROTOCOL // SELECT STAGE'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
