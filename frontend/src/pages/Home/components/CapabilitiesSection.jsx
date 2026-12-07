import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import AmbientSaaSIcons from '../../../components/ui/AmbientSaaSIcons.jsx'
import CapabilityIllustration from './CapabilityIllustration.jsx'

export default function CapabilitiesSection({ styles, offers }) {
  const capabilitiesSectionRef = useRef(null)
  const capabilitiesCardsRef = useRef([])

  // Pairwise ScrollTrigger depth compression so each card scales cleanly as the next stacks onto it
  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    gsap.registerPlugin(ScrollTrigger)

    const section = capabilitiesSectionRef.current
    const wrappers = capabilitiesCardsRef.current.filter(Boolean)
    if (!section || wrappers.length === 0) return undefined

    const mm = gsap.matchMedia(section)

    mm.add('(min-width: 861px)', () => {
      wrappers.forEach((wrapper) => {
        const innerCard = wrapper.querySelector('a') || wrapper
        gsap.set(innerCard, { clearProps: 'transform' })
      })

      for (let idx = 0; idx < wrappers.length - 1; idx += 1) {
        const currentCard = wrappers[idx].querySelector('a') || wrappers[idx]
        const nextWrapper = wrappers[idx + 1]
        if (!currentCard || !nextWrapper) continue

        gsap.fromTo(
          currentCard,
          { scale: 1 },
          {
            scale: Math.max(0.92, 0.96 - (wrappers.length - 2 - idx) * 0.008),
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: nextWrapper,
              start: 'top 90%',
              end: 'top 220px',
              scrub: 0.15,
              invalidateOnRefresh: true,
            },
          }
        )
      }
    })

    mm.add('(max-width: 860px)', () => {
      wrappers.forEach((wrapper) => {
        const innerCard = wrapper.querySelector('a') || wrapper
        gsap.set(innerCard, { clearProps: 'transform' })
      })
    })

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh()
    })

    return () => {
      window.cancelAnimationFrame(rafId)
      mm.revert()
    }
  }, [offers.length])

  return (
    <section ref={capabilitiesSectionRef} className={styles.capabilitiesSection}>
      <AmbientSaaSIcons count={2} seed={22} />
      <div className="container">
        <div className={styles.capabilitiesLayoutGrid}>
          <div className={styles.capabilitiesStickyCol}>
            <div className={styles.servicesTelemetryBadge}>
              <span>WHAT WE DO</span>
            </div>
            <h2 className={styles.capabilitiesHeading}>
              Systems engineered for precision & scale.
            </h2>
            <p className={styles.capabilitiesSub}>
              High-performance platforms, digital infrastructure, and automation layers.
            </p>
            <div className={styles.capabilitiesActionWrap}>
              <Link to="/services" className={styles.capabilitiesExploreLink}>
                <span>Explore all capabilities</span>
                <span className={styles.capabilitiesLinkArrow}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="7" y1="17" x2="17" y2="7" />
                    <polyline points="7 7 17 7 17 17" />
                  </svg>
                </span>
              </Link>
            </div>
          </div>

          <div className={styles.capabilitiesRightCol}>
            <ul className={styles.capabilitiesStackList}>
              {offers.map((s, idx) => (
                <li
                  key={s.key}
                  ref={(el) => { capabilitiesCardsRef.current[idx] = el }}
                  className={styles.capabilitiesCardWrapper}
                  style={{
                    '--card-idx': idx,
                  }}
                >
                  <Link to={s.to} className={styles.capabilitiesCard}>
                    <div className={styles.capabilitiesCardMain}>
                      <div className={styles.capabilitiesIconWrap}>
                        {s.badgeIcon}
                      </div>

                      <div className={styles.capabilitiesCardInfo}>
                        <div className={styles.capabilitiesMetaHeader}>
                          <span className={styles.capabilitiesCardNum}>0{idx + 1}</span>
                          <span className={styles.capabilitiesCardBadge}>{s.badgeText}</span>
                        </div>
                        <h3 className={styles.capabilitiesCardTitle}>{s.tab}</h3>
                        <p className={styles.capabilitiesCardDesc}>{s.desc}</p>
                      </div>
                    </div>

                    <div className={styles.capabilitiesCardEnd}>
                      <div className={styles.capabilitiesThumbWrap}>
                        <CapabilityIllustration type={s.key} className={styles.capabilitiesThumb} />
                      </div>

                      <div className={styles.capabilitiesArrowBtn}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="5" y1="12" x2="19" y2="12" />
                          <polyline points="12 5 19 12 12 19" />
                        </svg>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
