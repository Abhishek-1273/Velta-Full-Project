import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import EyebrowPill from './EyebrowPill/EyebrowPill.jsx'
import styles from './ProcessSpine.module.css'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText)
}

export interface ProcessStep {
  id: string
  step: string
  stage: string
  title: string
  desc: string
  placement: 'top' | 'bottom'
}

const DEFAULT_STEPS: ProcessStep[] = [
  {
    id: 'step-01',
    step: '01',
    stage: 'Listen First',
    title: 'Spot the Real Slowdowns',
    desc: 'We study how leads arrive, how your team handles daily follow-ups, and where time gets wasted — before writing a single line of code.',
    placement: 'top',
  },
  {
    id: 'step-02',
    step: '02',
    stage: 'Build Lean',
    title: 'Build Only What Helps',
    desc: 'No heavy templates or confusing extras you never open. We craft fast websites, portals, and custom tools shaped around how you actually work.',
    placement: 'bottom',
  },
  {
    id: 'step-03',
    step: '03',
    stage: 'Connect Work',
    title: 'Sync Your Daily Tools',
    desc: 'Website enquiries, WhatsApp messages, and customer records flow into one clean pipeline automatically — zero manual copy-pasting between sheets.',
    placement: 'top',
  },
  {
    id: 'step-04',
    step: '04',
    stage: 'Direct Support',
    title: 'Easy Launch & Handover',
    desc: 'Your team gets a simple walkthrough, full code ownership, and direct access to the same builders whenever you want to expand next.',
    placement: 'bottom',
  },
]

interface ProcessSpineProps {
  id?: string
  steps?: ProcessStep[]
}

