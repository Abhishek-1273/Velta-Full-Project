import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { BsArrowUpRight } from 'react-icons/bs'
import styles from './CaseStudyInteractor.module.css'

export interface ShowcaseMenuItem {
  num: string
  title: string
  tag: string
  summary: string
  clipId: string
  image: string
  link: string
  ctaLabel: string
}

export interface CaseStudyInteractorProps {
  items?: ShowcaseMenuItem[]
  className?: string
}

const DEFAULT_ITEMS: ShowcaseMenuItem[] = [
  {
    num: '01',
    title: 'KIN Property',
    tag: 'Flagship Client Case Study · Real Estate',
    summary:
      'End-to-end property discovery platform, RERA listings, mobile ops apps, and WhatsApp lead capture for Pune.',
    clipId: 'velta-clip-window',
    image: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497780/kin-property-living_uewpkh.webp',
    link: '/kin-property',
    ctaLabel: 'Read Full Case Study',
  },
  {
    num: '02',
    title: 'PropVia',
    tag: 'Private Product · Custom Real-Estate Private App',
    summary:
      'Dedicated real-estate lead routing, AI-assisted qualification, and instant broker WhatsApp workflows.',
    clipId: 'velta-clip-bento',
    image: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497713/PropVia__Real_Estate_Growth_Engine_pdy6dz.png',
    link: '/propvia',
    ctaLabel: 'Explore PropVia',
  },
  {
    num: '03',
    title: 'Docket14',
    tag: 'In-House Live Product · Custom Software',
    summary:
      'Dedicated legal practice management, client docketing, and six-stage matter tracking engine.',
    clipId: 'velta-clip-mosaic',
    image: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497780/legal-branding-collage_nhm6dr.webp',
    link: '/docket14',
    ctaLabel: 'Explore Docket14',
  },
]