export default function ProcessSpine({ id = 'philosophy', steps = DEFAULT_STEPS }: ProcessSpineProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const axisLineRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    const axisLine = axisLineRef.current
    if (!section || !track || !axisLine) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const splits: Array<{ revert?: () => void }> = []

    const ctx = gsap.context(() => {
      const desktopMq = gsap.matchMedia()

      if (reduceMotion) {
        gsap.set(axisLine, { scaleX: 1 })
        gsap.set(`.${styles.stemLine}`, { scaleY: 1 })
        gsap.set(`.${styles.axisDot}`, { scale: 1 })
        gsap.set(`.${styles.milestoneTitle}, .${styles.milestoneDesc}`, { opacity: 1, y: 0 })
        return
      }

      // Desktop / Tablet Landscape (>= 768px): Sticky Horizontal Scroll-Scrubbed Track
      desktopMq.add('(min-width: 768px)', () => {
        const computeShift = () => {
          const parentWidth = track.parentElement?.clientWidth ?? window.innerWidth
          const scrollDist = Math.max(0, track.scrollWidth - parentWidth + 48)
          return -scrollDist
        }

        gsap.fromTo(
          track,
          { x: 0 },
          {
            x: computeShift,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: '48% top',
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          },
        )

        gsap.fromTo(
          axisLine,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 55%',
              end: '46% top',
              scrub: 0.35,
            },
          },
        )

        const scrollWindows: ReadonlyArray<readonly [string, string]> = [
          ['top 55%', '8% top'],
          ['top 20%', '20% top'],
          ['6% top', '32% top'],
          ['18% top', '44% top'],
        ]

        steps.forEach((item, index) => {
          const [startPos, endPos] = scrollWindows[index] ?? [`${index * 16}% top`, `${index * 16 + 26}% top`]
          const stemSel = `[data-stem="${item.id}"]`
          const dotSel = `[data-dot="${item.id}"]`
          const metaSel = `[data-meta="${item.id}"]`
          const titleEl = section.querySelector<HTMLElement>(`[data-title="${item.id}"]`)
          const descEl = section.querySelector<HTMLElement>(`[data-desc="${item.id}"]`)

          gsap.set(stemSel, {
            scaleY: 0,
            transformOrigin: item.placement === 'top' ? 'bottom center' : 'top center',
          })
          gsap.set(dotSel, { scale: 0 })

          let titleTargets: Element[] | HTMLElement | null = titleEl
          let descTargets: Element[] | HTMLElement | null = descEl

          try {
            if (titleEl) {
              const splitT = new SplitText(titleEl, { type: 'lines', aria: 'none' })
              splits.push(splitT)
              if (splitT.lines.length) titleTargets = splitT.lines
            }
            if (descEl) {
              const splitD = new SplitText(descEl, { type: 'lines', aria: 'none' })
              splits.push(splitD)
              if (splitD.lines.length) descTargets = splitD.lines
            }
          } catch {
            // Fall back cleanly to animating whole text blocks if SplitText isn't ready
          }

          const stepTl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: startPos,
              end: endPos,
              scrub: 0.35,
            },
          })

          stepTl
            .to(dotSel, { scale: 1, duration: 0.25, ease: 'back.out(1.7)' })
            .to(stemSel, { scaleY: 1, duration: 0.35, ease: 'power2.out' }, '<0.04')
            .fromTo(
              metaSel,
              { y: 14, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' },
              '<0.06',
            )
            .fromTo(
              titleTargets,
              { y: 24, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.38, stagger: 0.05, ease: 'power2.out' },
              '<0.06',
            )
            .fromTo(
              descTargets,
              { y: 20, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.38, stagger: 0.04, ease: 'power2.out' },
              '<0.06',
            )
        })
      })

      // Mobile (< 768px): Clean Scroll-Triggered Vertical Reveal
      desktopMq.add('(max-width: 767px)', () => {
        steps.forEach((item) => {
          const cardEl = section.querySelector<HTMLElement>(`[data-mobile-card="${item.id}"]`)
          if (!cardEl) return
          gsap.fromTo(
            cardEl,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: cardEl,
                start: 'top 86%',
                once: true,
              },
            },
          )
        })
      })

      let resizeTimer: number | undefined
      const handleResize = () => {
        if (resizeTimer !== undefined) window.clearTimeout(resizeTimer)
        resizeTimer = window.setTimeout(() => {
          ScrollTrigger.refresh()
        }, 150)
      }
      window.addEventListener('resize', handleResize)

      return () => {
        if (resizeTimer !== undefined) window.clearTimeout(resizeTimer)
        window.removeEventListener('resize', handleResize)
        desktopMq.revert()
      }
    }, section)

    return () => {
      splits.forEach((s) => s.revert?.())
      ctx.revert()
    }
  }, [steps])

  const topSteps = steps.filter((s) => s.placement === 'top')
  const bottomSteps = steps.filter((s) => s.placement === 'bottom')

  return (
    <section ref={sectionRef} id={id} className={styles.section}>
      {/* Desktop Sticky Scrubbed Horizontal Viewport */}
      <div className={styles.stickyStage}>
        <div className={styles.viewportClip}>
          <div ref={trackRef} className={styles.horizontalTrack}>
            {/* Intro Anchor Card at Start of Track */}
            <div className={styles.introBlock}>
              <EyebrowPill variant="neutral" dot={false} pulse={false} text="HOW WE WORK">
                HOW WE WORK
              </EyebrowPill>
              <h2 className={styles.heading}>
                How a Project Comes Together.
              </h2>
              <p className={styles.introSub}>
                Four simple steps — from understanding where work slows down to handing over tools your team owns cleanly.
              </p>
            </div>

            {/* Horizontal Axis & Alternating Milestones */}
            <div className={styles.timelineCanvas}>
              {/* Top Row (Steps 01 & 03) */}
              <div className={styles.topRow}>
                {topSteps.map((item) => (
                  <article key={item.id} className={styles.milestoneSlotTop}>
                    <div className={styles.stemColumnTop}>
                      <span data-stem={item.id} className={styles.stemLine} />
                      <span data-dot={item.id} className={styles.axisDot} />
                    </div>
                    <div className={styles.milestoneBodyTop}>
                      <div data-meta={item.id} className={styles.metaRow}>
                        <span className={styles.stepBadge}>{item.step}</span>
                        <span className={styles.stageName}>{item.stage}</span>
                      </div>
                      <h3 data-title={item.id} className={styles.milestoneTitle}>
                        {item.title}
                      </h3>
                      <p data-desc={item.id} className={styles.milestoneDesc}>
                        {item.desc}
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              {/* Center Horizontal Axis Spine */}
              <div className={styles.centerAxis} aria-hidden="true">
                <div className={styles.axisRailTrack}>
                  <div ref={axisLineRef} className={styles.axisRailFill} />
                </div>
                <span className={styles.endpointDot} />
              </div>

              {/* Bottom Row (Steps 02 & 04) */}
              <div className={styles.bottomRow}>
                {bottomSteps.map((item) => (
                  <article key={item.id} className={styles.milestoneSlotBottom}>
                    <div className={styles.stemColumnBottom}>
                      <span data-dot={item.id} className={styles.axisDot} />
                      <span data-stem={item.id} className={styles.stemLine} />
                    </div>
                    <div className={styles.milestoneBodyBottom}>
                      <div data-meta={item.id} className={styles.metaRow}>
                        <span className={styles.stepBadge}>{item.step}</span>
                        <span className={styles.stageName}>{item.stage}</span>
                      </div>
                      <h3 data-title={item.id} className={styles.milestoneTitle}>
                        {item.title}
                      </h3>
                      <p data-desc={item.id} className={styles.milestoneDesc}>
                        {item.desc}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Clean Layout (< 768px) */}
      <div className={styles.mobileWrap}>
        <div className="container">
          <div className={styles.mobileHeader}>
            <EyebrowPill variant="neutral" dot={false} pulse={false} text="HOW WE WORK">
              HOW WE WORK
            </EyebrowPill>
            <h2 className={styles.heading}>
              How a Project Comes Together.
            </h2>
            <p className={styles.introSub}>
              Four simple steps from first chat to clean handover.
            </p>
          </div>

          <div className={styles.mobileList}>
            {steps.map((item) => (
              <article
                key={item.id}
                data-mobile-card={item.id}
                className={styles.mobileCard}
              >
                <div className={styles.metaRow}>
                  <span className={styles.stepBadge}>{item.step}</span>
                  <span className={styles.stageName}>{item.stage}</span>
                </div>
                <h3 className={styles.milestoneTitle}>{item.title}</h3>
                <p className={styles.milestoneDesc}>{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