export function CaseStudyInteractor({
  items = DEFAULT_ITEMS,
  className = '',
}: CaseStudyInteractorProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isMobileLayout, setIsMobileLayout] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 960px)').matches
      : false
  )
  const containerRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<SVGImageElement>(null)
  const mainGroupRef = useRef<SVGGElement>(null)
  const masterTl = useRef<gsap.core.Timeline | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const mql = window.matchMedia('(max-width: 960px)')
    const onChange = (e: MediaQueryListEvent) => setIsMobileLayout(e.matches)
    setIsMobileLayout(mql.matches)
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    }
    mql.addListener(onChange)
    return () => mql.removeListener(onChange)
  }, [])

  useEffect(() => {
    const el = containerRef.current
    const item = items[activeIndex] ?? items[0]
    if (!el || !item) return undefined

    const ctx = gsap.context(() => {
      const paths = el.querySelectorAll(`#${item.clipId} .velta-clip-path`)
      if (masterTl.current) {
        masterTl.current.kill()
        masterTl.current = null
      }

      if (imageRef.current) {
        imageRef.current.setAttribute('href', item.image)
      }
      if (mainGroupRef.current) {
        mainGroupRef.current.setAttribute('clip-path', `url(#${item.clipId})`)
      }

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (prefersReducedMotion) {
        gsap.set(paths, { scale: 1, transformOrigin: '50% 50%' })
        return
      }

      gsap.set(paths, { scale: 0, transformOrigin: '50% 50%' })

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.9 })
      tl.to(paths, {
        scale: 1,
        duration: 0.78,
        stagger: { amount: 0.36, from: 'random' },
        ease: 'expo.out',
      })
        .to(paths, {
          scale: 1.035,
          duration: 1.45,
          yoyo: true,
          repeat: 1,
          ease: 'sine.inOut',
          stagger: { amount: 0.18, from: 'center' },
        })
        .to(paths, {
          scale: 0,
          duration: 0.55,
          stagger: { amount: 0.28, from: 'edges' },
          ease: 'expo.in',
        })

      masterTl.current = tl
    }, containerRef)

    let inView = true
    const syncPlayState = () => {
      if (!masterTl.current) return
      if (inView && !document.hidden) masterTl.current.play()
      else masterTl.current.pause()
    }

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true
              syncPlayState()
            },
            { rootMargin: '120px 0px' }
          )
        : null
    io?.observe(el)
    document.addEventListener('visibilitychange', syncPlayState)

    return () => {
      io?.disconnect()
      document.removeEventListener('visibilitychange', syncPlayState)
      if (masterTl.current) {
        masterTl.current.kill()
        masterTl.current = null
      }
      ctx.revert()
    }
  }, [activeIndex, isMobileLayout, items])

  const handleSelectItem = (index: number) => {
    if (index === activeIndex) return
    setActiveIndex(index)
  }

  const handleNextItem = () => {
    setActiveIndex((prev) => (prev + 1) % items.length)
  }

  const activeItem = items[activeIndex] ?? items[0]

  const renderVisualStage = (inlineMobile = false) => (
    <div className={inlineMobile ? styles.mobileStageCol : styles.rightStageCol}>
      {!inlineMobile && <div className={styles.stageGlow} aria-hidden="true" />}
      <div className={styles.stageCard}>
        <button
          type="button"
          onClick={handleNextItem}
          className={styles.stageVisualBtn}
          aria-label={`Currently showing ${activeItem.title}. Click to view next project`}
          title="Click to preview next project"
        >
          <svg
            viewBox="0 0 500 500"
            className={styles.stageSvg}
            role="img"
            aria-label={`${activeItem.title} showcase visual`}
          >
            <defs>
              {/* 01: Asymmetric Layered Software Window Panels (Aligned to 1254x1254 KIN collage seams) */}
              <clipPath id="velta-clip-window">
                <rect className="velta-clip-path" x="12" y="12" width="476" height="199" rx="12" />
                <rect className="velta-clip-path" x="12" y="218" width="235" height="150" rx="12" />
                <rect className="velta-clip-path" x="253" y="218" width="235" height="150" rx="12" />
                <rect className="velta-clip-path" x="12" y="375" width="476" height="113" rx="12" />
              </clipPath>

              {/* 02: Dynamic 5-Tile Bento Architecture (Aligned to 1254x1254 KinFlow seams) */}
              <clipPath id="velta-clip-bento">
                <rect className="velta-clip-path" x="12" y="12" width="187" height="311" rx="12" />
                <rect className="velta-clip-path" x="12" y="330" width="187" height="158" rx="12" />
                <rect className="velta-clip-path" x="206" y="12" width="282" height="156" rx="12" />
                <rect className="velta-clip-path" x="206" y="175" width="282" height="148" rx="12" />
                <rect className="velta-clip-path" x="206" y="330" width="282" height="158" rx="12" />
              </clipPath>

              {/* 03: 3x3 Crisp Mosaic Squares (Aligned cleanly to exact thirds at 166.7 & 333.3) */}
              <clipPath id="velta-clip-mosaic">
                {Array.from({ length: 9 }).map((_, i) => {
                  const col = i % 3
                  const row = Math.floor(i / 3)
                  const starts = [12, 170, 337]
                  const sizes = [151, 160, 151]
                  return (
                    <rect
                      key={i}
                      className="velta-clip-path"
                      x={starts[col]}
                      y={starts[row]}
                      width={sizes[col]}
                      height={sizes[row]}
                      rx="8"
                    />
                  )
                })}
              </clipPath>
            </defs>

            <g ref={mainGroupRef} clipPath={`url(#${activeItem.clipId})`}>
              <image
                ref={imageRef}
                href={activeItem.image}
                width="500"
                height="500"
                preserveAspectRatio="xMidYMid slice"
              />
            </g>
          </svg>
        </button>
      </div>
    </div>
  )

  return (
    <div ref={containerRef} className={`${styles.interactor} ${className}`.trim()}>
      {/* LEFT SIDE: CLICK-TO-OPEN SHOWCASE MENU WITH INLINE EXPLORE CTA */}
      <div className={styles.leftMenuCol}>
        <nav aria-label="Featured projects switcher">
          <ul className={styles.menuList}>
            {items.map((item, index) => {
              const isActive = activeIndex === index
              return (
                <li
                  key={item.num}
                  className={`${styles.menuItem} ${isActive ? styles.menuItemActive : ''}`}
                >
                  <div className={styles.menuItemHeader}>
                    <button
                      type="button"
                      onClick={() => handleSelectItem(index)}
                      aria-pressed={isActive}
                      className={styles.menuTriggerBtn}
                    >
                      <span className={styles.menuNum}>{item.num}</span>
                      <div className={styles.menuTitleBlock}>
                        <h2 className={styles.menuHeading}>{item.title}</h2>
                      </div>
                    </button>

                    {isActive && (
                      <Link
                        to={item.link}
                        className={styles.menuArrowCircle}
                        aria-label={`${item.ctaLabel} — ${item.title}`}
                        title={item.ctaLabel}
                      >
                        <BsArrowUpRight size={15} />
                      </Link>
                    )}
                  </div>

                  {isActive && (
                    <div className={styles.menuMetaReveal}>
                      <span className={styles.menuTagPill}>{item.tag}</span>
                      <p className={styles.menuSummary}>{item.summary}</p>
                      {isMobileLayout && renderVisualStage(true)}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>
      </div>

      {/* RIGHT SIDE (DESKTOP): CLEAN COMPACT GSAP CLIP-PATH STAGE */}
      {!isMobileLayout && renderVisualStage(false)}
    </div>
  )
}

export default CaseStudyInteractor
